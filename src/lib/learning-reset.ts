// 나의 학습 "전체 초기화" (2026-12-30). 로그인 세션 클라이언트(브라우저)로만 지운다 = DB 의 RLS(자기 줄만)가 막는다.
//  - service role 은 쓰지 않는다(관리자 확인 뒤에만, src/lib/supabase-server.ts).
//  - study_logs·ai_mock_results 의 자기 줄 지우기 정책 = docs/db/2026-12-30-learning-reset.sql. RLS 는 막아도 오류 없이 0줄을 지우므로
//    지운 뒤 다시 세어 남은 것을 알린다(정책 실행 전·다른 까닭으로 못 지운 것).
//  - 이 화면에 보이는 기록만: 게시글·댓글·메모·필답 표시·필수개념 복습은 건드리지 않는다.
import type { SupabaseClient } from "@supabase/supabase-js"

export type ResetKey = "wrong" | "bookmark" | "log" | "mock"
export const RESET_ITEMS: readonly { key: ResetKey; label: string; note: string; tables: readonly string[] }[] = [
  { key: "wrong", label: "과년도 오답", note: "오답 목록·과목별 오답·약한 주제", tables: ["wrong_answers"] },
  { key: "bookmark", label: "북마크", note: "북마크 목록", tables: ["bookmarks"] },
  { key: "log", label: "학습 기록", note: "연속 학습 스트릭·합격 예측", tables: ["study_logs"] },
  { key: "mock", label: "AI 모의고사 기록", note: "회차 점수·오답", tables: ["ai_mock_results", "ai_mock_wrong"] },
]
const ALL_TABLES = RESET_ITEMS.flatMap((i) => i.tables)
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** 표 이름 → 내 줄 수 (null = 세지 못함) */
export type Counts = Record<string, number | null>
export type ResetResult = { deleted: Record<ResetKey, number>; left: Record<ResetKey, number>; failed: ResetKey[] }

const zero = (): Record<ResetKey, number> => ({ wrong: 0, bookmark: 0, log: 0, mock: 0 })
const sum = (tables: readonly string[], n: (t: string) => number | null | undefined) => tables.reduce((s, t) => s + (n(t) ?? 0), 0)

export async function countMine(db: SupabaseClient, uid: string, tables: readonly string[] = ALL_TABLES): Promise<Counts> {
  if (!UUID.test(uid)) throw new Error("로그인 정보가 올바르지 않습니다")
  const got = await Promise.all(tables.map(async (t) => {
    const { count, error } = await db.from(t).select("*", { count: "exact", head: true }).eq("user_id", uid)
    return [t, error ? null : count ?? 0] as const
  }))
  return Object.fromEntries(got)
}

/** 항목별 내 줄 수 (AI 모의고사 = 점수 + 오답) */
export const itemCount = (c: Counts, key: ResetKey) => sum(RESET_ITEMS.find((i) => i.key === key)!.tables, (t) => c[t])

/** 고른 항목의 내 기록을 지우고 다시 센다. failed = 지우다 오류가 났거나, 다시 세지 못했거나, 남은 것이 있는 항목. */
export async function resetMine(db: SupabaseClient, uid: string, keys: readonly ResetKey[]): Promise<ResetResult> {
  if (!UUID.test(uid)) throw new Error("로그인 정보가 올바르지 않습니다")
  const items = RESET_ITEMS.filter((i) => keys.includes(i.key)), tables = items.flatMap((i) => i.tables)
  const done = new Map(await Promise.all(tables.map(async (t) => {
    const { count, error } = await db.from(t).delete({ count: "exact" }).eq("user_id", uid)
    if (error) console.error("[나의 학습 초기화]", t, error)
    return [t, { count: count ?? 0, error: !!error }] as const
  })))
  const after = await countMine(db, uid, tables)
  const r: ResetResult = { deleted: zero(), left: zero(), failed: [] }
  for (const i of items) {
    r.deleted[i.key] = sum(i.tables, (t) => done.get(t)?.count)
    r.left[i.key] = sum(i.tables, (t) => after[t])
    if (i.tables.some((t) => done.get(t)?.error || after[t] === null) || r.left[i.key] > 0) r.failed.push(i.key)
  }
  return r
}
