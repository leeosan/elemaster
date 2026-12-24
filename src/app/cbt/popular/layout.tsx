import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  path: "/cbt/popular",
  title: "전기기능장 필기 과목별 최다출제문제 (회원) | EleMaster",
  description: "두 번 이상 출제된 전기기능장 필기 문제를 과목별로 모았습니다. 로그인한 회원이 이용합니다.",
  index: false,
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
