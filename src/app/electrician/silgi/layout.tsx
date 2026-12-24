import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  path: "/electrician/silgi",
  title: "전기기능사 실기 시뮬레이터 CraftsMan 사용법 | EleMaster",
  description: "희채의 전기교실 전기 시뮬레이터 CraftsMan 내려받기와 5분 튜토리얼 영상, 전기기능사 실기 학습 포인트.",
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
