import { NextRequest, NextResponse } from "next/server"
import { serviceClient, sessionClient } from "@/lib/supabase-server"
import { loadMockQuestions, loadMockRounds, parseMockSet } from "@/lib/ai-mock"
import { parseMockSave, readMockMine, readMockWrongIds, saveMock } from "@/lib/ai-mock-records"
import { EXAM_SIZE, shuffle } from "@/lib/random-exam"
import { withPlaces } from "@/lib/weak-topics"

// "AI 모의고사" (로그인한 회원만). 회원 = 공개한 문제만, 관리자 = 비공개까지.
//  - GET  없음 = 회차 목록과 내 점수·오답 수 · ?set=1 = 그 회차의 문제 · ?wrong=1 = 내 오답에서 섞어 많아야 60문제
//  - POST 푼 것 저장(채점은 서버). 문제는 service 로 읽고, 내 기록은 세션 클라이언트(RLS)로만 읽고 쓴다.
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })

async function member() {
  const db = await sessionClient()
  const { data: { user } } = await db.auth.getUser()
  if (!user) return null
  const { data } = await db.rpc("is_admin")
  return { db, uid: user.id, admin: data === true }
}

export async function GET(req: NextRequest) {
  const me = await member()
  if (!me) return json({ error: "로그인이 필요합니다" }, 401)
  const p = req.nextUrl.searchParams, raw = p.get("set"), set = parseMockSet(raw)
  if (raw !== null && set === null) return json({ error: "회차 값이 올바르지 않습니다" }, 400)
  try {
    const db = serviceClient()
    if (set !== null) return json({ questions: await withPlaces(db, loadMockQuestions(db, set, me.admin)) })
    const { rounds, ids } = await loadMockRounds(db, me.admin)
    if (p.get("wrong") === null) return json({ rounds, mine: await readMockMine(me.db, me.uid, ids) })
    const pick = shuffle((await readMockWrongIds(me.db, me.uid)).filter((id) => ids.has(id))).slice(0, EXAM_SIZE)
    return json({ questions: pick.length ? shuffle(await withPlaces(db, loadMockQuestions(db, pick, me.admin))) : [] })
  } catch (e) {
    console.error("[ai-mock]", e)
    return json({ error: "문제를 불러오지 못했습니다" }, 500)
  }
}

export async function POST(req: NextRequest) {
  const me = await member()
  if (!me) return json({ error: "로그인이 필요합니다" }, 401)
  const save = parseMockSave(await req.json().catch(() => null))
  if (!save) return json({ error: "보낸 답의 모양이 올바르지 않습니다" }, 400)
  try {
    const questions = await loadMockQuestions(serviceClient(), save.set ?? [...save.answers.keys()], me.admin)
    const { status, body } = await saveMock(me.db, me.uid, save, questions)
    return json(body, status)
  } catch (e) {
    console.error("[ai-mock]", e)
    return json({ error: "저장하지 못했습니다" }, 500)
  }
}
