import { anonClient } from "@/lib/supabase-server"
import { MEDIA_COLS, PLC, type Media } from "@/lib/media-url"

/** 공개된 PLC 영상을 단원(기본개념 주제 이름, "80회 1일차")별로. 단원을 주면 그것만 읽는다.
 *  관리자가 공개를 끄면 늦어도 5분 뒤 빠진다. 못 읽으면 일부러 실패시킨다: 5분마다 새로 만들 때 실패하면 앞서 만든 화면이 그대로 남는다. */
export async function loadPlcVideos(chapters?: string[]): Promise<Map<string, Media[]>> {
  const all = anonClient().from("media_links").select(`${MEDIA_COLS},chapter`).eq("target", "chapter").eq("subject", PLC).order("sort_order").order("id")
  const { data, error } = await (chapters ? all.in("chapter", chapters) : all)
  if (error) throw new Error(`PLC 영상을 읽지 못했습니다: ${error.message}`)
  const by = new Map<string, Media[]>()
  for (const { chapter, ...m } of data as unknown as (Media & { chapter: string })[]) by.set(chapter, [...(by.get(chapter) ?? []), m])
  return by
}
