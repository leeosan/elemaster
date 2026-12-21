import { BadInput, dbFail, posInt, type Db, type Op, type Row } from "./shared"
import { EXAM_TYPE } from "./media"
import { splitQuestion } from "@/lib/question-image"
import { tagOf, type Topic } from "@/lib/concept-tag"
import { PRIVATE_IMAGE_BUCKET } from "@/lib/private-image"

// 관리자 "새 문제 검토" (2026-12-21): 2019년 이후 기출의 개념만 뽑아 새로 쓴 문제(ai_exams_v2, generated_by = claude-rewrite)를 원본과 나란히 보고 고치고 공개 표시.
//  - set_number = 연도*100+회차, question_order = 원본 문제 번호, verified = 공개 표시(false = 비공개), similarity_score = 원본 문장과 겹침(0~1)
//  - 표는 RLS 켬·정책 없음 = 서버 키로만 읽힘. 공개를 켜면 회원 화면 /ai-cbt(src/lib/ai-cbt.ts)에 바로 나온다.
//  - 원본(questions)은 읽기만 한다.
//  - 2026-12-22: 개념(concept_tag) = 태그 목록 topic_tags 의 "과목 > 단원 > 주제" 하나(src/lib/concept-tag.ts). 저장할 때 목록에 있는지 확인.
//  - 2026-12-22: "그림 확인 필요" = 그림이 붙은 문제를 사람이 원본과 견줘 본 기록. 표에 칸이 없어 비공개 저장소의 JSON(FIG_CHECKS)에 문제 id → 그때의 그림 주소.
//    그림 주소가 바뀌면 다시 "확인 필요".

const TAG = "claude-rewrite"
const COLS = "id, set_number, question_order, subject, difficulty, concept_tag, question_text, option_1, option_2, option_3, option_4, answer, explanation, similarity_score, verified"
const OPTS = ["option_1", "option_2", "option_3", "option_4"] as const
const LEVELS = ["하", "중", "상"]
const QUESTION_MAX = 2000, OPTION_MAX = 500, EXPLANATION_MAX = 4000, CONCEPT_MAX = 100
const PUBLISH_MAX = 100   // 한 번에 바꿀 수 있는 문제 수(한 회차 60)

