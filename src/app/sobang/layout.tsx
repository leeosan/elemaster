import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  path: "/sobang",
  title: "소방기사 필기·실기 학습 안내 | EleMaster",
  description: "소방기사 필기와 실기 자료를 준비하고 있습니다.",
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
