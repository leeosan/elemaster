import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  path: "/community",
  title: "전기 자격증 커뮤니티: 질문답변·합격후기 | EleMaster",
  description: "전기기능장·전기기능사를 준비하는 사람들이 질문하고 답하고 합격후기를 나누는 게시판.",
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
