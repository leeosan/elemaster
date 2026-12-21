import type { Metadata } from "next"
import { Suspense } from "react"
import AiCbt from "./AiCbt"

// 상단 메뉴 "최신 AI 복원문제" (2026-12-21 사용자 결정). 회원만, 관리자가 공개한 문제만(서버 경로 /api/ai-cbt).
export const metadata: Metadata = {
  title: "최신 AI 복원문제 · 전기기능장 필기 | EleMaster",
  description: "2019년 이후 전기기능장 필기 기출이 묻는 개념으로 AI 가 새로 쓴 연습 문제와 풀이.",
}

export default function AiCbtPage() {
  return (
    <Suspense fallback={<p className="py-20 text-center text-muted">불러오는 중...</p>}>
      <AiCbt />
    </Suspense>
  )
}
