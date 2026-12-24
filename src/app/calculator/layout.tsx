import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  path: "/calculator",
  title: "공학용계산기 FX-991CW 사용법: 전기 시험용 | EleMaster",
  description: "CASIO FX-991CW 로 복소수 임피던스, 삼각함수 등 전기 시험에 나오는 계산을 누르는 순서대로 설명합니다.",
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
