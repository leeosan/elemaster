import { pageMeta } from "@/lib/seo"
import SilgiSteps from "./SilgiSteps"

export const metadata = pageMeta({
  path: "/simulator",
  title: "전기기능장 실기 시뮬레이션: 3D 배선 시뮬레이터 | EleMaster",
  description: "전기기능장 실기 공개문제를 제어판 스케치, 넘버링, 소켓 배선, 배관, 외부 결선, 본체 결합, 시운전·채점까지 7단계로 시뮬레이션하는 3D 배선 시뮬레이터 데모. 단계별 설명과 화면을 볼 수 있습니다.",
})

// 단계별 설명(SilgiSteps)은 로그인하지 않아도 보이는 글이라 여기(서버)에서 그린다. 시뮬레이터 실행·파일은 page.tsx·proxy.ts 그대로 회원 전용.
export default function SimulatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <SilgiSteps />
    </>
  )
}
