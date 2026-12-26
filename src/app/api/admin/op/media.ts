import { BadInput, dbFail, posInt, type Db, type Op, type Row } from "./shared"
import {
  BULK_MAX_LINES, parseMediaUrl, parseTargetSpec, PILDAP, PLC, splitBulkLine, youtubeThumb,
  type MediaTarget, type ParsedMedia, type TargetSpec,
} from "@/lib/media-url"
import { isPlcChapter } from "@/lib/plc-exam"
import { TOPIC_ENGLISH } from "@/lib/topic-english"
import { guessTopic, makeMatcher } from "@/lib/topic-match"

// 관리자 "자료 관리" (필기 자료 연동 media_links, 2026-12-21). route.ts 의 checkAdmin 뒤에서 서버 키로.
//  - 저장할 때 브라우저가 보낸 영상 id 를 쓰지 않고 주소를 다시 해석한다(src/lib/media-url.ts).
//  - 연결 대상(과목·단원·주제·문제)은 실제로 있는지 DB 에서 본다. 같은 곳에 같은 영상은 한 번만(DB 색인 media_links_no_dup 과 같은 규칙).
//  - 여러 줄 넣기는 모두 비공개로만 저장(사용자 2026-12-21), 한 번에 50줄까지, 잘못된 줄은 건너뛰고 이유를 돌려준다.
//  - 유튜브 제목·채널은 유튜브 oEmbed(키 없음). 인스타는 Meta oEmbed 가 썸네일·작성자를 안 주고 토큰이 필요해 부르지 않는다.

export const EXAM_TYPE = 1   // 기능장 필기만 (exam_types.id)
export const TITLE_MAX = 200, SOURCE_MAX = 100, DESC_MAX = 1000
const OEMBED_TIMEOUT_MS = 5000
const OEMBED_PARALLEL = 6

export type Topic = { id: number; subject: string; chapter: string; topic: string; keywords: unknown }
export type Target = { target: MediaTarget; subject: string | null; chapter: string | null; topic_id: number | null; question_id: number | null }
export type KeyRow = Target & { id: number; provider: string; external_id: string; sort_order: number }

export const NO_TARGET = { subject: null, chapter: null, topic_id: null, question_id: null }
const TARGET_RANK: Record<string, number> = { exam: 0, subject: 1, chapter: 2, topic: 3, question: 4 }

export const str = (v: unknown, max: number): string | null => {
  if (typeof v !== "string") return null
  const t = v.trim()
  return t ? t.slice(0, max) : null
}

const groupKey = (t: Target) => [t.target, t.subject ?? "", t.chapter ?? "", t.topic_id ?? 0, t.question_id ?? 0].join("|")
const dupKey = (provider: string, externalId: string, t: Target) => `${provider}|${externalId}|${groupKey(t)}`
export const nextOrder = (rows: KeyRow[], t: Target) => {
  const g = groupKey(t)
  const inGroup = rows.filter((r) => groupKey(r) === g)
  return inGroup.length ? Math.max(...inGroup.map((r) => r.sort_order)) + 10 : 0
}

export async function loadTopics(db: Db): Promise<Topic[]> {
  const { data, error } = await db.from("topic_tags").select("id, subject, chapter, topic, keywords").order("subject").order("chapter").order("id")
  if (error) throw dbFail("과목·단원·주제 읽기", error)
  return (data ?? []) as Topic[]
}

/** 지금 있는 자료의 열쇠 칸(같은 곳 중복·순서 계산용). 표가 작아 통째로 읽는다. */
export async function loadKeys(db: Db): Promise<KeyRow[]> {
  const out: KeyRow[] = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("media_links")
      .select("id, provider, external_id, target, subject, chapter, topic_id, question_id, sort_order")
      .eq("exam_type_id", EXAM_TYPE).order("id").range(from, from + 999)
    if (error) throw dbFail("자료 목록 읽기", error)
    const rows = (data ?? []) as KeyRow[]
    out.push(...rows)
    if (rows.length < 1000) return out
  }
}

