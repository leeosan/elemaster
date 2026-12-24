// 오답 다시 풀기 (2026-12-25): 로그인한 사람의 오답 목록(wrong_answers)에서 많아야 60문제를 섞어 뽑는다.
// 주소에 문제 번호를 싣지 않고 여기서 바로 읽는다(오답이 많으면 주소가 너무 길어짐). 볼 수 없는(비공개)·폐기된 문제는 뺀다.
import type { SupabaseClient } from "@supabase/supabase-js"
import { EXAM_SIZE, shuffle } from "@/lib/random-exam"

export async function loadWrongReview(db: SupabaseClient, userId: string) {
  const PAGE = 1000, all: number[] = []
  for (let from = 0; ; from += PAGE) {
    // questions!inner = RLS 로 볼 수 없는 문제의 오답은 빠진다
    const { data, error } = await db.from("wrong_answers").select("question_id, questions!inner(id)")
      .eq("user_id", userId).eq("questions.is_deprecated", false).order("id").range(from, from + PAGE - 1)
    if (error) throw new Error(error.message)
    all.push(...(data ?? []).map((r) => r.question_id as number))
    if ((data ?? []).length < PAGE) break
  }
  const ids = shuffle(all).slice(0, EXAM_SIZE)
  if (ids.length === 0) return []
  const { data, error } = await db.from("questions_with_meta").select("*").in("id", ids).eq("is_deprecated", false)
  if (error) throw new Error(error.message)
  const by = new Map((data ?? []).map((q) => [q.id as number, q]))
  return ids.map((id) => by.get(id)).filter((q) => q !== undefined)
}
