import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  path: "/electrician",
  title: "전기기능사 필기·실기 학습 안내 | EleMaster",
  description: "전기기능사 필기와 실기 학습 자료 안내. 실기 시뮬레이터 CraftsMan 소개로 이어집니다.",
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
