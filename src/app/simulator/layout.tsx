import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "실기 3D 배선 시뮬레이터 데모 · EleMaster",
  description: "전기기능장 실기 공개문제를 제어판 스케치부터 시운전·채점까지 3D 판넬에서 연습하는 시뮬레이터 데모 (PC 크롬·엣지 권장).",
}

export default function SimulatorLayout({ children }: { children: React.ReactNode }) {
  return children
}