export function targetLabel(t: Target, topics: Topic[], q?: Row): string {
  switch (t.target) {
    case "exam": return "기능장 전체"
    case "subject": return t.subject ?? ""
    case "chapter": return `${t.subject} › ${t.chapter}`
    case "topic": {
      const tp = topics.find((x) => x.id === t.topic_id)
      return tp ? `${tp.subject} › ${tp.chapter} › ${tp.topic} (#${tp.id})` : `주제 #${t.topic_id}`
    }
    case "question":
      return q ? `${q.year}년 ${q.round}회 ${q.question_number}번 (${q.subject})` : `문제 #${t.question_id}`
  }
}

const isSubject = (topics: Topic[], s: string) => s === PILDAP || topics.some((x) => x.subject === s)
/** 필기 단원이거나, PLC 메뉴의 단원(기본개념 주제 이름, "80회 1일차") */
const isChapter = (topics: Topic[], s: string, c: string) => (s === PLC ? isPlcChapter(c) : topics.some((x) => x.subject === s && x.chapter === c))

/** 화면에서 고른 대상 → 칸 값 (있는지 확인). */
async function resolveTarget(db: Db, topics: Topic[], a: Row): Promise<Target> {
  switch (a.target) {
    case "exam": return { target: "exam", ...NO_TARGET }
    case "subject": {
      const subject = str(a.subject, 40)
      if (!subject || !isSubject(topics, subject)) throw new BadInput("없는 과목입니다")
      return { target: "subject", ...NO_TARGET, subject }
    }
    case "chapter": {
      const subject = str(a.subject, 40), chapter = str(a.chapter, 60)
      if (!subject || !chapter || !isChapter(topics, subject, chapter)) throw new BadInput("없는 단원입니다")
      return { target: "chapter", ...NO_TARGET, subject, chapter }
    }
    case "topic": {
      const id = posInt(a.topicId, "주제 id")
      if (!topics.some((x) => x.id === id)) throw new BadInput("없는 주제입니다")
      return { target: "topic", ...NO_TARGET, topic_id: id }
    }
    case "question": {
      const id = posInt(a.questionId, "문제 id")
      const { data, error } = await db.from("questions").select("id").eq("id", id).eq("exam_type_id", EXAM_TYPE).maybeSingle()
      if (error) throw dbFail("문제 확인", error)
      if (!data) throw new BadInput("없는 문제입니다(기능장 필기)")
      return { target: "question", ...NO_TARGET, question_id: id }
    }
    default: throw new BadInput("연결 대상이 올바르지 않습니다")
  }
}

/** 여러 줄 넣기의 대상 칸 → 칸 값. 틀리면 이유 글. */
function specToTarget(topics: Topic[], spec: TargetSpec): Target | string {
  switch (spec.target) {
    case "exam": return { target: "exam", ...NO_TARGET }
    case "subject":
      return isSubject(topics, spec.subject) ? { target: "subject", ...NO_TARGET, subject: spec.subject } : `없는 과목: ${spec.subject}`
    case "chapter":
      return isChapter(topics, spec.subject, spec.chapter)
        ? { target: "chapter", ...NO_TARGET, subject: spec.subject, chapter: spec.chapter }
        : `없는 단원: ${spec.subject}/${spec.chapter}`
    case "topic":
      return topics.some((x) => x.id === spec.topicId) ? { target: "topic", ...NO_TARGET, topic_id: spec.topicId } : `없는 주제 id: ${spec.topicId}`
  }
}

type YtInfo = { title: string | null; author: string | null; status: "ok" | "blocked" | "missing" | "unknown"; note?: string }

