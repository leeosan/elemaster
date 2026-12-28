import { pageMeta } from "@/lib/seo"
import { anonClient } from "@/lib/supabase-server"
import { MEDIA_COLS, type Media } from "@/lib/media-url"
import { conceptOfTopic } from "@/lib/concept-videos"
import MOVES from "@/lib/video-moves.json"
import VideosBrowser, { type VideoRow, type TopicRow } from "./VideosBrowser"

// 상단 메뉴 "영상 강의" (2026-12-21, 2026-12-28 과목 → 단원 → 주제 순서로 다시 구성). 필기(전기기능장) 공개 영상.
//  - 자료는 공개 키로 읽는다 = media_links 읽기 정책 그대로(공개된 것만, 2019 이후 문제에 붙인 것은 관리자도 여기서는 안 보임: 서버에서 세션 없이 읽음).
//  - 문제 하나에 붙인 자료(target = question)는 그 문제 화면에서만 보이게 여기서는 뺀다.
//  - "빈출" = 기출에 OFTEN 번 이상 나오고 최근(OFTEN_SINCE 이후)에도 나온 주제(top_frequent_topics). 옛 출제 기준에만 있던 주제는 뺀다.
//  - 5분마다 다시 만든다(관리자가 공개를 켜면 늦어도 5분 뒤 보임). 썸네일은 화면에 가까워질 때, 플레이어는 누를 때만.
export const revalidate = 300

export const metadata = pageMeta({
  path: "/videos",
  title: "전기기능장 필기 무료 강의 영상: 과목·주제별 | EleMaster",
  description: "전기기능장 필기 과목·단원·주제별로 고른 공개 강의 영상. 썸네일을 누르면 그 자리에서 재생합니다.",
})

const EXAM_TYPE = 1
const OFTEN = 40
const OFTEN_SINCE = 2020

export default async function VideosPage() {
  const db = anonClient()
  const [t, m, f] = await Promise.all([
    db.from("topic_tags").select("id, subject, chapter, topic").order("id"),
    db.from("media_links").select(`${MEDIA_COLS}, target, subject, chapter, topic_id, sort_order`)
      .eq("exam_type_id", EXAM_TYPE).neq("target", "question").order("sort_order").order("id").limit(2000),
    db.from("top_frequent_topics").select("id").gte("frequency", OFTEN).gte("last_year", OFTEN_SINCE),
  ])
  const often = new Set((f.data ?? []).map((x) => x.id as number)) // 못 읽으면 표시만 빠진다
  const topics: TopicRow[] = (t.data ?? []).map((x) => ({ ...x, often: often.has(x.id) }))
  // 과목이 필기에 없는 것(필답·PLC 메뉴의 영상)은 이 화면에 나오지 않으니 브라우저로 보내지 않는다
  const known = new Set(topics.map((x) => x.subject))
  const videos = ((m.data ?? []) as unknown as (Media & VideoRow)[]).filter((v) => (!v.subject || known.has(v.subject)) && (v.provider !== "image" || v.thumbnail_url))
  const failed = !!(t.error || m.error)

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <p className="text-[13px] font-semibold tracking-wide text-muted">전기기능장 필기</p>
      <h1 className="mt-1 text-[26px] sm:text-[28px] font-bold">영상 강의</h1>
      <p className="mt-2 text-[15px] leading-relaxed max-w-2xl">
        과목을 고르면 단원과 주제 순서로 강의가 나옵니다. 기출에 자주 나온 주제에는 빈출 표시가 있습니다.
      </p>
      {failed ? (
        <p className="mt-8 text-[15px] text-red-700">영상 목록을 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.</p>
      ) : (
        <VideosBrowser topics={topics} videos={process.env.VERCEL_ENV === "production" ? videos : moved(videos)} concepts={conceptOfTopic()} />
      )}
    </main>
  )
}

/** 미리보기 전용(2026-12-28): 운영 DB 를 바꾸기 전에 배정표(docs/db/2026-12-28-video-topics.sql)대로 옮긴 모습을 보인다. SQL 실행 뒤 이 함수와 video-moves.json 을 지운다. */
function moved(videos: VideoRow[]): VideoRow[] {
  const to = MOVES as Record<string, { topic?: number; subject?: string; last?: boolean }>
  return videos.map((v) => {
    const d = to[v.id]
    if (!d) return v
    return { ...v, target: d.topic ? "topic" as const : d.subject ? "subject" as const : "exam" as const, topic_id: d.topic ?? null, subject: d.subject ?? null, chapter: null, sort_order: v.sort_order + (d.last ? 900 : 0) }
  }).sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)
}
