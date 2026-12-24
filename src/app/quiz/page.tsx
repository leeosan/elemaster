import { pageMeta } from "@/lib/seo"
import Quiz from "./Quiz"

// 빈출 퀴즈 (2026-12-22, 작업 3 — 가지 quiz, 운영 배포는 사용자 확인 뒤). 로그인 없이도 풂(기록은 브라우저), 회원은 계정에 기록.
export const metadata = pageMeta({
  path: "/quiz",
  title: "전기기능장 필기 빈출 퀴즈 (로그인 없이) | EleMaster",
  description: "최근 기출에 자주 나온 개념부터 5문제씩. 모름·애매·알았음으로 다음 복습 때를 정하는 전기기능장 필기 퀴즈.",
})

export default function QuizPage() {
  return <Quiz />
}
