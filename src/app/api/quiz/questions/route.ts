import { NextRequest, NextResponse } from "next/server"
import { checkAdmin, serviceClient } from "@/lib/supabase-server"
import { loadFrequency, loadQuizQuestions, parseIds } from "@/lib/quiz-server"
import { BATCH } from "@/lib/quiz"

// 빈출 퀴즈의 한 묶음 내용 (2026-12-22, 작업 3). ?ids=1,2,3 (많아야 5개). 공개한 새 문제만, ?preview=1 은 관리자만.
export const dynamic = "force-dynamic"
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams
  const ids = parseIds(sp.get("ids"), BATCH)
  if (!ids) return json({ error: "문제 번호가 올바르지 않습니다" }, 400)
  const preview = sp.get("preview") === "1"
  if (preview && (await checkAdmin()).user === null) return json({ error: "관리자만 미리 볼 수 있습니다" }, 403)
  try {
    const db = serviceClient()
    const { topics } = await loadFrequency(db)
    return json({ questions: await loadQuizQuestions(db, ids, preview, topics) })
  } catch (e) {
    console.error("[quiz/questions]", e)
    return json({ error: "문제를 불러오지 못했습니다" }, 500)
  }
}
