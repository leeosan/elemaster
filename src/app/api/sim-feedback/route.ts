import { NextRequest, NextResponse } from "next/server"
import { getSessionUser, serviceClient } from "@/lib/supabase-server"

// 시뮬레이터 데모 의견 저장 (로그인한 회원만). 표 sim_feedback 은 RLS 켜고 정책 없음 = 서버(service role)만 읽고 씀.
// 표 만들기 SQL: docs/db/2026-12-18-security.sql ④ (사용자 승인 뒤 실행).

const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5
const hits = new Map<string, number[]>()

export async function POST(req: NextRequest) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ error: "로그인 후 보낼 수 있습니다." }, { status: 401 })

  let body: { build?: unknown; message?: unknown; screen?: unknown; started?: unknown }
  try { body = await req.json() } catch { return NextResponse.json({ error: "요청 형식 오류" }, { status: 400 }) }

  const build = typeof body.build === "string" && /^build\d{1,5}$/.test(body.build) ? body.build : null
  const message = typeof body.message === "string" ? body.message.trim() : ""
  if (!build || message.length < 1 || message.length > 2000) return NextResponse.json({ error: "내용을 1~2000자로 적어 주세요." }, { status: 400 })
  const screen = typeof body.screen === "string" ? body.screen.slice(0, 40) : null

  const now = Date.now()
  const list = (hits.get(user.id) ?? []).filter(t => now - t < WINDOW_MS)
  if (list.length >= MAX_PER_WINDOW) return NextResponse.json({ error: "10분에 5번까지 보낼 수 있습니다." }, { status: 429 })
  list.push(now); hits.set(user.id, list)

  const { error } = await serviceClient().from("sim_feedback").insert({
    user_id: user.id,
    build,
    message,
    screen,
    sim_opened: body.started === true,
    user_agent: (req.headers.get("user-agent") ?? "").slice(0, 300),
  })
  if (error) return NextResponse.json({ error: "저장하지 못했습니다(의견 표 준비 중일 수 있음)." }, { status: 500 })

  return NextResponse.json({ success: true })
}
