import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  path: "/login",
  title: "로그인 | EleMaster",
  description: "EleMaster 회원 로그인.",
  index: false,
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
