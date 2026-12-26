import { anonClient } from "./supabase-server"
import { CONCEPTS, anchorOf, type ConceptSubject } from "./concepts"
import { MEDIA_COLS, type Media } from "./media-url"

// 필수개념 ↔ 영상 강의 (2026-12-24). 개념의 tags 와 media_links.topic_id 가 같은 주제 번호(topic_tags)라 표를 새로 만들지 않고 잇는다.
//  - 공개 키로 읽는다 = 관리자가 공개한 영상만. 못 읽으면 영상 칸만 빠지고 글은 그대로 나온다.

type Row = Media & { topic_id: number | null }
/** 주제에는 걸려 있지만 개념을 설명하지 않는 영상(media_links 의 id): 지락계전기 실기 문제, 자격증 소개. 영상 강의에는 그대로 있다. */
const SKIP = new Set([265, 301])
/** 드문 내용의 강의(대칭분): 자주 나오는 내용의 강의 뒤에 둔다. */
const RARE = new Set([222])
const group = (r: Row) => (r.is_vertical ? 2 : RARE.has(r.id) ? 1 : 0)

/** 개념 하나에 보일 영상 차례: 주제 번호마다 하나씩 돌아가며, 가로 강의 먼저 짧은 세로 영상은 뒤. 같은 영상은 한 번만, 제목에 한글이 없는 영상은 뺌(영상 강의에는 그대로 있음). */
export function pickVideos(tags: number[], rows: Row[]): Media[] {
  const seen = new Set<string>(), out: Media[] = []
  for (const g of [0, 1, 2]) {
    const lists = tags.map((id) => rows.filter((r) => r.topic_id === id && group(r) === g && !SKIP.has(r.id) && /[가-힣]/.test(r.title)))
    for (let i = 0; i < Math.max(...lists.map((l) => l.length)); i++) for (const l of lists) {
      const r = l[i]
      if (!r || seen.has(r.provider + r.external_id)) continue
      seen.add(r.provider + r.external_id)
      out.push(r)
    }
  }
  return out
}

/** 과목의 개념 차례대로 영상 목록. */
export async function loadConceptVideos(s: ConceptSubject): Promise<Media[][]> {
  const { data } = await anonClient().from("media_links").select(`${MEDIA_COLS}, topic_id`)
    .eq("target", "topic").in("provider", ["youtube", "instagram"]).in("topic_id", s.topics.flatMap((t) => t.tags)).order("sort_order").order("id")
  const rows = (data ?? []) as unknown as Row[]
  return s.topics.map((t) => pickVideos(t.tags, rows))
}

/** 주제 번호 → 그 주제를 설명하는 필수개념 (/videos 에서 개념으로 돌아가는 길). */
export function conceptOfTopic(): Record<number, { name: string; href: string }> {
  const out: Record<number, { name: string; href: string }> = {}
  for (const s of CONCEPTS) s.topics.forEach((t, i) => t.tags.forEach((id) => { out[id] ??= { name: t.name, href: `/concepts/${s.slug}#${anchorOf(i)}` } }))
  return out
}
