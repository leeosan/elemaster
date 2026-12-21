import { NextRequest, NextResponse } from "next/server"
import { checkAdmin, serviceClient } from "@/lib/supabase-server"
import { loadFrequency, loadPool } from "@/lib/quiz-server"

// 빈출 퀴즈의 문제 목록 (2026-12-22, 작업 3). 로그인 없이도 됨. 문제 번호·개념·과목과 개념별 출제 수만(문제 글 없음).
// ?preview=1 = 관리자만, 공개 안 한 새 문제까지.
export const dynamic = "force-dynamic"
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })

export async function GET(req: NextRequest) {
  const wantPreview = req.nextUrl.searchParams.get("preview") === "1"
  const admin = (await checkAdmin()).user !== null
  if (wantPreview && !admin) return json({ error: "관리자만 미리 볼 수 있습니다" }, 403)
  try {
    const db = serviceClient()
    const { topics, span } = await loadFrequency(db)
    const items = await loadPool(db, wantPreview, topics)
    const used = new Set(items.map((x) => x.topic_id))
    return json({ items, topics: topics.filter((t) => used.has(t.id)), span, preview: wantPreview, canPreview: admin })
  } catch (e) {
    console.error("[quiz/pool]", e)
    return json({ error: "문제 목록을 불러오지 못했습니다" }, 500)
  }
}
