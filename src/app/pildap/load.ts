import { anonClient } from "@/lib/supabase-server"
import { MEDIA_COLS, PILDAP, type Media } from "@/lib/media-url"
import { cutOf, oftenOf, sourceUrl, type Often, type Q } from "@/lib/pildap"

/** 필답 문제 하나: 새로 쓴 글(없으면 원문 링크만), 빈출 묶음, 공개된 풀이 영상, 원문 주소 */
export type Item = Q & { href: string; often: Often[]; text?: { question: string; answer: string }; video?: Media }

/** 문제 글(DB pildap_questions, round 를 주면 그 회차만)과 풀이 영상(media_links)을 읽어, 문제마다 붙여 주는 함수를 돌려준다.
 *  글을 못 읽으면 일부러 실패시킨다: 5분마다 새로 만들 때 실패하면 앞서 만든 화면이 그대로 남는다. */
export async function loadItems(round?: number): Promise<(q: Q) => Item> {
  const db = anonClient(), all = db.from("pildap_questions").select("round,no,question,answer")
  const [texts, media] = await Promise.all([
    round ? all.eq("round", round) : all,
    db.from("media_links").select(MEDIA_COLS).eq("target", "subject").eq("subject", PILDAP).eq("provider", "youtube"),
  ])
  if (texts.error) throw new Error(`필답 문제 글을 읽지 못했습니다: ${texts.error.message}`)
  const text = new Map(texts.data.map((t) => [`${t.round}-${t.no}`, { question: t.question as string, answer: t.answer as string }]))
  const videos = new Map(((media.data ?? []) as unknown as Media[]).map((m) => [m.external_id, m]))
  return (q) => {
    const cut = cutOf(q), m = cut && videos.get(cut.id)
    const video = m ? { ...m, start_seconds: cut.start, url: cut.start ? `${m.url}&t=${cut.start}s` : m.url } : undefined
    return { ...q, href: sourceUrl(q), often: oftenOf(q), text: text.get(`${q.r}-${q.n}`), video }
  }
}
