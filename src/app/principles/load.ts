import { anonClient } from "@/lib/supabase-server"
import { PUBLIC_MAX_YEAR } from "@/lib/public-questions"
import type { Lesson } from "@/lib/principles"

export type PastQuestion = { id: number; round: number; question_text: string; image_url: string | null; options: string[]; answer: number }

/** 수업에 쓰는 기출. 공개 키로 읽어 2019년 이후는 DB 규칙(RLS)과 연도 조건 둘 다로 막힌다. DB 의 정답이 수업의 설명과 다르면 보이지 않는다. */
export async function loadPast(lesson: Lesson): Promise<Record<number, PastQuestion>> {
  const want = new Map(lesson.pages.flatMap((p) => (p.k === "past" ? [[p.id, p.answer] as const] : [])))
  const { data, error } = await anonClient().from("questions")
    .select("id, round, question_text, image_url, option_1, option_2, option_3, option_4, answer").in("id", [...want.keys()]).lte("year", PUBLIC_MAX_YEAR)
  if (error) console.error("[principles]", error.message)
  return Object.fromEntries((data ?? []).filter((r) => r.answer === want.get(r.id)).map((r) => [r.id, {
    id: r.id, round: r.round, question_text: r.question_text, image_url: r.image_url, options: [r.option_1, r.option_2, r.option_3, r.option_4], answer: r.answer,
  }]))
}
