import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  path: "/mypage",
  title: "나의 학습 | EleMaster",
  description: "오답노트와 학습 기록 (회원).",
  index: false,
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
