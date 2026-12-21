// 빈출 퀴즈 (작업 3, 2026-12-22): 많이 나온 개념일수록 자주 뽑고, 안키처럼 모름·애매·알았음으로 다음 복습 때를 정한다.
// 화면(브라우저)·서버·시험이 같이 쓰는 순수 함수. DB·AI 를 부르지 않는다.
//  - 문제 = 공개한 새 문제(ai_exams_v2, 관리자 미리 보기만 비공개 포함). 원본 기출의 글·그림은 쓰지 않는다.
//  - 개념 = 태그 목록 하나(topic_tags, src/lib/concept-tag.ts). 빈도 = 2017년 이후 원본에 이어진 같은 태그의 수(src/lib/quiz-server.ts).

export type Grade = "dont" | "vague" | "know"
export const GRADES: Grade[] = ["dont", "vague", "know"]
export const GRADE_LABEL: Record<Grade, string> = { dont: "모름", vague: "애매", know: "알았음" }
export const BATCH = 5          // 한 묶음
export const MAX_REVIEW = 3     // 묶음 앞에 넣는 복습 문제 수(많아야)
export const KNOW_DAYS = [3, 7, 14, 30] as const   // 알았음을 연달아 누를 때 다음 복습까지 날 수
export const VAGUE_DAYS = 1
export const DAY_MS = 86_400_000

/** 한 문제의 복습 기록. 때는 ms(1970 기준). */
export type QuizRecord = {
  question_id: number
  step: number            // 연달아 알았음 수(0 = 모름·애매 뒤)
  grade: Grade
  due_at: number          // 다음 복습 때
  last_at: number         // 마지막으로 푼 때
  seen: number            // 푼 횟수
  correct_last: boolean | null   // 마지막에 보기를 골라 맞혔는지(답 보기만 했으면 false)
}
export type PoolItem = { id: number; topic_id: number | null; subject: string }
export type TopicCount = { id: number; subject: string; chapter: string; topic: string; count: number }
/** 빈도를 센 범위. full = 2017년부터 올해까지 빠진 해가 없음 */
export type YearSpan = { from: number; to: number; full: boolean; missing: number[]; rounds: Record<number, number[]> }
export type Kind = "review" | "new" | "extra" | "old"

/** 다음 복습: 모름 = 다음 묶음(지금부터), 애매 = 1일 뒤, 알았음 = 3→7→14→30일 뒤(모름·애매가 끼면 처음부터). */
export function schedule(prev: QuizRecord | undefined, questionId: number, grade: Grade, correct: boolean | null, now: number): QuizRecord {
  const seen = (prev?.seen ?? 0) + 1
  if (grade === "know") {
    const step = Math.min((prev?.grade === "know" ? prev.step : 0) + 1, KNOW_DAYS.length)
    return { question_id: questionId, step, grade, due_at: now + KNOW_DAYS[step - 1] * DAY_MS, last_at: now, seen, correct_last: correct }
  }
  return { question_id: questionId, step: 0, grade, due_at: grade === "dont" ? now : now + VAGUE_DAYS * DAY_MS, last_at: now, seen, correct_last: correct }
}

/** 개념의 뽑힘 무게 = 출제 수 + 1 (한 번도 안 나온 개념도 아주 가끔은 나오게) */
export const weightOf = (count: number) => Math.max(0, count) + 1

/** "최근 10년 n회 출제" (빠진 해가 있으면 실제로 센 해의 범위) */
export const freqLabel = (count: number, span: YearSpan | null) =>
  !span ? `${count}회 출제` : span.full ? `최근 10년 ${count}회 출제` : `${span.from}~${span.to}년 ${count}회 출제`

/** 0~1 무작위(시험에서 고정할 수 있게) */
export function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296 }
}

export type PickInput = {
  pool: PoolItem[]                       // 고른 과목의 문제
  counts: Map<number, number>            // 개념(topic id) → 출제 수
  records: Map<number, QuizRecord>       // 문제 id → 내 기록
  now: number
  size?: number
  maxReview?: number
  rng?: () => number
}

