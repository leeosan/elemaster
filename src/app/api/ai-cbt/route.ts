import { NextRequest, NextResponse } from "next/server"
import { getSessionUser, serviceClient } from "@/lib/supabase-server"
import { loadAiQuestions, loadAiRounds, parseSet } from "@/lib/ai-cbt"
import { withPlaces } from "@/lib/weak-topics"

// "최신 AI 복원문제" 읽기 (로그인한 회원만, 공개한 문제만). set 없으면 회차 목록, 있으면 그 회차의 문제(필수개념 자리를 붙여서).
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })

export async function GET(req: NextRequest) {
  if (!(await getSessionUser())) return json({ error: "로그인이 필요합니다" }, 401)
  const raw = req.nextUrl.searchParams.get("set")
  const set = parseSet(raw)
  if (raw !== null && set === null) return json({ error: "회차 값이 올바르지 않습니다" }, 400)
  try {
    const db = serviceClient()
    return json(set === null ? { rounds: await loadAiRounds(db) } : { questions: await withPlaces(db, loadAiQuestions(db, set)) })
  } catch (e) {
    console.error("[ai-cbt]", e)
    return json({ error: "문제를 불러오지 못했습니다" }, 500)
  }
}
