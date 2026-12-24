import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  path: "/signup",
  title: "회원가입 | EleMaster",
  description: "EleMaster 무료 회원가입.",
  index: false,
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
