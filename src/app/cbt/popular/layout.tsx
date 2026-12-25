import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  path: "/cbt/popular",
  title: "전기기능장 필기 최다출제 유형 (회원) | EleMaster",
  description: "두 회차 이상 나온 전기기능장 필기 출제 유형을 많이 나온 차례로 모았습니다. 로그인한 회원이 이용합니다.",
  index: false,
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
