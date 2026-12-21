// 빈출 퀴즈 복습 기록 읽기·쓰기 (2026-12-22, 작업 3). /api/quiz/records 가 로그인 세션 클라이언트로 부른다.
//  - uid 는 서버가 세션에서 꺼낸 값만. 요청 본문의 user_id 같은 값은 읽지 않는다. DB 의 RLS(자기 줄만)가 한 번 더 막는다.
//  - 표가 아직 없으면(docs/db/2026-12-22-quiz-reviews.sql 실행 전) available: false.
import type { SupabaseClient } from "@supabase/supabase-js"
import { GRADES, schedule, type Grade, type QuizRecord } from "@/lib/quiz"

const COLS = "question_id, step, grade, due_at, last_at, seen, correct_last"
const MAX_ROWS = 5000
type Row = { question_id: number; step: number; grade: Grade; due_at: string; last_at: string; seen: number; correct_last: boolean | null }
type DbErr = { code?: string; message?: string }
export type Reply = { status: number; body: Record<string, unknown> }

const toRecord = (r: Row): QuizRecord => ({ ...r, due_at: Date.parse(r.due_at), last_at: Date.parse(r.last_at) })
// 표가 없을 때만 (PostgREST: PGRST205 "Could not find the table …", Postgres: 42P01). RLS 거절·외래 키 오류도 표 이름을 말하므로 이름만으로 보면 안 된다.
export const tableMissing = (e: DbErr) => e.code === "42P01" || e.code === "PGRST205" || /could not find the table '?public\.quiz_reviews/i.test(e.message ?? "")

export async function readRecords(db: SupabaseClient, uid: string): Promise<Reply> {
  const { data, error } = await db.from("quiz_reviews").select(COLS).eq("user_id", uid).order("question_id").limit(MAX_ROWS)
  if (error) {
    if (tableMissing(error)) return { status: 200, body: { available: false, records: [] } }
    console.error("[quiz/records]", error)
    return { status: 500, body: { error: "기록을 불러오지 못했습니다" } }
  }
  return { status: 200, body: { available: true, records: ((data ?? []) as Row[]).map(toRecord) } }
}

export async function writeRecord(db: SupabaseClient, uid: string, input: unknown, now = Date.now()): Promise<Reply> {
  const body = (input && typeof input === "object" ? input : {}) as { question_id?: unknown; grade?: unknown; correct?: unknown }
  const id = Number(body.question_id), grade = body.grade as Grade
  if (!Number.isInteger(id) || id <= 0 || id > 2_147_483_647) return { status: 400, body: { error: "문제 번호가 올바르지 않습니다" } }
  if (!GRADES.includes(grade)) return { status: 400, body: { error: "모름·애매·알았음 가운데 하나여야 합니다" } }
  const correct = typeof body.correct === "boolean" ? body.correct : null

  const { data: old, error: oldErr } = await db.from("quiz_reviews").select(COLS).eq("user_id", uid).eq("question_id", id).maybeSingle()
  if (oldErr) {
    if (tableMissing(oldErr)) return { status: 200, body: { available: false } }
    console.error("[quiz/records]", oldErr)
    return { status: 500, body: { error: "기록을 불러오지 못했습니다" } }
  }
  const rec = schedule(old ? toRecord(old as Row) : undefined, id, grade, correct, now)
  const { error } = await db.from("quiz_reviews").upsert({
    user_id: uid, question_id: id, step: rec.step, grade: rec.grade,
    due_at: new Date(rec.due_at).toISOString(), last_at: new Date(rec.last_at).toISOString(), seen: rec.seen, correct_last: rec.correct_last,
  }, { onConflict: "user_id,question_id" })
  if (error) {
    if (tableMissing(error)) return { status: 200, body: { available: false } }
    if (error.code === "23503") return { status: 400, body: { error: "없는 문제입니다" } }
    console.error("[quiz/records]", error)
    return { status: 500, body: { error: "기록을 저장하지 못했습니다" } }
  }
  return { status: 200, body: { available: true, record: rec } }
}
