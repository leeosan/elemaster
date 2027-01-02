import { pageMeta } from "@/lib/seo"
import SpeedQuiz from "./SpeedQuiz"

// 60초 스피드 퀴즈 (2026-12-27). 로그인 없이도 풂. 규칙 src/lib/speed-quiz.ts, 자료 /api/quiz/speed.
export const metadata = pageMeta({
  path: "/quiz/speed",
  title: "전기기능장 필기 60초 스피드 퀴즈 (로그인 없이) | EleMaster",
  description: "60초 동안 전기기능장 필기 문제를 몇 개나 맞힐 수 있을까요? 연달아 맞히면 콤보 점수가 붙습니다. 휴대폰에서도 바로 풀 수 있습니다.",
})

export default function SpeedQuizPage() {
  return <SpeedQuiz />
}
