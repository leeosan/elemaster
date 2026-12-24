import { NextRequest, NextResponse } from "next/server"
import { serviceClient, sessionClient } from "@/lib/supabase-server"
import { readMockWrongIds } from "@/lib/ai-mock-records"
import { aiTopics, pastTopics, pastWrongTopics, rankWeak } from "@/lib/weak-topics"

// "내 약한 주제" (로그인한 회원만). 없음 = 내 오답 전체(과년도 + AI 모의고사)에서 5개 · ?past=1,2 / ?ai=3,4 = 방금 푼 시험에서 틀린 문제들에서 3개.
const MAX_IDS = 200, MY_TOP = 5, EXAM_TOP = 3
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })
const parseIds = (raw: string | null) => [...new Set((raw ?? "").split(",").filter((x) => /^[1-9]\d{0,8}$/.test(x)).map(Number))].slice(0, MAX_IDS)

export async function GET(req: NextRequest) {
  const db = await sessionClient()
  const { data: { user } } = await db.auth.getUser()
  if (!user) return json({ error: "로그인이 필요합니다" }, 401)
  const p = req.nextUrl.searchParams, exam = p.has("past") || p.has("ai")
  try {
    const [past, ai] = await Promise.all([
      exam ? pastTopics(db, parseIds(p.get("past"))) : pastWrongTopics(db, user.id),
      exam ? aiTopics(serviceClient(), parseIds(p.get("ai"))) : readMockWrongIds(db, user.id).then((ids) => aiTopics(serviceClient(), ids)),
    ])
    return json(rankWeak([...past, ...ai], exam ? EXAM_TOP : MY_TOP))
  } catch (e) {
    console.error("[weak-topics]", e)
    return json({ error: "약한 주제를 불러오지 못했습니다" }, 500)
  }
}