/** 유튜브 oEmbed: 제목·채널. 401/403 = 퍼가기 막힘·비공개, 400/404 = 없는 영상. */
export async function youtubeInfo(m: Pick<ParsedMedia, "externalId">): Promise<YtInfo> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), OEMBED_TIMEOUT_MS)
  try {
    const watch = `https://www.youtube.com/watch?v=${m.externalId}`
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watch)}`, { signal: ctrl.signal, cache: "no-store" })
    if (r.status === 401 || r.status === 403) return { title: null, author: null, status: "blocked", note: "퍼가기가 막혔거나 비공개인 영상(사이트에서는 유튜브 새 창으로만 열림)" }
    if (r.status === 400 || r.status === 404) return { title: null, author: null, status: "missing", note: "없는 영상(지워졌거나 주소가 틀림)" }
    if (!r.ok) return { title: null, author: null, status: "unknown", note: `유튜브 응답 ${r.status}` }
    const j = (await r.json()) as { title?: unknown; author_name?: unknown }
    return { title: str(j.title, TITLE_MAX), author: str(j.author_name, SOURCE_MAX), status: "ok" }
  } catch {
    return { title: null, author: null, status: "unknown", note: `유튜브 정보를 ${OEMBED_TIMEOUT_MS / 1000}초 안에 못 받음` }
  } finally {
    clearTimeout(timer)
  }
}

export async function eachLimit<T>(items: T[], n: number, fn: (x: T) => Promise<void>) {
  let i = 0
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) { const x = items[i++]; await fn(x) }
  }))
}

const thumbPrefix = () => {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!base) throw new Error("서버 설정 오류: NEXT_PUBLIC_SUPABASE_URL 없음")
  return `${base.replace(/\/$/, "")}/storage/v1/object/public/exam-images/media/`
}

// ── 여러 줄 넣기 ────────────────────────────────────────────────────
type BulkRow = {
  line: number; raw: string; ok: boolean; reason?: string; warn?: string
  auto?: boolean; media?: ParsedMedia; target?: Target; targetLabel?: string; title?: string; titleAuto?: boolean; source?: string | null; description?: string | null
}

/** 대상 칸이 비었거나 "자동" 이면(탭 없이 쓴 줄은 대상 자리에 글이 와도) 제목·설명으로 주제를 고른다. autoTopics = 해석 때 고른 주제 {줄 번호: 주제 id}. */
async function checkBulk(db: Db, text: unknown, titles: Row | null, autoTopics: Row | null) {
  if (typeof text !== "string") throw new BadInput("넣을 글이 없습니다")
  const lines = text.split(/\r?\n/).map((raw, i) => ({ raw, line: i + 1 })).filter((l) => l.raw.trim() !== "")
  if (lines.length === 0) throw new BadInput("넣을 줄이 없습니다")
  if (lines.length > BULK_MAX_LINES) throw new BadInput(`한 번에 ${BULK_MAX_LINES}줄까지입니다(지금 ${lines.length}줄)`)
  const [topics, existing] = await Promise.all([loadTopics(db), loadKeys(db)])
  const rows: BulkRow[] = lines.map(({ raw, line }) => {
    const [u, tg, desc] = splitBulkLine(raw)
    const p = parseMediaUrl(u)
    if (!p.ok) return { line, raw, ok: false, reason: p.error }
    if (p.media.provider === "image") return { line, raw, ok: false, reason: "그림은 [새 자료 찾기 → 그림] 으로 넣으세요" }
    const s = parseTargetSpec(tg)
    const t = s.ok ? specToTarget(topics, s.spec) : s.error
    const free = !raw.includes("\t") && !/^\d+$/.test(tg)
    const auto = tg === "" || tg === "자동" || (typeof t === "string" && free)
    const d = auto && tg !== "자동" ? `${tg} ${desc}`.trim() : desc
    const base = { line, raw, ok: true, media: p.media, description: d ? d.slice(0, DESC_MAX) : null }
    if (auto) return { ...base, auto: true }
    return typeof t === "string" ? { line, raw, ok: false, reason: t } : { ...base, target: t }
  })

  // 제목: 해석 때 화면이 받은 제목(titles[줄 번호])을 그대로 쓰고, 없으면 유튜브 oEmbed. 인스타는 설명 앞부분이나 임시 제목.
  const given = (r: BulkRow) => (titles ? str(titles[String(r.line)], TITLE_MAX) : null)
  for (const r of rows) {
    if (!r.ok || !r.media) continue
    const g = given(r)
    if (g) { r.title = g; r.titleAuto = false; continue }
    if (r.media.provider === "instagram") {
      r.title = r.description ? r.description.slice(0, 60) : `인스타그램 게시물 ${r.media.externalId}`
      r.titleAuto = true
      r.warn = "인스타는 제목을 자동으로 못 가져옴 — 나중에 고치세요"
    }
  }
  await eachLimit(rows.filter((r) => r.ok && r.media?.provider === "youtube" && !r.title), OEMBED_PARALLEL, async (r) => {
    const info = await youtubeInfo(r.media as ParsedMedia)
    if (info.status === "missing") { r.ok = false; r.reason = info.note; return }
    r.title = info.title ?? `유튜브 영상 ${r.media?.externalId}`
    r.source = info.author
    r.titleAuto = true
    if (info.status !== "ok") r.warn = info.note
    else if (!info.title) r.warn = "제목을 못 받아 임시 제목 — 나중에 고치세요"
  })

  // 대상 정하기(자동인 줄) → 같은 곳 중복 보기
  const rank = rows.some((r) => r.ok && r.auto) ? makeMatcher(topics) : null
  const seen = new Map<string, number>()
  for (const r of rows) {
    if (!r.ok || !r.media) continue
    if (r.auto) {
      const kept = Number(autoTopics?.[String(r.line)])
      const id = topics.some((x) => x.id === kept) ? kept : guessTopic(rank?.(r.titleAuto && r.media.provider === "instagram" ? r.description ?? "" : r.title ?? "", r.description) ?? [])
      if (!id) { r.ok = false; r.reason = "제목·설명으로 주제를 정하지 못했습니다(대상 칸에 주제 id 를 넣거나 설명을 덧붙이세요)"; continue }
      r.target = { target: "topic", ...NO_TARGET, topic_id: id }
    }
    const t = r.target as Target
    const key = dupKey(r.media.provider, r.media.externalId, t)
    const inDb = existing.find((x) => dupKey(x.provider, x.external_id, x) === key), prev = seen.get(key)
    if (inDb) { r.ok = false; r.reason = `이미 같은 곳에 있습니다(자료 id ${inDb.id})` }
    else if (prev) { r.ok = false; r.reason = `${prev}번째 줄과 같은 영상·같은 대상입니다` }
    else { seen.set(key, r.line); r.targetLabel = targetLabel(t, topics) }
  }
  return { rows, existing }
}

const bulkView = (r: BulkRow) => ({
  line: r.line, raw: r.raw.slice(0, 300), ok: r.ok, reason: r.reason ?? null, warn: r.warn ?? null,
  provider: r.media?.provider ?? null, externalId: r.media?.externalId ?? null, isVertical: r.media?.isVertical ?? false,
  startSeconds: r.media?.startSeconds ?? null, url: r.media?.url ?? null,
  target: r.target?.target ?? null, targetLabel: r.targetLabel ?? null, autoTopic: r.auto ? r.target?.topic_id ?? null : null,
  title: r.title ?? null, titleAuto: r.titleAuto ?? false, source: r.source ?? null, description: r.description ?? null,
  thumb: r.media?.provider === "youtube" ? youtubeThumb(r.media.externalId) : null,
})

export const rowFor = (m: ParsedMedia, t: Target, f: { title: string; source: string | null; description: string | null; thumbnail_url: string | null; sort_order: number; is_public: boolean }) => ({
  provider: m.provider, url: m.url, external_id: m.externalId, is_vertical: m.isVertical, start_seconds: m.startSeconds,
  title: f.title, source: f.source, description: f.description, thumbnail_url: f.thumbnail_url,
  exam_type_id: EXAM_TYPE, target: t.target, subject: t.subject, chapter: t.chapter, topic_id: t.topic_id, question_id: t.question_id,
  sort_order: f.sort_order, is_public: f.is_public, updated_at: new Date().toISOString(),
})

/** 이미 넣은 그림을 원본 쪽 주소로 찾음(그림 주소는 브라우저 값을 믿지 않고 저장된 것을 씀). */
async function storedImage(db: Db, url: string): Promise<{ media: ParsedMedia; thumbnail_url: string | null }> {
  const { data, error } = await db.from("media_links").select("external_id, url, thumbnail_url").eq("provider", "image").eq("url", url).limit(1)
  if (error) throw dbFail("그림 찾기", error)
  const r = (data ?? [])[0] as Row | undefined
  if (!r) throw new BadInput("그림은 [새 자료 찾기 → 그림] 으로 넣으세요")
  return {
    media: { provider: "image", externalId: String(r.external_id), isVertical: false, startSeconds: null, url: String(r.url) },
    thumbnail_url: (r.thumbnail_url as string | null) ?? null,
  }
}

export const MEDIA_OPS: Record<string, Op> = {
  // 과목 → 단원 → 주제 고르기용 (topic_tags 183줄). en·image = 영어 검색말(국내 규정 주제는 없음), ko = 한국어 그림 검색말
  "media.targets": async (db) => ({
    topics: (await loadTopics(db)).map(({ id, subject, chapter, topic, keywords }) => ({
      id, subject, chapter, topic, en: TOPIC_ENGLISH[id]?.[0] ?? null, image: TOPIC_ENGLISH[id]?.[1] ?? null,
      ko: Array.isArray(keywords) && typeof keywords[0] === "string" ? keywords[0] : topic,
    })),
  }),

  "media.list": async (db) => {
    const all: Row[] = []
    for (let from = 0; ; from += 1000) {
      const { data, error } = await db.from("media_links").select("*").eq("exam_type_id", EXAM_TYPE).order("id").range(from, from + 999)
      if (error) throw dbFail("자료 목록 읽기", error)
      all.push(...((data ?? []) as Row[]))
      if ((data ?? []).length < 1000) break
    }
    const topics = await loadTopics(db)
    const qIds = [...new Set(all.map((r) => r.question_id).filter((v): v is number => typeof v === "number"))]
    const qMap = new Map<number, Row>()
    for (let i = 0; i < qIds.length; i += 100) {
      const { data, error } = await db.from("questions").select("id, year, round, question_number, subject").in("id", qIds.slice(i, i + 100))
      if (error) throw dbFail("연결된 문제 읽기", error)
      for (const q of (data ?? []) as Row[]) qMap.set(q.id as number, q)
    }
    const rows: Row[] = all.map((r) => {
      const t = r as unknown as Target
      const q = typeof r.question_id === "number" ? qMap.get(r.question_id) : undefined
      const tp = typeof r.topic_id === "number" ? topics.find((x) => x.id === r.topic_id) : undefined
      return {
        ...r,
        label: targetLabel(t, topics, q),
        subjectOf: (r.subject as string | null) ?? tp?.subject ?? (q?.subject as string | undefined) ?? null,
        late: q ? Number(q.year) > 2018 : false,
        thumb: r.provider === "youtube" ? youtubeThumb(String(r.external_id)) : (r.thumbnail_url as string | null) ?? null,
      }
    })
    rows.sort((a, b) =>
      (TARGET_RANK[String(a.target)] ?? 9) - (TARGET_RANK[String(b.target)] ?? 9)
      || String(a.label).localeCompare(String(b.label), "ko")
      || Number(a.sort_order) - Number(b.sort_order)
      || Number(a.id) - Number(b.id))
    return { rows }
  },

  // 문제 찾기: 연도·회차·번호 (기능장 필기)
  "media.findQuestion": async (db, a) => {
    const { data, error } = await db.from("questions").select("id, year, round, question_number, subject, question_text")
      .eq("exam_type_id", EXAM_TYPE).eq("year", posInt(a.year, "연도")).eq("round", posInt(a.round, "회차"))
      .eq("question_number", posInt(a.number, "번호")).order("id").limit(5)
    if (error) throw dbFail("문제 찾기", error)
    return ((data ?? []) as Row[]).map((q) => ({
      id: q.id, year: q.year, round: q.round, question_number: q.question_number, subject: q.subject,
      text: String(q.question_text ?? "").slice(0, 120), late: Number(q.year) > 2018,
    }))
  },

  // 주소 미리보기: 해석 + (유튜브) 제목·채널·퍼가기 가능 여부
  "media.preview": async (db, a) => {
    const p = parseMediaUrl(String(a.url ?? ""))
    if (!p.ok) return { media: null, error: p.error }
    if (p.media.provider === "image") {
      const saved = await storedImage(db, p.media.url)
      return { media: saved.media, title: null, author: null, status: "ok", note: "위키미디어 공용 그림: 출처 칸의 만든 이·라이선스는 저작권 표시라 지우지 마세요", thumb: saved.thumbnail_url }
    }
    if (p.media.provider === "instagram") {
      return { media: p.media, title: null, author: null, status: "ok", note: "인스타는 제목·썸네일을 자동으로 못 가져옵니다(제목은 직접, 썸네일은 올리기 선택)", thumb: null }
    }
    const info = await youtubeInfo(p.media)
    return { media: p.media, title: info.title, author: info.author, status: info.status, note: info.note ?? null, thumb: youtubeThumb(p.media.externalId) }
  },

  // 한 개 넣기·고치기
  "media.save": async (db, a) => {
    const p = parseMediaUrl(String(a.url ?? ""))
    if (!p.ok) throw new BadInput(p.error)
    const title = str(a.title, TITLE_MAX)
    if (!title) throw new BadInput("제목을 넣어 주세요")
    let thumbnail_url: string | null = null
    if (p.media.provider === "image") {   // 새 그림은 여기로 못 넣음: 이미 있는 그림의 제목·대상 고치기와 다른 대상에 붙이기만
      const saved = await storedImage(db, p.media.url)
      p.media = saved.media
      thumbnail_url = saved.thumbnail_url
      if (!str(a.source, SOURCE_MAX)) throw new BadInput("그림은 출처(만든 이·라이선스)를 비울 수 없습니다")
    }
    if (p.media.provider === "instagram" && typeof a.thumbnailUrl === "string" && a.thumbnailUrl) {
      if (!a.thumbnailUrl.startsWith(thumbPrefix()) || a.thumbnailUrl.length > 500) throw new BadInput("썸네일은 이 화면에서 올린 그림만 쓸 수 있습니다")
      thumbnail_url = a.thumbnailUrl
    }
    const id = a.id === undefined || a.id === null || a.id === "" ? null : posInt(a.id, "자료 id")
    const [topics, existing] = await Promise.all([loadTopics(db), loadKeys(db)])
    const t = await resolveTarget(db, topics, a)
    const key = dupKey(p.media.provider, p.media.externalId, t)
    const dup = existing.find((r) => r.id !== id && dupKey(r.provider, r.external_id, r) === key)
    if (dup) throw new BadInput(`이 영상은 이미 같은 곳에 있습니다(자료 id ${dup.id})`)
    const cur = id === null ? null : existing.find((r) => r.id === id)
    if (id !== null && !cur) throw new BadInput("없는 자료입니다")
    let sort_order: number
    if (a.sortOrder !== undefined && a.sortOrder !== null && a.sortOrder !== "") {
      const n = Number(a.sortOrder)
      if (!Number.isInteger(n) || n < 0 || n > 1_000_000) throw new BadInput("순서는 0 이상의 정수입니다")
      sort_order = n
    } else if (cur && groupKey(cur) === groupKey(t)) sort_order = cur.sort_order
    else sort_order = nextOrder(existing, t)
    const row = rowFor(p.media, t, {
      title, source: str(a.source, SOURCE_MAX), description: str(a.description, DESC_MAX), thumbnail_url, sort_order, is_public: a.isPublic === true,
    })
    const res = id === null
      ? await db.from("media_links").insert(row).select("id")
      : await db.from("media_links").update(row).eq("id", id).select("id")
    if (res.error) {
      if (res.error.code === "23505") throw new BadInput("이 영상은 이미 같은 곳에 있습니다")
      throw dbFail("자료 저장", res.error)
    }
    if (!res.data || res.data.length === 0) throw new BadInput("없는 자료입니다(0건 저장)")
    return { id: (res.data[0] as Row).id }
  },

  "media.setPublic": async (db, a) => {
    if (typeof a.isPublic !== "boolean") throw new BadInput("공개 값이 올바르지 않습니다")
    const { data, error } = await db.from("media_links").update({ is_public: a.isPublic, updated_at: new Date().toISOString() })
      .eq("id", posInt(a.id, "자료 id")).select("id")
    if (error) throw dbFail("공개 바꾸기", error)
    if (!data || data.length === 0) throw new BadInput("없는 자료입니다(0건)")
    return true
  },

  // 같은 대상 안에서 위·아래 한 칸 (그 대상의 순서를 0·10·20… 으로 다시 매김)
  "media.move": async (db, a) => {
    const id = posInt(a.id, "자료 id")
    if (a.dir !== "up" && a.dir !== "down") throw new BadInput("방향이 올바르지 않습니다")
    const existing = await loadKeys(db)
    const cur = existing.find((r) => r.id === id)
    if (!cur) throw new BadInput("없는 자료입니다")
    const group = existing.filter((r) => groupKey(r) === groupKey(cur)).sort((x, y) => x.sort_order - y.sort_order || x.id - y.id)
    const i = group.findIndex((r) => r.id === id)
    const j = a.dir === "up" ? i - 1 : i + 1
    if (j < 0 || j >= group.length) return { moved: false }
    ;[group[i], group[j]] = [group[j], group[i]]
    for (let k = 0; k < group.length; k++) {
      if (group[k].sort_order === k * 10) continue
      const { error } = await db.from("media_links").update({ sort_order: k * 10, updated_at: new Date().toISOString() }).eq("id", group[k].id)
      if (error) throw dbFail("순서 바꾸기", error)
    }
    return { moved: true }
  },

  "media.delete": async (db, a) => {
    const { data, error } = await db.from("media_links").delete().eq("id", posInt(a.id, "자료 id")).select("id")
    if (error) throw dbFail("자료 지우기", error)
    if (!data || data.length === 0) throw new BadInput("없는 자료입니다(0건 삭제)")
    return true
  },

  // 여러 줄: 해석·검사만 (저장 안 함)
  "media.bulkCheck": async (db, a) => {
    const { rows } = await checkBulk(db, a.text, null, null)
    return { rows: rows.map(bulkView) }
  },

  // 여러 줄: 다시 검사한 뒤 맞는 줄만 비공개로 한꺼번에 저장. titles = 해석 때 받은 제목 {줄 번호: 제목}
  "media.bulkSave": async (db, a) => {
    const titles = a.titles && typeof a.titles === "object" ? (a.titles as Row) : null
    const auto = a.autoTopics && typeof a.autoTopics === "object" ? (a.autoTopics as Row) : null
    const { rows, existing } = await checkBulk(db, a.text, titles, auto)
    const good = rows.filter((r) => r.ok && r.media && r.target && r.title)
    const skipped = rows.filter((r) => !good.includes(r)).map((r) => ({ line: r.line, reason: r.reason ?? "건너뜀" }))
    if (good.length === 0) return { inserted: 0, ids: [], skipped }
    const next = new Map<string, number>()
    const payload = good.map((r) => {
      const t = r.target as Target
      const g = groupKey(t)
      const order = next.get(g) ?? nextOrder(existing, t)
      next.set(g, order + 10)
      return rowFor(r.media as ParsedMedia, t, {
        title: r.title as string, source: r.source ?? null, description: r.description ?? null, thumbnail_url: null, sort_order: order, is_public: false,
      })
    })
    const { data, error } = await db.from("media_links").insert(payload).select("id")
    if (!error) return { inserted: (data ?? []).length, ids: ((data ?? []) as Row[]).map((r) => r.id), skipped }
    if (error.code !== "23505") throw dbFail("여러 줄 저장", error)
    // 그 사이 누가 같은 것을 넣었으면(드묾) 한 줄씩 넣고 겹친 줄만 건너뜀
    const ids: unknown[] = []
    for (let k = 0; k < payload.length; k++) {
      const one = await db.from("media_links").insert(payload[k]).select("id")
      if (one.error) {
        if (one.error.code !== "23505") throw dbFail(`${good[k].line}번째 줄 저장`, one.error)
        skipped.push({ line: good[k].line, reason: "그 사이 같은 곳에 같은 영상이 들어감" })
      } else ids.push((one.data?.[0] as Row | undefined)?.id)
    }
    skipped.sort((x, y) => x.line - y.line)
    return { inserted: ids.length, ids, skipped }
  },
}
