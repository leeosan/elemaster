import { pageMeta } from "@/lib/seo"

export const metadata = pageMeta({
  path: "/calculator",
  title: "공학용계산기 FX-991CW 사용법: 전기 시험용 | EleMaster",
  description: "카시오 FX-991CW 로 지수와 단위, 루트와 분수, 복소수 임피던스, 역률, 방정식 등 전기 시험 계산을 누르는 키 차례대로 보여 줍니다. 시험장 초기화 방법 포함.",
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
