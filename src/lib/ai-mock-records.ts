// AI 모의고사 점수·오답 저장 (2026-12-25). /api/ai-mock 이 로그인 세션 클라이언트로 부른다.
//  - 채점은 서버가 한다(브라우저가 보낸 것은 고른 번호뿐). uid 도 세션에서 꺼낸 값만. DB 의 RLS(자기 줄만)가 한 번 더 막는다.
//  - 맞히면 오답에서 빠지고, 틀리면 들어간다. 회차를 풀 때 안 푼 문제는 오답, 오답을 다시 풀 때 안 푼 문제는 그대로 둔다.
//  - 표가 아직 없으면(docs/db/2026-12-25-ai-mock-records.sql 실행 전) 저장만 건너뛴다.
import type { SupabaseClient } from "@supabase/supabase-js"
import { tableMissing, type Reply } from "@/lib/quiz-records"

export type MockMine = { wrong: number; rounds: Record<number, { tries: number; last: number; best: number }> }
export type MockSave = { attempt: string; set: number | null; answers: Map<number, number> }   // set null = 오답 다시 풀기

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const isInt = (v: unknown, min: number, max: number): v is number => typeof v === "number" && Number.isInteger(v) && v >= min && v <= max
const MAX_ANSWERS = 100

/** 요청 본문 { attempt, set: 1~99 | null, answers: [[문제 id, 고른 번호], …] }. 모양이 틀리면 null. */
export function parseMockSave(input: unknown): MockSave | null {
  const b = (input && typeof input === "object" ? input : {}) as { attempt?: unknown; set?: unknown; answers?: unknown }
  if (typeof b.attempt !== "string" || !UUID.test(b.attempt)) return null
  if (b.set !== null && !isInt(b.set, 1, 99)) return null
  if (!Array.isArray(b.answers) || b.answers.length === 0 || b.answers.length > MAX_ANSWERS) return null
  const answers = new Map<number, number>()
  for (const a of b.answers) {
    if (!Array.isArray(a) || !isInt(a[0], 1, 2_147_483_647) || !isInt(a[1], 1, 4)) return null
    answers.set(a[0], a[1])
  }
  return { attempt: b.attempt, set: b.set, answers }
}

/** 내 점수와 오답 수(visible = 지금 볼 수 있는 문제만 셈). 표가 없거나 못 읽으면 null: 회차 목록은 그대로 나온다. */
export async function readMockMine(db: SupabaseClient, uid: string, visible: Set<number>): Promise<MockMine | null> {
  const [w, r] = await Promise.all([
    db.from("ai_mock_wrong").select("question_id").eq("user_id", uid).limit(1000),
    db.from("ai_mock_results").select("set_number, correct, total").eq("user_id", uid).order("finished_at", { ascending: false }).limit(1000),
  ])
  const error = w.error ?? r.error
  if (error) {
    if (!tableMissing(error)) console.error("[ai-mock 기록]", error)
    return null
  }
  const rounds: MockMine["rounds"] = {}
  for (const x of r.data ?? []) {
    const score = Math.round((x.correct / x.total) * 100), e = rounds[x.set_number]
    if (e) { e.tries++; e.best = Math.max(e.best, score) } else rounds[x.set_number] = { tries: 1, last: score, best: score }
  }
  return { wrong: (w.data ?? []).filter((x) => visible.has(x.question_id)).length, rounds }
}

export async function readMockWrongIds(db: SupabaseClient, uid: string): Promise<number[]> {
  const { data, error } = await db.from("ai_mock_wrong").select("question_id").eq("user_id", uid).limit(1000)
  if (error && !tableMissing(error)) throw new Error(`오답 읽기: ${error.message}`)
  return (data ?? []).map((x) => x.question_id as number)
}

/** 채점해 저장. questions = 서버가 읽은 문제(회차 전체 또는 다시 푼 오답). */
export async function saveMock(db: SupabaseClient, uid: string, s: MockSave, questions: { id: number; answer: number }[]): Promise<Reply> {
  if (questions.length === 0) return { status: 404, body: { error: "없는 문제입니다" } }
  const now = new Date().toISOString()
  const right = questions.filter((q) => s.answers.get(q.id) === q.answer).map((q) => q.id)
  const wrong = questions.filter((q) => s.answers.get(q.id) !== q.answer && (s.set !== null || s.answers.has(q.id)))
    .map((q) => ({ user_id: uid, question_id: q.id, my_answer: s.answers.get(q.id) ?? null, wrong_at: now }))
  const done = await Promise.all([
    s.set !== null && db.from("ai_mock_results").upsert({ id: s.attempt, user_id: uid, set_number: s.set, correct: right.length, total: questions.length }, { onConflict: "id", ignoreDuplicates: true }),
    wrong.length > 0 && db.from("ai_mock_wrong").upsert(wrong, { onConflict: "user_id,question_id" }),
    right.length > 0 && db.from("ai_mock_wrong").delete().eq("user_id", uid).in("question_id", right),
  ])
  for (const d of done) if (d && d.error) {
    if (tableMissing(d.error) || d.status === 404) return { status: 200, body: { saved: false } }   // 표 이름으로 보낸 요청의 404 = 표 없음
    console.error("[ai-mock 저장]", d.error)
    return { status: 500, body: { error: "저장하지 못했습니다" } }
  }
  return { status: 200, body: { saved: true, right: right.length, wrong: wrong.length } }
}
