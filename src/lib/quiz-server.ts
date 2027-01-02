// 빈출 퀴즈 서버 자료 (작업 3, 2026-12-22). route handler 에서만, service role 로 부른다.
//  - 문제: ai_exams_v2 의 새로 쓴 문제(generated_by = claude-rewrite, claude-practice) 가운데 공개(verified)한 것만. 관리자 미리 보기(preview)일 때만 비공개도.
//    돌려주는 칸은 문제·보기·정답·풀이·과목·개념뿐(원본 번호·원본 글·겹침 값 없음).
//  - 빈도: 2017년 이후 원본(questions, 기능장 필기, 안 쓰는 문제 빼고)에 이어진 태그(question_topics)를 개념마다 센다. 원본 글은 읽지 않는다.
import type { SupabaseClient } from "@supabase/supabase-js"
import { tagOf, type Topic } from "@/lib/concept-tag"
import type { PoolItem, TopicCount, YearSpan } from "@/lib/quiz"

// claude-practice = 주제 연습(2026-12-25): 문제가 적은 주제를 채우는 새 문제. 최신 AI 복원문제(/ai-cbt)·AI 모의고사와 섞지 않고 퀴즈에만 나온다. set_number = 주제 번호.
export const TAGS = ["claude-rewrite", "claude-practice"]
const EXAM_TYPE = 1, FROM_YEAR = 2017, YEARS = 10, PAGE = 1000, CACHE_MS = 10 * 60 * 1000
export const QUIZ_COLS = "id, subject, concept_tag, question_text, option_1, option_2, option_3, option_4, answer, explanation"
export type QuizQuestion = {
  id: number; subject: string; concept_tag: string; question_text: string
  option_1: string; option_2: string; option_3: string; option_4: string; answer: number; explanation: string
  topic_id: number | null
}

async function pages<T>(f: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const out: T[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await f(from, from + PAGE - 1)
    if (error) throw new Error(error.message)
    out.push(...(data ?? []))
    if ((data ?? []).length < PAGE) return out
  }
}

let freqCache: { at: number; topics: TopicCount[]; span: YearSpan } | null = null

/** 개념마다 2017년 이후 원본 출제 수 + 센 해의 범위 (10분 동안 기억) */
export async function loadFrequency(db: SupabaseClient, now = new Date()): Promise<{ topics: TopicCount[]; span: YearSpan }> {
  if (freqCache && Date.now() - freqCache.at < CACHE_MS) return freqCache
  const [topics, orig] = await Promise.all([
    pages<Topic>((a, b) => db.from("topic_tags").select("id, subject, chapter, topic").order("id").range(a, b)),
    pages<{ id: number; year: number; round: number }>((a, b) => db.from("questions").select("id, year, round")
      .eq("exam_type_id", EXAM_TYPE).gte("year", FROM_YEAR).or("is_deprecated.is.null,is_deprecated.eq.false").order("id").range(a, b)),
  ])
  const ids = orig.map((q) => q.id), seen = new Map<number, Set<number>>()
  for (let i = 0; i < ids.length; i += 300) {
    const part = ids.slice(i, i + 300)
    const links = await pages<{ question_id: number; topic_id: number }>((a, b) => db.from("question_topics").select("question_id, topic_id").in("question_id", part).order("question_id").order("topic_id").range(a, b))
    for (const l of links) { if (!seen.has(l.topic_id)) seen.set(l.topic_id, new Set()); seen.get(l.topic_id)!.add(l.question_id) }
  }
  const rounds: Record<number, number[]> = {}
  for (const q of orig) { const r = (rounds[q.year] ??= []); if (!r.includes(q.round)) r.push(q.round) }
  Object.values(rounds).forEach((r) => r.sort((a, b) => a - b))
  const years = Object.keys(rounds).map(Number).sort((a, b) => a - b)
  const last = Math.min(now.getFullYear(), FROM_YEAR + YEARS - 1)
  const missing = Array.from({ length: last - FROM_YEAR + 1 }, (_, i) => FROM_YEAR + i).filter((y) => !rounds[y])
  const span: YearSpan = { from: years[0] ?? FROM_YEAR, to: years[years.length - 1] ?? FROM_YEAR, full: missing.length === 0, missing, rounds }
  freqCache = { at: Date.now(), topics: topics.map((t) => ({ ...t, count: seen.get(t.id)?.size ?? 0 })), span }
  return freqCache
}

const topicIdOf = (topics: Pick<TopicCount, "id" | "subject" | "chapter" | "topic">[]) => { const m = new Map(topics.map((t) => [tagOf(t), t.id])); return (tag: string) => m.get(tag) ?? null }

/** 출제에 쓸 문제 목록(번호·개념·과목만) */
export async function loadPool(db: SupabaseClient, preview: boolean, topics: TopicCount[]): Promise<PoolItem[]> {
  const rows = await pages<{ id: number; subject: string; concept_tag: string }>((a, b) => {
    let q = db.from("ai_exams_v2").select("id, subject, concept_tag").in("generated_by", TAGS)
    if (!preview) q = q.eq("verified", true)
    return q.order("id").range(a, b)
  })
  const tid = topicIdOf(topics)
  return rows.map((r) => ({ id: r.id, subject: r.subject, topic_id: tid(r.concept_tag) }))
}

/** 고른 문제의 내용(많아야 한 묶음). 공개 안 한 문제는 preview 일 때만. 요청한 차례대로. */
export async function loadQuizQuestions(db: SupabaseClient, ids: number[], preview: boolean, topics: TopicCount[]): Promise<QuizQuestion[]> {
  let q = db.from("ai_exams_v2").select(QUIZ_COLS).in("generated_by", TAGS).in("id", ids)
  if (!preview) q = q.eq("verified", true)
  const { data, error } = await q
  if (error) throw new Error(error.message)
  const tid = topicIdOf(topics), by = new Map(((data ?? []) as Omit<QuizQuestion, "topic_id">[]).map((r) => [r.id, { ...r, topic_id: tid(r.concept_tag) }]))
  return ids.map((id) => by.get(id)).filter((x): x is QuizQuestion => !!x)
}

/** ?ids=1,2,3 → 겹침 없는 양의 정수(많아야 max개). 틀리면 null */
export function parseIds(raw: string | null, max: number): number[] | null {
  if (!raw || raw.length > 200) return null
  const ids = raw.split(",").map((s) => Number(s.trim()))
  if (ids.length === 0 || ids.length > max || !ids.every((n) => Number.isInteger(n) && n > 0)) return null
  return [...new Set(ids)]
}
