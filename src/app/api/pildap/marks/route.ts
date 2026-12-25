import { NextRequest, NextResponse } from "next/server"
import { LOST, ROUNDS, qOf } from "@/lib/pildap"
import type { Marks } from "@/lib/pildap-mix"
import { sessionClient } from "@/lib/supabase-server"

// 필답 섞어 풀기의 맞음·틀림 기록(2026-12-25). 로그인한 회원의 자기 것만.
//  - 로그인 세션 클라이언트로 읽고 쓰므로 DB 의 RLS(자기 줄만, docs/db/2026-12-25-pildap-marks.sql)가 막는다. user_id 는 요청에서 받지 않는다.
//  - 비회원이 읽으면 member: false → 화면이 이 브라우저에 적어 둔다.
export const dynamic = "force-dynamic"
const send = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })
const KEYS = new Set(ROUNDS.flatMap((r) => Array.from({ length: 10 }, (_, i) => `${r}-${i + 1}`)).filter((k) => !LOST.includes(k)))

async function member() {
  const db = await sessionClient()
  const { data: { user } } = await db.auth.getUser()
  return user && { db, uid: user.id }
}

export async function GET() {
  const me = await member()
  if (!me) return send({ member: false })
  const { data, error } = await me.db.from("pildap_marks").select("round, no, ok, marked_at").eq("user_id", me.uid)
  if (error) {
    console.error("[pildap/marks]", error)
    return send({ error: "기록을 불러오지 못했습니다" }, 500)
  }
  const marks: Marks = Object.fromEntries(data.map((m) => [`${m.round}-${m.no}`, { ok: m.ok, at: Date.parse(m.marked_at) }]))
  return send({ member: true, marks })
}

/** 본문 = Marks. 모르는 문제나 모양이 틀린 것은 빼고 저장한다 */
export async function POST(req: NextRequest) {
  const me = await member()
  if (!me) return send({ error: "로그인이 필요합니다" }, 401)
  const body = (await req.json().catch(() => null)) as Marks | null, now = Date.now()
  const rows = Object.entries(body ?? {}).filter(([k, m]) => KEYS.has(k) && typeof m?.ok === "boolean" && Number.isFinite(m.at)).map(([k, m]) => {
    const { r, n } = qOf(k)
    return { user_id: me.uid, round: r, no: n, ok: m.ok, marked_at: new Date(Math.min(Math.max(m.at, 0), now)).toISOString() }
  })
  if (rows.length === 0) return send({ saved: 0 })
  const { error } = await me.db.from("pildap_marks").upsert(rows, { onConflict: "user_id,round,no" })
  if (error) {
    console.error("[pildap/marks]", error)
    return send({ error: "기록을 저장하지 못했습니다" }, 500)
  }
  return send({ saved: rows.length })
}
