// 합격 지도의 땅 하나에 딸린 공개 기출 (브라우저에서, 공개 키 + RLS). 2019년 이후 문제는 관리자에게도 내지 않는다(회원 화면과 같게).
import { createClient } from "@/lib/supabase"
import { PUBLIC_MAX_YEAR } from "@/lib/public-questions"

export type MapQuestion = {
  id: number; year: number; round: number; question_text: string; image_url: string | null; answer: number
  option_1: string; option_2: string; option_3: string; option_4: string
}
type Link = { topic_id: number; relevance: number | null }
const COLS = "id, year, round, question_text, image_url, answer, option_1, option_2, option_3, option_4"
const cache = new Map<number, MapQuestion[]>(), notes = new Map<number, string>()

const mainTopic = (links: Link[]) => [...links].sort((a, b) => (b.relevance ?? 0) - (a.relevance ?? 0) || a.topic_id - b.topic_id)[0]?.topic_id
const bare = (s: string) => s.replace(/[\s.,?()]/g, "")

/** 이 주제가 가장 관련 큰 주제인 공개 기출. 여러 회차에 다시 나온 같은 문제는 하나만. */
export async function loadLand(topicId: number): Promise<MapQuestion[]> {
  const hit = cache.get(topicId)
  if (hit) return hit
  const { data, error } = await createClient().from("questions")
    .select(`${COLS}, hit:question_topics!inner(topic_id), links:question_topics(topic_id, relevance)`)
    .eq("exam_type_id", 1).eq("is_deprecated", false).lte("year", PUBLIC_MAX_YEAR).eq("hit.topic_id", topicId)
    .order("id", { ascending: false }).limit(300)
  if (error) throw new Error(error.message)
  const seen = new Set<string>(), out: MapQuestion[] = []
  for (const { hit: _hit, links, ...q } of (data ?? []) as unknown as (MapQuestion & { hit: unknown; links: Link[] })[]) {
    void _hit
    const key = bare(q.question_text + q[`option_${q.answer}` as "option_1"])
    if (mainTopic(links) !== topicId || seen.has(key)) continue
    seen.add(key); out.push(q)
  }
  if (out.length > 0) cache.set(topicId, out)
  return out
}

/** 저장된 풀이(ai_explanations). 없거나 못 읽으면 null */
export async function loadNote(questionId: number): Promise<string | null> {
  const hit = notes.get(questionId)
  if (hit) return hit
  const { data } = await createClient().from("ai_explanations").select("content").eq("question_id", questionId).limit(1)
  const text = (data?.[0]?.content as string | undefined) ?? null
  if (text) notes.set(questionId, text)
  return text
}
