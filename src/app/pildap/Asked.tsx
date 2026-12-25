"use client"
import { useState } from "react"
import type { Media } from "@/lib/media-url"
import { MediaPlayer } from "@/app/cbt/RelatedMedia"

// "이렇게 나왔습니다": 묻는 꼴마다 나온 회차. 왼쪽 = 원문(그 사이트, 새 탭), 오른쪽 = 풀이 영상을 그 문제 자리부터 바로 아래에서 재생.
// 영상은 관리자가 공개해 둔 것만 넘어온다. 한 화면에서 하나만 재생한다(다른 주제에서 누르면 앞 것은 닫힌다).
export type AskedQ = { r: number; n: number; href: string; video?: Media }
export type AskedRow = { what: string; qs: AskedQ[] }

type Close = (v: null) => void
let playingNow: Close | null = null
const intoView = (el: HTMLDivElement | null) => { el?.scrollIntoView({ block: "nearest" }) }

export default function Asked({ name, rows }: { name: string; rows: AskedRow[] }) {
  const [playing, setPlaying] = useState<string | null>(null)
  function press(k: string) {
    if (playingNow !== setPlaying) playingNow?.(null)
    playingNow = setPlaying
    setPlaying(playing === k ? null : k)
  }
  return (
    <section aria-label={`${name}: 나온 회차`} className="mt-5 border-t border-line pt-4">
      <h3 className="text-[17px] font-bold">이렇게 나왔습니다</h3>
      <ul className="mt-2 space-y-4">
        {rows.map((row, i) => {
          const on = row.qs.find((q) => playing === `${i}.${q.r}.${q.n}`)
          return (
            <li key={row.what}>
              <p className="leading-snug">{row.what}</p>
              <ul className="mt-2 flex flex-wrap gap-2 text-[15px]">
                {row.qs.map((q) => (
                  <li key={`${q.r}.${q.n}`} className="flex overflow-hidden rounded border border-line">
                    <a href={q.href} target="_blank" rel="noopener noreferrer" aria-label={`${q.r}회 ${q.n}번 문제, 새 탭`}
                      className="flex min-h-11 items-center px-3 tabular text-rust underline underline-offset-2 hover:bg-board">{q.r}회 {q.n}번</a>
                    {q.video && (
                      <button type="button" onClick={() => press(`${i}.${q.r}.${q.n}`)} aria-expanded={on === q} aria-label={`${q.r}회 ${q.n}번 풀이 영상`}
                        className={`flex min-h-11 items-center gap-1.5 border-l border-line px-2.5 ${on === q ? "bg-wood text-onwood" : "bg-blue-50 hover:bg-blue-100"}`}>
                        <span aria-hidden className={on === q ? "size-2.5 bg-current" : "border-y-[6px] border-l-[9px] border-y-transparent border-l-current"} />풀이
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              {on?.video && (
                <div key={`${on.r}.${on.n}`} ref={intoView} className="mt-3 scroll-my-20">
                  <MediaPlayer m={on.video} />
                  <p className="mt-1.5 text-[14px] leading-snug text-muted">
                    {on.r}회 {on.n}번 풀이{on.video.source && `, ${on.video.source}`}. {on.video.start_seconds === null && `문제별 시작 시각을 몰라 처음부터 나옵니다. ${on.n}번으로 넘겨서 보세요. `}
                    <a href={on.video.url} target="_blank" rel="noopener noreferrer" className="text-rust underline underline-offset-2">유튜브에서 보기</a>
                  </p>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
