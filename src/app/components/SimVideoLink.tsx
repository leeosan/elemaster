/** 시뮬레이터 소개 영상(유튜브, 새 탭)으로 가는 글자 링크. 영상을 새로 올리면 이 주소만 바꾼다. */
const SIM_VIDEO = "https://www.youtube.com/watch?v=F9mj2GzDoZo"

export default function SimVideoLink({ children = "유튜브 1분 영상" }: { children?: React.ReactNode }) {
  return (
    <a href={SIM_VIDEO} target="_blank" rel="noopener noreferrer" title="유튜브가 새 탭에서 열립니다"
      className="whitespace-nowrap text-rust font-semibold underline underline-offset-2">{children}</a>
  )
}
