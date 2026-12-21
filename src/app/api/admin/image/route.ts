import { NextRequest } from "next/server"
import { checkAdmin, serviceClient } from "@/lib/supabase-server"
import { PRIVATE_IMAGE_BUCKET, isImageName } from "@/lib/private-image"

// 비공개 저장소(exam-images-admin)의 원본 그림을 관리자에게만 보냄 (2026-12-22). src/lib/private-image.ts 참고.
export const dynamic = "force-dynamic"

const TYPES: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp" }

export async function GET(req: NextRequest) {
  const { user, status } = await checkAdmin()
  if (!user) return new Response(status === 401 ? "로그인이 필요합니다" : "권한 없음", { status, headers: { "Cache-Control": "no-store" } })
  const name = req.nextUrl.searchParams.get("f") ?? ""
  if (!isImageName(name)) return new Response("파일 이름이 올바르지 않습니다", { status: 400, headers: { "Cache-Control": "no-store" } })
  const { data, error } = await serviceClient().storage.from(PRIVATE_IMAGE_BUCKET).download(name)
  if (error || !data) return new Response("없는 그림입니다", { status: 404, headers: { "Cache-Control": "no-store" } })
  const ext = (name.split(".").pop() ?? "").toLowerCase()
  return new Response(data, {
    headers: {
      "Content-Type": TYPES[ext] ?? "application/octet-stream",
      "Cache-Control": "private, max-age=600",
      "X-Content-Type-Options": "nosniff",
    },
  })
}
