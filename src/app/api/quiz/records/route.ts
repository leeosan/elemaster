import { NextRequest, NextResponse } from "next/server"
import { sessionClient } from "@/lib/supabase-server"
import { readRecords, writeRecord, type Reply } from "@/lib/quiz-records"

// 빈출 퀴즈 복습 기록 (2026-12-22, 작업 3). 로그인한 회원만, 자기 기록만.
//  - 로그인 세션 클라이언트로 읽고 쓰므로 DB 의 RLS(자기 줄만, docs/db/2026-12-22-quiz-reviews.sql)가 막는다. user_id 는 요청에서 받지 않는다.
//  - 표가 아직 없으면(SQL 실행 전) available: false → 화면이 브라우저에 저장한다.
export const dynamic = "force-dynamic"
const send = ({ status, body }: Reply) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })
const needLogin = () => send({ status: 401, body: { error: "로그인이 필요합니다" } })

export async function GET() {
  const db = await sessionClient()
  const { data: { user } } = await db.auth.getUser()
  return user ? send(await readRecords(db, user.id)) : needLogin()
}

export async function POST(req: NextRequest) {
  const db = await sessionClient()
  const { data: { user } } = await db.auth.getUser()
  if (!user) return needLogin()
  return send(await writeRecord(db, user.id, await req.json().catch(() => null)))
}
