import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  path: "/admin",
  title: "관리자 | EleMaster",
  description: "관리자 화면.",
  index: false,
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
