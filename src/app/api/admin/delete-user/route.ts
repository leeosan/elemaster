import { NextRequest, NextResponse } from "next/server"
import { requireAdmin, serviceClient } from "@/lib/supabase-server"

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// 회원 삭제 (관리자만). 2026-12-18 보안 정리: 예전에는 로그인·관리자 확인 없이 누구나 부를 수 있었다.
export async function POST(req: NextRequest) {
  const admin = await requireAdmin()
  if (!admin) return NextResponse.json({ error: "권한 없음" }, { status: 403 })

  let userId: unknown
  try { ({ userId } = await req.json()) } catch { return NextResponse.json({ error: "요청 형식 오류" }, { status: 400 }) }
  if (typeof userId !== "string" || !UUID.test(userId)) return NextResponse.json({ error: "userId 없음" }, { status: 400 })
  if (userId === admin.id) return NextResponse.json({ error: "관리자 자신은 지울 수 없음" }, { status: 400 })

  const { error } = await serviceClient().auth.admin.deleteUser(userId)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ success: true })
}
