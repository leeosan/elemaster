// "AI 모의고사"(/ai-mock) 의 자료 읽기 (2026-12-24 사용자). 서버에서만(service role) 부른다.
//  - 기출의 과목·주제 비중으로 새로 만든 예상문제 10회차(회차마다 60). 표는 ai_exams_v2, generated_by = claude-predict, set_number = 회차(1~10).
//  - 최신 AI 복원문제(claude-rewrite)·랜덤 모의고사(과년도 기출)와 섞지 않는다.
//  - 회원에게는 공개(verified = true)한 것만. 관리자는 검토하려고 비공개도 본다(all = true).
import type { SupabaseClient } from "@supabase/supabase-js"
import type { AiQuestion } from "@/lib/ai-cbt"

const TAG = "claude-predict"
export type MockRound = { set: number; count: number; hidden: number }

/** ?set= 값(1~99). 틀리면 null. */
export function parseMockSet(raw: string | null): number | null {
  return raw && /^[1-9]\d?$/.test(raw) ? Number(raw) : null
}

/** 회차 목록과, 지금 볼 수 있는 문제 번호. */
export async function loadMockRounds(db: SupabaseClient, all: boolean): Promise<{ rounds: MockRound[]; ids: Set<number> }> {
  const by = new Map<number, MockRound>(), ids = new Set<number>(), PAGE = 1000
  for (let from = 0; ; from += PAGE) {
    let q = db.from("ai_exams_v2").select("id, set_number, verified").eq("generated_by", TAG)
    if (!all) q = q.eq("verified", true)
    const { data, error } = await q.order("id").range(from, from + PAGE - 1)
    if (error) throw new Error(`회차 읽기: ${error.message}`)
    for (const r of data ?? []) {
      const e = by.get(r.set_number) ?? { set: r.set_number, count: 0, hidden: 0 }
      e.count++
      ids.add(r.id)
      if (!r.verified) e.hidden++
      by.set(r.set_number, e)
    }
    if ((data ?? []).length < PAGE) break
  }
  return { rounds: [...by.values()].sort((a, b) => a.set - b.set), ids }
}

/** 회차 하나(번호) 또는 고른 문제들(id 목록). */
export async function loadMockQuestions(db: SupabaseClient, which: number | number[], all: boolean): Promise<AiQuestion[]> {
  let q = db.from("ai_exams_v2")
    .select("id, subject, concept_tag, difficulty, question_text, option_1, option_2, option_3, option_4, answer, explanation")
    .eq("generated_by", TAG)
  q = Array.isArray(which) ? q.in("id", which) : q.eq("set_number", which)
  if (!all) q = q.eq("verified", true)
  const { data, error } = await q.order("question_order").order("id")
  if (error) throw new Error(`문제 읽기: ${error.message}`)
  return (data ?? []) as AiQuestion[]
}
