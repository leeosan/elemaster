// "내 약한 주제" (2026-12-25): 틀린 문제를 필수개념(concepts.ts)의 주제로 세어 많이 틀린 차례로. AI 를 부르지 않는다. 서버에서만.
//  - 문제 하나는 가장 관련 큰 주제 하나로만 센다. 필수개념에 없는 주제(오답의 약 3%)는 other 로 수만 알린다.
import type { SupabaseClient } from "@supabase/supabase-js"
import { CONCEPTS, anchorOf } from "@/lib/concepts"
import { tagOf, type Topic } from "@/lib/concept-tag"
import { isStillWrong, type WrongRow } from "@/lib/regrade"

export type WeakTopic = { name: string; subject: string; wrong: number; concept: string; video: string; quiz: string }
export type Weak = { items: WeakTopic[]; total: number; other: number }
type Link = { topic_id: number; relevance: number | null }
/** 필수개념의 자리: 글 · 영상 · 그 주제 문제 풀기 */
export type Place = { name: string; concept: string; video: string; quiz: string }

/** 주제(topic_tags 의 id) → 필수개념의 자리 */
export const PLACE = new Map(CONCEPTS.flatMap((s) => s.topics.flatMap((t, i) => {
  const href = `/concepts/${s.slug}#${anchorOf(i)}`
  const place = { level: t.level, name: t.name, subject: s.name, concept: href, video: `${href}v`, quiz: `/quiz?topics=${t.tags.join(",")}` }
  return t.tags.map((id) => [id, place] as const)
})))

/** 화면에 내보낼 자리(이름과 주소만). 필수개념에 없는 주제면 undefined. */
export function placeOf(topicId: number | undefined): Place | undefined {
  const p = topicId === undefined ? undefined : PLACE.get(topicId)
  return p && { name: p.name, concept: p.concept, video: p.video, quiz: p.quiz }
}

/** 주제 번호들(문제마다 하나, 없으면 null) → 많이 틀린 차례. 수가 같으면 시험에 자주 나오는 주제 먼저. */
export function rankWeak(topicIds: (number | null)[], max: number): Weak {
  const by = new Map<string, WeakTopic & { level: number }>()
  let other = 0
  for (const id of topicIds) {
    const p = id === null ? undefined : PLACE.get(id)
    if (!p) { other++; continue }
    const e = by.get(p.concept) ?? { ...p, wrong: 0 }
    e.wrong++
    by.set(p.concept, e)
  }
  const items = [...by.values()].sort((a, b) => b.wrong - a.wrong || b.level - a.level).slice(0, max)
    .map(({ name, subject, wrong, concept, video, quiz }) => ({ name, subject, wrong, concept, video, quiz }))
  return { items, total: topicIds.length, other }
}

const mainTopic = (links: Link[]) => [...links].sort((a, b) => (b.relevance ?? 0) - (a.relevance ?? 0) || a.topic_id - b.topic_id)[0]?.topic_id ?? null

/** 과년도 오답 전체(볼 수 있는 문제만: 세션 클라이언트의 RLS). 정답을 바로잡아 맞은 것이 된 기록은 뺀다. */
export async function pastWrongTopics(db: SupabaseClient, uid: string): Promise<(number | null)[]> {
  const PAGE = 1000, out: (number | null)[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db.from("wrong_answers").select("id, my_answer, questions!inner(answer, question_topics(topic_id, relevance))")
      .eq("user_id", uid).eq("questions.is_deprecated", false).order("id").range(from, from + PAGE - 1)
    if (error) throw new Error(`오답 주제: ${error.message}`)
    const rows = (data ?? []) as unknown as (WrongRow & { questions: { question_topics: Link[] } })[]
    out.push(...rows.filter(isStillWrong).map((r) => mainTopic(r.questions.question_topics)))
    if (rows.length < PAGE) return out
  }
}

/** 과년도 문제 번호들의 주제. */
export async function pastTopics(db: SupabaseClient, ids: number[]): Promise<(number | null)[]> {
  if (ids.length === 0) return []
  const { data, error } = await db.from("question_topics").select("question_id, topic_id, relevance").in("question_id", ids)
  if (error) throw new Error(`문제 주제: ${error.message}`)
  const rows = (data ?? []) as (Link & { question_id: number })[]
  return ids.map((id) => mainTopic(rows.filter((r) => r.question_id === id)))
}

/** 개념 태그 글("과목 > 단원 > 주제") → 주제 번호 */
async function topicIds(service: SupabaseClient): Promise<Map<string, number>> {
  const { data, error } = await service.from("topic_tags").select("id, subject, chapter, topic").limit(1000)
  if (error) throw new Error(`주제 읽기: ${error.message}`)
  return new Map(((data ?? []) as Topic[]).map((x) => [tagOf(x), x.id]))
}

/** AI 문제에 필수개념 자리를 붙인다. 주제를 못 읽으면 자리만 빠지고 문제는 그대로 나온다. */
export async function withPlaces<T extends { concept_tag: string }>(service: SupabaseClient, load: Promise<T[]>): Promise<(T & { place?: Place })[]> {
  const [rows, ids] = await Promise.all([load, topicIds(service).catch((e) => { console.error("[필수개념 자리]", e); return new Map<string, number>() })])
  return rows.map((q) => ({ ...q, place: placeOf(ids.get(q.concept_tag)) }))
}

/** AI 문제(ai_exams_v2, 공개한 것만) 번호들의 주제. service 클라이언트로 부른다. */
export async function aiTopics(service: SupabaseClient, ids: number[]): Promise<(number | null)[]> {
  if (ids.length === 0) return []
  const [{ data, error }, idOf] = await Promise.all([
    service.from("ai_exams_v2").select("concept_tag").in("id", ids).eq("verified", true).limit(1000),
    topicIds(service),
  ])
  if (error) throw new Error(`AI 문제 주제: ${error.message}`)
  return (data ?? []).map((x) => idOf.get(x.concept_tag as string) ?? null)
}
