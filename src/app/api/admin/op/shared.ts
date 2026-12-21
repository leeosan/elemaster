import type { SupabaseClient } from "@supabase/supabase-js"

// /api/admin/op 작업들이 같이 쓰는 것 (2026-12-21: 자료 관리 작업을 media.ts 로 나누며 route.ts 에서 옮김, 내용 그대로).
// route.ts 는 Next 규칙상 정해진 이름만 내보낼 수 있어 공용은 여기에 둔다.

export type Db = SupabaseClient
export type Args = Record<string, unknown>
export type Row = Record<string, unknown>
export type Op = (db: Db, a: Args) => Promise<unknown>

/** 요청 값이 틀림 → 400 과 글. */
export class BadInput extends Error {}

export const posInt = (v: unknown, name: string): number => {
  const n = Number(v)
  if (!Number.isInteger(n) || n <= 0) throw new BadInput(`${name} 값이 올바르지 않습니다`)
  return n
}

/** DB 오류를 화면에 보일 글로 (코드 함께). */
export const dbFail = (what: string, e: { message?: string; code?: string } | null) =>
  new Error(`${what}: ${e?.message ?? "알 수 없는 오류"}${e?.code ? ` (${e.code})` : ""}`)