/**
 * 한 묶음 고르기.
 *  ① 복습할 때가 된 문제를 먼저 많아야 3개(모름 먼저, 그다음 오래 기다린 것)
 *  ② 나머지는 아직 안 푼 새 문제: 개념을 출제 수로 가중 무작위로 뽑고 그 개념에서 한 문제
 *  ③ 새 문제가 모자라면 때가 된 복습 문제를 더, ④ 그래도 모자라면 푼 지 오래된 문제
 *  가능하면 한 묶음 안에서 개념이 겹치지 않게: ①~④ 를 겹치지 않게 한 번 돌고, 모자라면 겹쳐도 되게 ②~④ 를 다시 돈다.
 */
export function pickBatch(inp: PickInput): { ids: number[]; kinds: Kind[] } {
  const { pool, counts, records, now } = inp
  const size = inp.size ?? BATCH, maxReview = inp.maxReview ?? MAX_REVIEW, rng = inp.rng ?? Math.random
  const ids: number[] = [], kinds: Kind[] = [], used = new Set<number>(), topics = new Set<number>()
  const key = (x: PoolItem) => x.topic_id ?? -x.id   // 개념이 없으면 문제마다 따로
  const add = (x: PoolItem, k: Kind) => { ids.push(x.id); kinds.push(k); used.add(x.id); topics.add(key(x)) }
  const free = (x: PoolItem, distinct: boolean) => !used.has(x.id) && (!distinct || !topics.has(key(x)))

  const due = pool.filter((x) => { const r = records.get(x.id); return r && r.due_at <= now })
    .sort((a, b) => { const ra = records.get(a.id)!, rb = records.get(b.id)!; return Number(rb.grade === "dont") - Number(ra.grade === "dont") || ra.due_at - rb.due_at || a.id - b.id })
  const fresh = pool.filter((x) => !records.has(x.id))
  const old = pool.filter((x) => { const r = records.get(x.id); return r && r.due_at > now }).sort((a, b) => records.get(a.id)!.last_at - records.get(b.id)!.last_at || a.id - b.id)

  // ① 복습(많아야 maxReview)
  for (const x of due) { if (ids.length >= Math.min(maxReview, size)) break; if (free(x, true)) add(x, "review") }

  const takeNew = (distinct: boolean) => {
    while (ids.length < size) {
      const by = new Map<number, PoolItem[]>()
      for (const x of fresh) if (free(x, distinct)) { const k = key(x); if (!by.has(k)) by.set(k, []); by.get(k)!.push(x) }
      if (by.size === 0) return
      const groups = [...by.entries()].sort((a, b) => a[0] - b[0])
      const w = groups.map(([k]) => weightOf(k > 0 ? counts.get(k) ?? 0 : 0)), sum = w.reduce((s, v) => s + v, 0)
      let r = rng() * sum, gi = 0
      while (gi < groups.length - 1 && r >= w[gi]) { r -= w[gi]; gi++ }
      const list = groups[gi][1]
      add(list[Math.min(list.length - 1, Math.floor(rng() * list.length))], "new")
    }
  }
  const takeList = (list: PoolItem[], k: Kind, distinct: boolean) => { for (const x of list) { if (ids.length >= size) return; if (free(x, distinct)) add(x, k) } }

  for (const distinct of [true, false]) {
    takeNew(distinct)          // ②
    takeList(due, "extra", distinct)   // ③
    takeList(old, "old", distinct)     // ④
    if (ids.length >= size) break
  }
  return { ids, kinds }
}

/** 지금 과목에서 복습할 때가 된 수·아직 안 푼 수 */
export function progress(pool: PoolItem[], records: Map<number, QuizRecord>, now: number) {
  let due = 0, fresh = 0
  for (const x of pool) { const r = records.get(x.id); if (!r) fresh++; else if (r.due_at <= now) due++ }
  return { due, fresh, total: pool.length }
}

/** 브라우저·서버에서 온 기록 한 줄이 쓸 만한지 */
export function cleanRecord(v: unknown): QuizRecord | null {
  if (!v || typeof v !== "object") return null
  const r = v as Record<string, unknown>
  const id = Number(r.question_id), step = Number(r.step), due = Number(r.due_at), last = Number(r.last_at), seen = Number(r.seen)
  if (!Number.isInteger(id) || id <= 0 || !GRADES.includes(r.grade as Grade)) return null
  if (![step, due, last, seen].every(Number.isFinite) || step < 0 || step > KNOW_DAYS.length || seen < 1) return null
  return { question_id: id, step, grade: r.grade as Grade, due_at: due, last_at: last, seen, correct_last: typeof r.correct_last === "boolean" ? r.correct_last : null }
}
