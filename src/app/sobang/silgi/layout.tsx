import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  path: "/sobang/silgi",
  title: "소방기사 실기 (준비 중) | EleMaster",
  description: "소방기사 실기 자료 준비 중 안내.",
  index: false,
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
