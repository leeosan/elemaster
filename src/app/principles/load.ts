import { anonClient, serviceClient } from "@/lib/supabase-server"
import { PUBLIC_MAX_YEAR } from "@/lib/public-questions"
import { splitQuestion } from "@/lib/question-image"
import type { Lesson, Past } from "@/lib/principles"

/** round 없음 = 최신 기출을 바탕으로 새로 쓴 문제 */
export type PastQuestion = { round?: number; text: string; image: string | null; alt?: string; options: string[]; answer: number }
/** 화면과 기출이 이어지는 열쇠: 두 표의 번호가 겹칠 수 있어 앞에 표시를 둔다 */
export const pastKey = (p: Past) => `${p.ai ? "a" : "q"}${p.id}`

const OPTS = "option_1, option_2, option_3, option_4, answer"

/** 수업에 쓰는 문제. DB 의 정답이 수업의 설명과 다르면 보이지 않는다.
 *  - 기출: 공개 키로 읽어 2019년 이후는 DB 규칙(RLS)과 연도 조건 둘 다로 막힌다.
 *  - 새로 쓴 문제: 관리자가 공개한 것만. 빈출 퀴즈와 같은 조건(lib/quiz-server.ts). */
export async function loadPast(lesson: Lesson): Promise<Record<string, PastQuestion>> {
  const pages = lesson.pages.filter((p) => p.k === "past").filter((p) => !p.own), ids = (ai: boolean) => pages.filter((p) => !!p.ai === ai).map((p) => p.id)
  const out: Record<string, PastQuestion> = {}
  const put = (key: string, answer: number, q: PastQuestion) => { if (pages.some((p) => pastKey(p) === key && p.answer === answer)) out[key] = q }
  const readPast = async () => {
    if (ids(false).length === 0) return
    const { data, error } = await anonClient().from("questions").select(`id, round, question_text, image_url, ${OPTS}`).in("id", ids(false)).lte("year", PUBLIC_MAX_YEAR)
    if (error) throw new Error(error.message)
    for (const r of data ?? []) put(`q${r.id}`, r.answer, { round: r.round, text: r.question_text, image: r.image_url, options: [r.option_1, r.option_2, r.option_3, r.option_4], answer: r.answer })
  }
  const readAi = async () => {
    if (ids(true).length === 0) return
    const { data, error } = await serviceClient().from("ai_exams_v2").select(`id, question_text, ${OPTS}`).in("id", ids(true)).in("generated_by", ["claude-rewrite", "claude-practice"]).eq("verified", true)
    if (error) throw new Error(error.message)
    for (const r of data ?? []) {
      const q = splitQuestion(r.question_text)
      put(`a${r.id}`, r.answer, { text: q.text, image: q.image?.src ?? null, alt: q.image?.alt, options: [r.option_1, r.option_2, r.option_3, r.option_4], answer: r.answer })
    }
  }
  for (const r of await Promise.allSettled([readPast(), readAi()])) if (r.status === "rejected") console.error("[principles]", lesson.slug, r.reason)
  return out
}
