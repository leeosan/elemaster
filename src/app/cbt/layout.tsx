import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  path: "/cbt",
  title: "전기기능장 필기 CBT 모의고사·기출문제 | EleMaster",
  description: "전기기능장 필기 기출문제를 시험처럼 풀어 보는 CBT. 종목별 문제 수를 보고 랜덤 모의고사나 연도별 과년도 풀기를 고릅니다.",
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
