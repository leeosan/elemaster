import Link from "next/link"

/** 영상 아래 알림: 유튜브 플레이어로 거는 것일 뿐이라는 것과, 내려 달라는 말을 받을 곳 */
export default function Rights() {
  return (
    <p className="mt-8 max-w-2xl text-[14px] leading-relaxed text-muted">
      영상은 유튜브에서 재생되며 저작권은 각 채널에 있습니다. 채널 주인이 원하지 않으면 바로 내리겠습니다. <Link href="/community" className="text-rust underline underline-offset-2">커뮤니티</Link>에 남겨 주세요.
    </p>
  )
}
