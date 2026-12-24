import { pageMeta } from "@/lib/seo"
import { Suspense } from "react"
import AiMock from "./AiMock"

// "AI 모의고사" (2026-12-24 사용자): 기출의 비중으로 새로 만든 예상문제 10회차. 회원만, 공개한 문제만(서버 경로 /api/ai-mock).
export const metadata = pageMeta({
  path: "/ai-mock",
  title: "AI 모의고사 10회 · 전기기능장 필기 (회원) | EleMaster",
  description: "전기기능장 필기 기출의 과목·주제 비중에 맞춰 AI 가 새로 만든 예상문제 모의고사 10회와 풀이.",
  index: false,
})

export default function AiMockPage() {
  return (
    <Suspense fallback={<p className="py-20 text-center text-muted">불러오는 중...</p>}>
      <AiMock />
    </Suspense>
  )
}
