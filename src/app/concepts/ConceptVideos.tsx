"use client"
import { useState } from "react"
import { youtubeThumb, type Media } from "@/lib/media-url"
import { MediaPlayer } from "@/app/cbt/RelatedMedia"

// 개념 글 아래 영상 줄. 처음엔 작은 썸네일·제목만(글 읽기를 밀어내지 않게), 누른 것 하나만 그 자리에서 크게 재생.
const FIRST = 2

export default function ConceptVideos({ name, items }: { name: string; items: Media[] }) {
  const [playing, setPlaying] = useState<number | null>(null)
  const [all, setAll] = useState(false)
  if (items.length === 0) return null
  const rest = items.length - FIRST
  return (
    <section aria-label={`${name} 영상`} className="mt-5 border-t border-line pt-3">
      <h3 className="text-[15px] font-bold">영상으로 보기</h3>
      <ul className="mt-1">
        {(all ? items : items.slice(0, FIRST)).map((m) => (
          <li key={m.id} className="py-2">
            {playing === m.id && <div className="mb-2"><MediaPlayer m={m} /></div>}
            {playing === m.id ? <Text m={m} /> : (
              <button type="button" onClick={() => setPlaying(m.id)} aria-label={`${m.title} 재생`} className="group flex w-full items-center gap-3 text-left">
                <span className="relative w-28 shrink-0 aspect-video overflow-hidden rounded bg-gray-100">
                  {(m.provider === "youtube" || m.thumbnail_url) && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.provider === "youtube" ? youtubeThumb(m.external_id) : m.thumbnail_url ?? ""} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                  )}
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/60 group-hover:bg-black/80">
                      <span className="ml-0.5 h-0 w-0 border-y-[6px] border-y-transparent border-l-[10px] border-l-white" />
                    </span>
                  </span>
                </span>
                <Text m={m} />
              </button>
            )}
          </li>
        ))}
      </ul>
      {!all && rest > 0 && (
        <button type="button" onClick={() => setAll(true)} className="mt-1 min-h-11 text-[14px] font-semibold text-rust underline">영상 {rest}개 더 보기</button>
      )}
    </section>
  )
}

function Text({ m }: { m: Media }) {
  return (
    <span className="block min-w-0">
      <span className="line-clamp-2 text-[14px] font-medium leading-snug group-hover:underline">{m.title.replace(/#\S+/g, "").trim() || m.title}</span>
      <span className="mt-0.5 block truncate text-[13px] leading-snug text-muted">{[m.source, m.is_vertical && "짧은 영상"].filter(Boolean).join(" · ")}</span>
    </span>
  )
}
