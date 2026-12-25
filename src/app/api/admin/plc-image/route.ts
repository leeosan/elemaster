import { NextRequest, NextResponse } from "next/server"
import { checkAdmin } from "@/lib/supabase-server"
import CIRCUITS from "@/lib/plc/exam-circuits.json"
import STEPS from "@/lib/plc/exam-steps.json"
import { CHAT_GUIDE } from "@/lib/plc/guide"
import { ReadError } from "@/lib/plc/reading"
import { readPicture, type Picture } from "@/lib/plc/read-picture"

// 관리자 "이미지 → PLC" (2026-12-25). 관리자만. DB 에는 아무것도 쓰지 않고 그림도 남기지 않는다(AI 서버로 보내 읽기만).
//  GET  = 이 서버에 AI 열쇠가 있는지 + 공개문제 1~10번의 확인된 회로(circuits)·동작 시험 단계(steps) + Claude 채팅용 안내 글
//  POST = 그림(form image, width, height, hint) → 한 줄에 JSON 하나씩: tick(3초마다, 읽은 줄 수) … done(표) 또는 error(까닭)

export const dynamic = "force-dynamic"
export const maxDuration = 300

const MAX_BYTES = 4 * 1024 * 1024
const TYPES = ["image/png", "image/jpeg", "image/webp"]
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })
const refuse = (status: number) => json({ ok: false, error: status === 401 ? "로그인이 필요합니다" : "권한 없음" }, status)

export async function GET() {
  const { user, status } = await checkAdmin()
  if (!user) return refuse(status)
  return json({ ok: true, data: { ready: !!process.env.ANTHROPIC_API_KEY, circuits: CIRCUITS, steps: STEPS, chatGuide: CHAT_GUIDE } })
}

export async function POST(req: NextRequest) {
  const { user, status } = await checkAdmin()
  if (!user) return refuse(status)
  if (!process.env.ANTHROPIC_API_KEY) return json({ ok: false, error: "이 서버에 AI 열쇠(ANTHROPIC_API_KEY)가 없습니다" }, 503)
  let form: FormData
  try { form = await req.formData() } catch { return json({ ok: false, error: "요청 형식 오류" }, 400) }
  const file = form.get("image"), width = Number(form.get("width")), height = Number(form.get("height"))
  if (!(file instanceof File) || file.size === 0) return json({ ok: false, error: "그림이 없습니다" }, 400)
  if (file.size > MAX_BYTES) return json({ ok: false, error: "그림이 4MB 보다 큽니다" }, 400)
  if (!TYPES.includes(file.type)) return json({ ok: false, error: "PNG·JPG·WebP 그림만 됩니다" }, 400)
  if (!(width > 0 && height > 0)) return json({ ok: false, error: "그림 크기를 알 수 없습니다" }, 400)
  const pic: Picture = { data: Buffer.from(await file.arrayBuffer()).toString("base64"), type: file.type as Picture["type"], width, height }
  const hint = String(form.get("hint") ?? "").trim().slice(0, 500)

  const gone = new AbortController()   // 화면을 닫거나 [멈추기] 를 누르면 AI 요청도 끊는다
  req.signal.addEventListener("abort", () => gone.abort())
  const enc = new TextEncoder(), started = Date.now()
  const body = new ReadableStream({
    async start(ctl) {
      let rungs = 0
      const say = (x: unknown) => { try { ctl.enqueue(enc.encode(JSON.stringify(x) + "\n")) } catch { /* 이미 닫힘 */ } }
      const tick = () => say({ t: "tick", s: Math.round((Date.now() - started) / 1000), rungs })
      tick()
      const timer = setInterval(tick, 3000)
      try { say({ t: "done", ...(await readPicture(pic, hint, gone.signal, (p) => { if (p.rungs !== rungs) { rungs = p.rungs; tick() } })) }) }
      catch (e) {
        if (!(e instanceof ReadError)) console.error("plc-image", e)
        say({ t: "error", text: e instanceof ReadError ? e.message : "그림을 읽다가 오류가 났습니다. 다시 눌러 주세요" })
      }
      clearInterval(timer)
      try { ctl.close() } catch { /* 이미 닫힘 */ }
    },
    cancel() { gone.abort() },
  })
  return new Response(body, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" } })
}
