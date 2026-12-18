import { NextResponse } from "next/server"
import { requireAdmin, serviceClient } from "@/lib/supabase-server"

// 관리자 화면 회원 목록 (관리자만, 서버에서 service role 로 읽음).
// 2026-12-18 보안 정리: admin_users_view 를 브라우저(anon·authenticated)에서 못 읽게 막기 위해 이 경로를 거친다.
export async function GET() {
  const admin = await requireAdmin()
  if (!admin) return NextResponse.json({ error: "권한 없음" }, { status: 403 })

  const { data, error } = await serviceClient()
    .from("admin_users_view")
    .select("*")
    .order("created_at", { ascending: false })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ users: data ?? [] }, { headers: { "Cache-Control": "no-store" } })
}
