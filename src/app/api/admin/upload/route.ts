import { NextRequest, NextResponse } from "next/server"
import { checkAdmin, serviceClient } from "@/lib/supabase-server"
import { PUBLIC_MAX_YEAR } from "@/lib/public-questions"
import { PRIVATE_IMAGE_BUCKET, privateImageSrc } from "@/lib/private-image"

// 관리자 문제 편집의 이미지 올리기 (관리자만, 서버에서 service role 로 exam-images 버킷에).
// 2026-12-18: 브라우저에서 저장소에 바로 올리던 것을 서버 경로로 옮김(파일 이름 규칙은 예전과 같음).
// 2026-12-22: 2019년 이후(관리자 전용) 문제의 그림은 비공개 저장소 exam-images-admin 에 두고 관리자 경로 주소(/api/admin/image)를 돌려준다.
// 2026-12-21: purpose=media = 자료 관리의 인스타 썸네일(화면에서 480px WebP 로 줄여 보냄, 500KB 까지, media/ 폴더, 문제 id 없음).

export const dynamic = "force-dynamic"

const MAX_BYTES = 5 * 1024 * 1024
const EXT = ["png", "jpg", "jpeg", "gif", "webp"]
const MEDIA_MAX_BYTES = 500 * 1024
const MEDIA_EXT = ["webp", "png", "jpg", "jpeg"]

const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })

export async function POST(req: NextRequest) {
  const { user, status } = await checkAdmin()
  if (!user) return json({ ok: false, error: status === 401 ? "로그인이 필요합니다" : "권한 없음" }, status)

  let form: FormData
  try { form = await req.formData() } catch { return json({ ok: false, error: "요청 형식 오류" }, 400) }
  const file = form.get("file")
  if (!(file instanceof File) || file.size === 0) return json({ ok: false, error: "파일이 없습니다" }, 400)
  const storage = serviceClient().storage.from("exam-images")

  if (form.get("purpose") === "media") {
    if (file.size > MEDIA_MAX_BYTES) return json({ ok: false, error: "썸네일은 500KB 까지입니다" }, 400)
    const mext = (file.name.split(".").pop() || "").toLowerCase()
    if (!MEDIA_EXT.includes(mext) || !file.type.startsWith("image/")) return json({ ok: false, error: "썸네일은 WebP·PNG·JPG 그림만 됩니다" }, 400)
    const mpath = `media/thumb_${Date.now()}_${Math.floor(Math.random() * 100000)}.${mext}`
    const { error: mErr } = await storage.upload(mpath, Buffer.from(await file.arrayBuffer()), { cacheControl: "31536000", upsert: false, contentType: file.type })
    if (mErr) return json({ ok: false, error: `썸네일 올리기 실패: ${mErr.message}` }, 500)
    return json({ ok: true, data: { url: storage.getPublicUrl(mpath).data.publicUrl } })
  }

  const qid = Number(form.get("questionId"))
  if (file.size > MAX_BYTES) return json({ ok: false, error: "5MB 보다 큰 그림은 올릴 수 없습니다" }, 400)
  if (!Number.isInteger(qid) || qid <= 0) return json({ ok: false, error: "문제 id 값이 올바르지 않습니다" }, 400)

  let ext = (file.name.split(".").pop() || "png").toLowerCase()
  if (!EXT.includes(ext)) ext = "png"
  const type = file.type && file.type.startsWith("image/") ? file.type : `image/${ext === "jpg" ? "jpeg" : ext}`
  const path = `nu_edit_${qid}_${Date.now()}_${Math.floor(Math.random() * 1000)}.${ext}`

  const db = serviceClient()
  const { data: q, error: qErr } = await db.from("questions").select("year").eq("id", qid).maybeSingle()
  if (qErr) return json({ ok: false, error: `문제 확인 실패: ${qErr.message}` }, 500)
  if (!q) return json({ ok: false, error: "없는 문제입니다" }, 400)
  const hidden = typeof q.year !== "number" || q.year > PUBLIC_MAX_YEAR   // 공개하지 않는 문제 → 비공개 저장소
  const target = hidden ? db.storage.from(PRIVATE_IMAGE_BUCKET) : storage
  const { error } = await target.upload(path, Buffer.from(await file.arrayBuffer()), { cacheControl: "3600", upsert: true, contentType: type })
  if (error) return json({ ok: false, error: `이미지 업로드 실패: ${error.message}` }, 500)
  return json({ ok: true, data: { url: hidden ? privateImageSrc(path) : storage.getPublicUrl(path).data.publicUrl } })
}
