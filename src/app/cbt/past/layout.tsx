import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  path: "/cbt/past",
  title: "전기기능장 필기 과년도 기출문제 (회원) | EleMaster",
  description: "연도·회차를 골라 60문제를 60분에 푸는 전기기능장 필기 과년도 CBT. 로그인한 회원이 이용합니다.",
  index: false,
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
