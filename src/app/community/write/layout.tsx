import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  path: "/community/write",
  title: "글쓰기 | EleMaster",
  description: "커뮤니티 글쓰기 (회원).",
  index: false,
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
