import { NextRequest, NextResponse } from "next/server"
import { checkAdmin, serviceClient } from "@/lib/supabase-server"
import { loadMockQuestions, loadMockRounds, parseMockSet } from "@/lib/ai-mock"

// "AI 모의고사" 읽기 (로그인한 회원만). 회원 = 공개한 문제만, 관리자 = 비공개까지. set 없으면 회차 목록, 있으면 그 회차의 문제.
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })

export async function GET(req: NextRequest) {
  const { status } = await checkAdmin()
  if (status === 401) return json({ error: "로그인이 필요합니다" }, 401)
  const admin = status === 200
  const raw = req.nextUrl.searchParams.get("set")
  const set = parseMockSet(raw)
  if (raw !== null && set === null) return json({ error: "회차 값이 올바르지 않습니다" }, 400)
  try {
    const db = serviceClient()
    return json(set === null ? { rounds: await loadMockRounds(db, admin) } : { questions: await loadMockQuestions(db, set, admin) })
  } catch (e) {
    console.error("[ai-mock]", e)
    return json({ error: "문제를 불러오지 못했습니다" }, 500)
  }
}