// 겹침: scripts/rewrite_round.mjs 의 norm·overlap 과 같은 셈(숫자는 #, 세 글자 묶음, 짧은 쪽 기준). 문장을 고치면 다시 잰다.
const norm = (s: string) => splitQuestion(s).text.toLowerCase().replace(/[\d.,]*\d/g, "#").replace(/[^\p{L}#%]/gu, "")
const grams = (s: string) => new Set(Array.from({ length: Math.max(0, s.length - 2) }, (_, i) => s.slice(i, i + 3)))
function overlap(a: string, b: string): number {
  const x = grams(norm(a)), y = grams(norm(b))
  if (!x.size || !y.size) return 0
  let n = 0
  for (const g of x) if (y.has(g)) n++
  return Number((n / Math.min(x.size, y.size)).toFixed(2))
}

function setNumber(v: unknown) {
  const set = posInt(v, "회차"), year = Math.floor(set / 100), round = set % 100
  if (year < 2000 || year > 2100 || round < 1) throw new BadInput("회차 값이 올바르지 않습니다")
  return { set, year, round }
}

const text = (v: unknown, name: string, max: number): string => {
  const t = typeof v === "string" ? v.trim() : ""
  if (!t) throw new BadInput(`${name} 칸이 비어 있습니다`)
  if (t.length > max) throw new BadInput(`${name} 칸이 너무 깁니다(${max}자까지)`)
  return t
}

const FIG_CHECKS = "review/figure-checks.json"
type FigChecks = Record<string, { src: string; at: string }>
async function readChecks(db: Db): Promise<FigChecks> {
  const { data, error } = await db.storage.from(PRIVATE_IMAGE_BUCKET).download(FIG_CHECKS)
  if (error || !data) return {}   // 아직 없음
  try { return JSON.parse(await data.text()) as FigChecks } catch { return {} }
}
async function writeChecks(db: Db, c: FigChecks) {
  const { error } = await db.storage.from(PRIVATE_IMAGE_BUCKET).upload(FIG_CHECKS, JSON.stringify(c), { upsert: true, contentType: "application/json", cacheControl: "0" })
  if (error) throw dbFail("그림 확인 기록 저장", error)
}
/** 그림이 있고 그 그림을 확인한 기록이 없으면 true */
const figureTodo = (questionText: string, id: number, c: FigChecks) => { const img = splitQuestion(questionText).image; return !!img && c[String(id)]?.src !== img.src }

async function topicList(db: Db): Promise<Topic[]> {
  const { data, error } = await db.from("topic_tags").select("id, subject, chapter, topic").order("id")
  if (error) throw dbFail("개념 목록 읽기", error)
  return (data ?? []) as Topic[]
}

async function original(db: Db, set: number, no: number): Promise<string | null> {
  const { data, error } = await db.from("questions").select("question_text").eq("exam_type_id", EXAM_TYPE)
    .eq("year", Math.floor(set / 100)).eq("round", set % 100).eq("question_number", no).limit(1)
  if (error) throw dbFail("원본 문제 읽기", error)
  return ((data ?? [])[0]?.question_text as string | undefined) ?? null
}

export const REWRITE_OPS: Record<string, Op> = {
  // 회차별 문제 수·공개 수·겹침 (최신 회차부터)
  "rewrites.rounds": async (db) => {
    const by = new Map<number, { set: number; year: number; round: number; total: number; published: number; maxOverlap: number; figures: number; figureTodo: number }>()
    for (let from = 0; ; from += 1000) {
      const { data, error } = await db.from("ai_exams_v2").select("id, set_number, verified, similarity_score")
        .eq("generated_by", TAG).order("id").range(from, from + 999)
      if (error) throw dbFail("새 문제 회차 읽기", error)
      const rows = (data ?? []) as Row[]
      for (const r of rows) {
        const set = r.set_number as number
        const e = by.get(set) ?? { set, year: Math.floor(set / 100), round: set % 100, total: 0, published: 0, maxOverlap: 0, figures: 0, figureTodo: 0 }
        e.total++
        if (r.verified) e.published++
        e.maxOverlap = Math.max(e.maxOverlap, Number(r.similarity_score ?? 0))
        by.set(set, e)
      }
      if (rows.length < 1000) break
    }
    // 그림이 붙은 문제(글 끝 ![설명](주소))만 따로 읽음
    const [figs, checks] = await Promise.all([
      db.from("ai_exams_v2").select("id, set_number, question_text").eq("generated_by", TAG).like("question_text", "%![%](https://%").limit(2000),
      readChecks(db),
    ])
    if (figs.error) throw dbFail("그림 문제 읽기", figs.error)
    for (const r of (figs.data ?? []) as Row[]) {
      const e = by.get(r.set_number as number)
      if (!e || !splitQuestion(r.question_text as string).image) continue
      e.figures++
      if (figureTodo(r.question_text as string, r.id as number, checks)) e.figureTodo++
    }
    return [...by.values()].sort((a, b) => b.set - a.set)
  },

  // 한 회차의 새 문제 + 원본
  "rewrites.list": async (db, a) => {
    const { set, year, round } = setNumber(a.set)
    const [mine, src, checks] = await Promise.all([
      db.from("ai_exams_v2").select(COLS).eq("generated_by", TAG).eq("set_number", set).order("question_order").order("id"),
      db.from("questions").select("question_number, question_text, option_1, option_2, option_3, option_4, answer, image_url")
        .eq("exam_type_id", EXAM_TYPE).eq("year", year).eq("round", round),
      readChecks(db),
    ])
    if (mine.error) throw dbFail("새 문제 읽기", mine.error)
    if (src.error) throw dbFail("원본 문제 읽기", src.error)
    const byNo = new Map(((src.data ?? []) as Row[]).map((q) => [q.question_number, q]))
    return ((mine.data ?? []) as Row[]).map((r) => ({
      ...r, similarity_score: Number(r.similarity_score ?? 0), original: byNo.get(r.question_order) ?? null,
      figure_todo: figureTodo(r.question_text as string, r.id as number, checks),
    }))
  },

  // 글 고치기. 공개 여부는 여기서 바꾸지 않는다.
  "rewrites.save": async (db, a) => {
    const id = posInt(a.id, "문제 id")
    const p: Row = {
      question_text: text(a.question_text, "문제", QUESTION_MAX),
      explanation: text(a.explanation, "풀이", EXPLANATION_MAX),
      concept_tag: text(a.concept_tag, "개념", CONCEPT_MAX),
    }
    if (!(await topicList(db)).some((t) => tagOf(t) === p.concept_tag)) throw new BadInput("개념은 목록(과목 > 단원 > 주제)에서 고르세요")
    OPTS.forEach((k, i) => { p[k] = text(a[k], `보기 ${i + 1}`, OPTION_MAX) })
    if (new Set(OPTS.map((k) => p[k])).size !== OPTS.length) throw new BadInput("같은 보기가 있습니다")
    const answer = Number(a.answer)
    if (![1, 2, 3, 4].includes(answer)) throw new BadInput("정답은 1~4 가운데 하나여야 합니다")
    p.answer = answer
    if (!LEVELS.includes(a.difficulty as string)) throw new BadInput("난이도는 하·중·상 가운데 하나여야 합니다")
    p.difficulty = a.difficulty

    const { data: old, error: oldErr } = await db.from("ai_exams_v2").select("set_number, question_order").eq("id", id).eq("generated_by", TAG).maybeSingle()
    if (oldErr) throw dbFail("새 문제 확인", oldErr)
    if (!old) throw new BadInput("없는 문제입니다")
    const src = await original(db, old.set_number as number, old.question_order as number)
    if (src) p.similarity_score = overlap(p.question_text as string, src)

    const { data, error } = await db.from("ai_exams_v2").update(p).eq("id", id).eq("generated_by", TAG).select(COLS)
    if (error) throw dbFail("새 문제 저장", error)
    if (!data || data.length === 0) throw new BadInput("없는 문제입니다(0건 저장)")
    const row = data[0] as Row
    return { ...row, similarity_score: Number(row.similarity_score ?? 0), figure_todo: figureTodo(row.question_text as string, row.id as number, await readChecks(db)) }
  },

  // 개념 태그 목록(하나뿐인 목록 topic_tags)
  "rewrites.topics": async (db) => (await topicList(db)).map((t) => ({ id: t.id, tag: tagOf(t), subject: t.subject })),

  // 그림 확인 표시: on = 지금 그림을 원본과 견줘 봤음, off = 다시 "확인 필요"
  "rewrites.figureCheck": async (db, a) => {
    const id = posInt(a.id, "문제 id")
    if (typeof a.on !== "boolean") throw new BadInput("확인 값이 올바르지 않습니다")
    const { data, error } = await db.from("ai_exams_v2").select("question_text").eq("id", id).eq("generated_by", TAG).maybeSingle()
    if (error) throw dbFail("새 문제 확인", error)
    if (!data) throw new BadInput("없는 문제입니다")
    const img = splitQuestion(data.question_text as string).image
    if (!img) throw new BadInput("그림이 없는 문제입니다")
    const c = await readChecks(db)
    if (a.on) c[String(id)] = { src: img.src, at: new Date().toISOString() }
    else delete c[String(id)]
    await writeChecks(db, c)
    return { id, figure_todo: !a.on }
  },

  // 공개 표시 켜기·끄기 (한 문제 또는 한 회차)
  "rewrites.publish": async (db, a) => {
    if (typeof a.on !== "boolean") throw new BadInput("공개 값이 올바르지 않습니다")
    if (!Array.isArray(a.ids) || a.ids.length === 0) throw new BadInput("고른 문제가 없습니다")
    if (a.ids.length > PUBLISH_MAX) throw new BadInput(`한 번에 ${PUBLISH_MAX}문제까지 바꿀 수 있습니다`)
    const ids = [...new Set(a.ids.map((x) => posInt(x, "문제 id")))]
    const { data, error } = await db.from("ai_exams_v2").update({ verified: a.on }).in("id", ids).eq("generated_by", TAG).select("id")
    if (error) throw dbFail("공개 표시 저장", error)
    return { ids: ((data ?? []) as Row[]).map((r) => r.id as number), on: a.on }
  },
}
