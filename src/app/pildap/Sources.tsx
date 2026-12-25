"use client"
import { useState } from "react"
import { MediaPlayer } from "@/app/cbt/RelatedMedia"
import type { Item } from "./load"

// 문제 아래의 풀이 영상 단추와 원문 링크. 영상은 그 문제 자리부터 바로 아래에서 나오고,
// 한 화면에서 하나만 튼다(다른 문제에서 누르면 앞 것은 닫힌다). 관리자가 공개해 둔 영상만 단추가 나온다.
let playingNow: ((on: false) => void) | null = null
const intoView = (el: HTMLDivElement | null) => { el?.scrollIntoView({ block: "nearest" }) }
const BUTTON = "flex min-h-11 items-center gap-2 rounded border border-wood px-4 text-[15px] font-semibold"

export default function Sources({ item: { r, n, href, video } }: { item: Item }) {
  const [on, setOn] = useState(false)
  function press() {
    if (playingNow !== setOn) playingNow?.(false)
    playingNow = setOn
    setOn(!on)
  }
  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2">
        {video && (
          <button type="button" onClick={press} aria-expanded={on} aria-label={`${r}회 ${n}번 풀이 영상${on ? " 닫기" : ""}`}
            className={`${BUTTON} ${on ? "bg-wood text-onwood hover:brightness-125" : "bg-blue-50 hover:bg-blue-100"}`}>
            <span aria-hidden className={on ? "size-2.5 bg-current" : "border-y-[6px] border-l-[9px] border-y-transparent border-l-current"} />{on ? "영상 닫기" : "풀이 영상"}
          </button>
        )}
        <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${r}회 ${n}번 원문 보기, 새 탭`} className={`${BUTTON} text-rust hover:bg-board`}>원문 보기</a>
      </div>
      {on && video && (
        <div ref={intoView} className="mt-3 scroll-my-20">
          <MediaPlayer m={video} />
          <p className="mt-1.5 text-[14px] leading-snug text-muted">
            {r}회 {n}번 풀이{video.source && `, ${video.source}`}. {video.start_seconds === null && `문제별 시작 시각을 몰라 처음부터 나옵니다. ${n}번으로 넘겨서 보세요. `}
            <a href={video.url} target="_blank" rel="noopener noreferrer" className="text-rust underline underline-offset-2">유튜브에서 보기</a>
          </p>
        </div>
      )}
    </div>
  )
}
