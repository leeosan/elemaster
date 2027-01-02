import { NextRequest, NextResponse } from "next/server"
import { getSessionUser, serviceClient } from "@/lib/supabase-server"
import { gradeGame, newGame, readRanking, saveScore } from "@/lib/speed-server"

// 60초 스피드 퀴즈 (2026-12-27). 로그인 없이도 풀고, 순위에는 로그인한 회원만 오른다.
//  - GET = 이번 주 순위 · GET ?new=1 = 새 판의 문제와 서명한 표 · POST { ticket, answers } = 끝난 판을 채점해 내 최고 점수면 저장, 순위를 돌려줌
export const dynamic = "force-dynamic"
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })

export async function GET(req: NextRequest) {
  try {
    if (req.nextUrl.searchParams.get("new") === "1") return json(await newGame(serviceClient()))
    return json(await readRanking(serviceClient(), (await getSessionUser())?.id ?? null))
  } catch (e) {
    console.error("[quiz/speed]", e)
    return json({ error: "문제를 불러오지 못했습니다" }, 500)
  }
}

export async function POST(req: NextRequest) {
  const now = Date.now()   // 끝낸 때는 로그인 확인을 기다리기 전에 잰다
  const user = await getSessionUser()
  if (!user) return json({ error: "로그인이 필요합니다" }, 401)
  try {
    const db = serviceClient(), graded = await gradeGame(db, await req.json().catch(() => null), now)
    if ("error" in graded) return json({ error: graded.error }, graded.status)
    await saveScore(db, user, graded.tally, now)
    return json(await readRanking(db, user.id, now))
  } catch (e) {
    console.error("[quiz/speed]", e)
    return json({ error: "점수를 저장하지 못했습니다" }, 500)
  }
}
