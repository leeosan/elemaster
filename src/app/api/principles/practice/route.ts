import { NextRequest, NextResponse } from "next/server"
import { anonClient, serviceClient, sessionClient } from "@/lib/supabase-server"
import { PUBLIC_MAX_YEAR } from "@/lib/public-questions"
import { splitQuestion } from "@/lib/question-image"
import { linkedLesson, practiceKeys } from "@/lib/principle-links"
import { LESSONS } from "@/lib/principles"
import type { Trial } from "@/app/components/TryQuestion"

// 3분 원리를 마친 뒤 권하는 비슷한 문제 2개. ?lesson=수업 &from=틀리고 온 기출 번호 &skip=q1,a2(이 기기에서 이미 푼 문제). 로그인하지 않아도 된다.
//  - 표(principle-links.ts)에 이은 문제만. 수업 안의 문제, 회원의 오답 목록에 있는 문제, 글과 정답이 거의 같은 문제는 뺀다.
//  - 기출은 공개 키로 2018년까지만, 새로 쓴 문제는 관리자가 공개한 것만(수업과 같은 조건, app/principles/load.ts). 2019년 이후 원본은 나오지 않는다.
export const dynamic = "force-dynamic"
const COUNT = 2
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })
const OPTS = "option_1, option_2, option_3, option_4, answer"
type Opts = { option_1: string; option_2: string; option_3: string; option_4: string; answer: number }
export type Practice = Trial & { key: string; round?: number }

const optionsOf = (r: Opts) => [r.option_1, r.option_2, r.option_3, r.option_4]
const pairs = (s: string) => { const t = s.replace(/[\s.,?:[\]()]/g, "").replace(/△/g, "Δ"); return new Set(Array.from({ length: Math.max(1, t.length - 1) }, (_, i) => t.slice(i, i + 2))) }
/** 두 글이 닮은 정도 0~1 (이어진 두 글자씩 견줌) */
const alike = (a: string, b: string) => { const x = pairs(a), y = pairs(b); return (2 * [...x].filter((p) => y.has(p)).length) / (x.size + y.size) }
/** 회차만 다르거나 말만 조금 바꾼 같은 문제: 글이 닮고 정답도 닮음. 숫자만 바꾼 문제는 정답이 달라 다른 문제다. */
const same = (a: Trial, b: Trial) => alike(a.text, b.text) > 0.6 && alike(a.options[a.answer - 1], b.options[b.answer - 1]) > 0.6

async function readPast(ids: number[]): Promise<Practice[]> {
  if (ids.length === 0) return []
  const { data, error } = await anonClient().from("questions").select(`id, round, question_text, image_url, ${OPTS}, ai_explanations(content)`)
    .in("id", ids).lte("year", PUBLIC_MAX_YEAR).eq("is_deprecated", false).order("round", { ascending: false }).order("id")
  if (error) throw new Error(error.message)
  return (data ?? []).map((r) => {
    const made = [r.ai_explanations].flat()[0] as { content: string } | undefined
    return { key: `q${r.id}`, round: r.round, text: r.question_text, image: r.image_url, options: optionsOf(r), answer: r.answer, explanation: made?.content ?? null }
  })
}
async function readAi(ids: number[]): Promise<Practice[]> {
  if (ids.length === 0) return []
  const { data, error } = await serviceClient().from("ai_exams_v2").select(`id, question_text, explanation, ${OPTS}`)
    .in("id", ids).in("generated_by", ["claude-rewrite", "claude-practice"]).eq("verified", true).order("id")
  if (error) throw new Error(error.message)
  return (data ?? []).map((r) => {
    const q = splitQuestion(r.question_text)
    return { key: `a${r.id}`, text: q.text, image: q.image?.src ?? null, options: optionsOf(r), answer: r.answer, explanation: r.explanation }
  })
}
/** 회원의 오답 목록에 있는 문제. 비회원이면 비어 있다. */
async function myWrong(ids: number[]): Promise<string[]> {
  const db = await sessionClient()
  const { data: { user } } = await db.auth.getUser()
  if (!user) return []
  const { data, error } = await db.from("wrong_answers").select("question_id").eq("user_id", user.id).in("question_id", ids)
  if (error) throw new Error(error.message)
  return (data ?? []).map((r) => `q${r.question_id}`)
}

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams, link = linkedLesson(p.get("lesson") ?? ""), lesson = LESSONS.find((l) => l.slug === link?.slug)
  if (!link || !lesson) return json({ error: "없는 수업입니다" }, 404)
  const from = `q${Number(p.get("from")) || 0}`, known = new Set(practiceKeys(link))
  const inLesson = lesson.pages.flatMap((x) => (x.k === "past" && !x.own ? [`${x.ai ? "a" : "q"}${x.id}`] : []))
  const [past, ai, wrong] = await Promise.allSettled([readPast(link.past), readAi(link.ai), myWrong(link.past)])
  for (const r of [past, ai, wrong]) if (r.status === "rejected") console.error("[principles/practice]", link.slug, r.reason)
  const a = past.status === "fulfilled" ? past.value : [], b = ai.status === "fulfilled" ? ai.value : []
  if (a.length + b.length === 0) return json({ error: "문제를 불러오지 못했습니다" }, 500)

  const skip = new Set([from, ...inLesson, ...(wrong.status === "fulfilled" ? wrong.value : []), ...(p.get("skip") ?? "").split(",").filter((k) => known.has(k))])
  const met = [...a, ...b].filter((q) => skip.has(q.key))   // 이미 본 문제 + 지금까지 고른 문제
  const fresh = (list: Practice[]) => list.filter((q) => {
    if (skip.has(q.key) || met.some((m) => same(m, q))) return false
    met.push(q)
    return true
  })
  // 기출 하나, 새로 쓴 문제 하나. 한쪽이 모자라면 다른 쪽으로 채운다.
  const x = fresh(a), y = fresh(b)
  return json({ items: [...x.slice(0, 1), ...y.slice(0, 1), ...x.slice(1), ...y.slice(1)].slice(0, COUNT) })
}
