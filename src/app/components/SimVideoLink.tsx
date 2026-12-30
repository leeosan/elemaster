/** 소개 영상(유튜브, 새 탭)으로 가는 글자 링크. 영상을 새로 올리면 여기 주소만 바꾼다. */
const SIM_VIDEO = "https://www.youtube.com/watch?v=tV3c9IdyqQE"     // 실기 3D 배선 시뮬레이터
const STUDY_VIDEO = "https://www.youtube.com/watch?v=OjVp5xYwSJQ"   // 필기·필답
const SWITCH_VIDEO = "https://www.youtube.com/watch?v=SSimk5kNX_U"  // 도움 영상: 셀렉터 스위치 a·b 접점과 공통선
const INTRO_SHORT = "https://www.youtube.com/shorts/LdHlyMLZihY"     // 사이트 소개 쇼츠 47초: 실기·PLC·필답·필기

type Props = { children?: React.ReactNode }

function VideoLink({ href, children = "유튜브 1분 영상" }: Props & { href: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" title="유튜브가 새 탭에서 열립니다"
      className="whitespace-nowrap text-rust font-semibold underline underline-offset-2">{children}</a>
  )
}

/** 시뮬레이터 소개 영상 */
export default function SimVideoLink({ children }: Props) {
  return <VideoLink href={SIM_VIDEO}>{children}</VideoLink>
}

/** 필기·필답을 공부하는 모습 */
export function StudyVideoLink({ children }: Props) {
  return <VideoLink href={STUDY_VIDEO}>{children}</VideoLink>
}

/** 사이트 전체 소개 쇼츠 */
export function IntroShortLink({ children = "유튜브 47초 영상" }: Props) {
  return <VideoLink href={INTRO_SHORT}>{children}</VideoLink>
}

/** 셀렉터 스위치 도움 영상을 그 장면("분:초")부터 */
export function SwitchVideoLink({ at }: { at: string }) {
  const [min, sec] = at.split(":").map(Number)
  return <VideoLink href={`${SWITCH_VIDEO}&t=${min * 60 + sec}s`}>{`유튜브 영상 ${at}`}</VideoLink>
}
