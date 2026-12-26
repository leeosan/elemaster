// 회원 화면 "최신 AI 복원문제"(/ai-cbt) 의 자료 읽기 (2026-12-21 사용자 결정). 서버에서만(service role) 부른다.
//  - 표 ai_exams_v2 는 RLS 켬·정책 없음이라 브라우저에서는 못 읽는다. 관리자가 "🆕 새 문제 검토" 에서 공개(verified = true)한 것만 돌려준다.
//  - set = 연도*100+회차. 문제 id 는 questions 의 id 와 다른 번호다 → 북마크·오답·신고·풀이(question_id 로 저장)에 쓰면 안 된다.
import type { SupabaseClient } from "@supabase/supabase-js"
import type { Place } from "@/lib/weak-topics"

const TAG = "claude-rewrite"
const PAGE = 1000

export type AiRound = { set: number; year: number; round: number; count: number }
export type AiQuestion = {
  id: number; subject: string; concept_tag: string; difficulty: string; question_text: string
  option_1: string; option_2: string; option_3: string; option_4: string; answer: number; explanation: string
  place?: Place   // 필수개념 자리. AI 모의고사만 붙여 보낸다(lib/weak-topics.ts 의 withPlaces)
}

/** ?set= 값. 모양이 틀리면 null. */
export function parseSet(raw: string | null): number | null {
  if (!raw || !/^\d{6}$/.test(raw)) return null
  const n = Number(raw)
  return n % 100 > 0 ? n : null
}

/** 공개한 문제가 있는 회차 (최신부터). */
export async function loadAiRounds(db: SupabaseClient): Promise<AiRound[]> {
  const count = new Map<number, number>()
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db.from("ai_exams_v2").select("set_number").eq("generated_by", TAG).eq("verified", true).order("id").range(from, from + PAGE - 1)
    if (error) throw new Error(`회차 읽기: ${error.message}`)
    for (const r of data ?? []) count.set(r.set_number, (count.get(r.set_number) ?? 0) + 1)
    if ((data ?? []).length < PAGE) break
  }
  return [...count].sort((a, b) => b[0] - a[0]).map(([set, n]) => ({ set, year: Math.floor(set / 100), round: set % 100, count: n }))
}

/** 한 회차의 공개한 문제 (원본 번호 순서). */
export async function loadAiQuestions(db: SupabaseClient, set: number): Promise<AiQuestion[]> {
  const { data, error } = await db.from("ai_exams_v2")
    .select("id, subject, concept_tag, difficulty, question_text, option_1, option_2, option_3, option_4, answer, explanation")
    .eq("generated_by", TAG).eq("verified", true).eq("set_number", set).order("question_order").order("id")
  if (error) throw new Error(`문제 읽기: ${error.message}`)
  return (data ?? []) as AiQuestion[]
}
