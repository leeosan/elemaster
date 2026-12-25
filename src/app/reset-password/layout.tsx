import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  path: "/reset-password",
  title: "비밀번호 찾기 | EleMaster",
  description: "EleMaster 회원 비밀번호 찾기.",
  index: false,
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
