// 랜덤 모의고사 (2026-12-24 사용자): 과년도 기출만, 공개 범위(PUBLIC_MAX_YEAR 까지) 전체에서 과목 비중대로 매번 새로 뽑는다.
import type { SupabaseClient } from "@supabase/supabase-js"
import { PUBLIC_MAX_YEAR } from "@/lib/public-questions"

export const EXAM_SIZE = 60
/** 과목별 문제 수(2019~2025년 기출 비중, AI 모의고사와 같음). 차례 = 화면에 나오는 차례. 합 60 */
export const SUBJECT_QUOTA: [subject: string, n: number][] = [
  ["전기이론", 11], ["전기기기", 12], ["송배전공학", 8], ["전력전자", 6], ["전기설비", 11], ["디지털공학", 6], ["공업경영", 6],
]
type Row = { id: number; subject: string }

/** 고르게 섞기(Fisher–Yates). 원래 배열은 그대로. */
export function shuffle<T>(list: readonly T[], random: () => number = Math.random): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

/** 과목 비중대로 뽑은 문제 id. 모자라는 과목(또는 비중표에 없는 종목)은 남은 문제에서 채운다. */
export function pickExam(rows: readonly Row[], random: () => number = Math.random): number[] {
  const mixed = shuffle(rows, random)
  const picked = SUBJECT_QUOTA.flatMap(([s, n]) => mixed.filter((r) => r.subject === s).slice(0, n))
  const used = new Set(picked.map((r) => r.id))
  const rest = mixed.filter((r) => !used.has(r.id)).slice(0, EXAM_SIZE - picked.length)
  return [...picked, ...rest].map((r) => r.id)
}

/** 뽑은 60문제(뽑은 차례대로). 읽기에 실패하면 던진다. */
export async function loadRandomExam(db: SupabaseClient, examId: string | number) {
  const PAGE = 1000, rows: Row[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db.from("questions").select("id, subject")
      .eq("exam_type_id", examId).eq("is_deprecated", false).lte("year", PUBLIC_MAX_YEAR).order("id").range(from, from + PAGE - 1)
    if (error) throw new Error(error.message)
    rows.push(...((data ?? []) as Row[]))
    if ((data ?? []).length < PAGE) break
  }
  const ids = pickExam(rows)
  if (ids.length === 0) return []
  const { data, error } = await db.from("questions_with_meta").select("*").in("id", ids).eq("is_deprecated", false)
  if (error) throw new Error(error.message)
  const by = new Map((data ?? []).map((q) => [q.id as number, q]))
  return ids.map((id) => by.get(id)).filter((q) => q !== undefined)
}
