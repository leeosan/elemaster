import { NextResponse } from "next/server"
import { checkAdmin } from "@/lib/supabase-server"
import CIRCUITS from "@/lib/plc/exam-circuits.json"
import STEPS from "@/lib/plc/exam-steps.json"
import { GUIDE } from "@/lib/plc/guide"

// 관리자 "이미지 → PLC" (2026-12-25). 관리자에게만 공개문제 1~10번의 확인된 회로(circuits)·동작 시험 단계(steps)·Claude 채팅용 안내 글(guide)을 준다.
// 그림은 받지 않고, DB 도 비용이 드는 AI(API)도 쓰지 않는다.

export const dynamic = "force-dynamic"

export async function GET() {
  const { user, status } = await checkAdmin()
  const [body, code] = user ? [{ ok: true, data: { circuits: CIRCUITS, steps: STEPS, guide: GUIDE } }, 200] : [{ ok: false, error: status === 401 ? "로그인이 필요합니다" : "권한 없음" }, status]
  return NextResponse.json(body, { status: code, headers: { "Cache-Control": "no-store" } })
}
