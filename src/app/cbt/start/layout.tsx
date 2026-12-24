import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  path: "/cbt/start",
  title: "필기 CBT 문제 풀기 (회원) | EleMaster",
  description: "전기기능장 필기 CBT 문제 풀이 화면. 로그인한 회원이 이용합니다.",
  index: false,
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
