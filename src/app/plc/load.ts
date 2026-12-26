import { anonClient } from "@/lib/supabase-server"
import { MEDIA_COLS, PLC, type Media } from "@/lib/media-url"
import type { Question } from "./Problem"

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

const db = () => anonClient().from("plc_questions")
/** 한 회차의 문제(DB plc_questions). 일차, 과제 차례. 못 읽으면 위와 같이 일부러 실패시킨다. */
export async function loadPlcQuestions(round: number): Promise<Question[]> {
  const { data, error } = await db().select("day,task,goal,conds,chart,flow,says,note").eq("round", round).order("day").order("task")
  if (error) throw new Error(`PLC 문제를 읽지 못했습니다: ${error.message}`)
  return data as unknown as Question[]
}
/** 날마다 문제가 몇 개인지: "80-1" → 2 */
export async function countPlcQuestions(): Promise<Map<string, number>> {
  const { data, error } = await db().select("round,day")
  if (error) throw new Error(`PLC 문제를 읽지 못했습니다: ${error.message}`)
  const n = new Map<string, number>()
  for (const { round, day } of data) n.set(`${round}-${day}`, (n.get(`${round}-${day}`) ?? 0) + 1)
  return n
}
