import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  path: "/tools/karnaugh",
  title: "카르노맵 계산기: 2·3·4변수 논리식 간략화 | EleMaster",
  description: "칸을 눌러 0·1·X 를 넣으면 묶음과 간략화한 논리식을 보여 주는 2~4변수 카르노맵 도구.",
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
