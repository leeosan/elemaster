import { NextRequest, NextResponse } from "next/server"
import { checkAdmin, serviceClient } from "@/lib/supabase-server"

// 관리자 문제 편집의 이미지 올리기 (관리자만, 서버에서 service role 로 exam-images 버킷에).
// 2026-12-18: 브라우저에서 저장소에 바로 올리던 것을 서버 경로로 옮김(파일 이름 규칙은 예전과 같음).

export const dynamic = "force-dynamic"

const MAX_BYTES = 5 * 1024 * 1024
const EXT = ["png", "jpg", "jpeg", "gif", "webp"]

const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })

export async function POST(req: NextRequest) {
  const { user, status } = await checkAdmin()
  if (!user) return json({ ok: false, error: status === 401 ? "로그인이 필요합니다" : "권한 없음" }, status)

  let form: FormData
  try { form = await req.formData() } catch { return json({ ok: false, error: "요청 형식 오류" }, 400) }
  const file = form.get("file")
  const qid = Number(form.get("questionId"))
  if (!(file instanceof File) || file.size === 0) return json({ ok: false, error: "파일이 없습니다" }, 400)
  if (file.size > MAX_BYTES) return json({ ok: false, error: "5MB 보다 큰 그림은 올릴 수 없습니다" }, 400)
  if (!Number.isInteger(qid) || qid <= 0) return json({ ok: false, error: "문제 id 값이 올바르지 않습니다" }, 400)

  let ext = (file.name.split(".").pop() || "png").toLowerCase()
  if (!EXT.includes(ext)) ext = "png"
  const type = file.type && file.type.startsWith("image/") ? file.type : `image/${ext === "jpg" ? "jpeg" : ext}`
  const path = `nu_edit_${qid}_${Date.now()}_${Math.floor(Math.random() * 1000)}.${ext}`

  const storage = serviceClient().storage.from("exam-images")
  const { error } = await storage.upload(path, Buffer.from(await file.arrayBuffer()), { cacheControl: "3600", upsert: true, contentType: type })
  if (error) return json({ ok: false, error: `이미지 업로드 실패: ${error.message}` }, 500)
  return json({ ok: true, data: { url: storage.getPublicUrl(path).data.publicUrl } })
}
