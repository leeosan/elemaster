"use client"
import { useEffect, useRef, useState } from "react"
import { createClient } from "@/lib/supabase"
import { MEDIA_COLS, youtubeThumb, type Media } from "@/lib/media-url"
export type { Media }

// 필기 자료 연동 2차 (2026-12-21 사용자 승인): 문제를 풀고 해설을 연 뒤 해설 아래 "관련 영상".
//  - 이 칸은 해설이 열렸을 때만 그려진다(부르는 쪽이 조건). 그려질 때 media_for_question(문제 id) 를 한 번 부른다
//    (공개 키 + 로그인 세션 권한, RLS: 공개된 것만·2019 이후 문제 자료는 관리자만). 순서 = 문제 → 주제 → 단원 → 과목, 최대 12개(함수가 정함).
//  - 자료가 없거나 못 불러오면 칸을 숨긴다.
//  - 처음엔 썸네일·제목·채널만. 누를 때만 그 자리에서 유튜브 플레이어(youtube-nocookie, 시작 초) 또는 인스타 공식 임베드(embed.js 도 그때 한 번).
//  - 쇼츠·릴스(is_vertical)는 세로 9:16 칸.
//  - 그림(위키미디어 공용, 2026-12-21)은 누르면 그 자리에서 크게. 출처(만든 이·라이선스)와 원본 주소를 늘 보인다(저작권 조건).

const cache = new Map<number, Media[]>()
const inflight = new Map<number, Promise<Media[] | null>>()

function loadMedia(qid: number): Promise<Media[] | null> {
  const hit = cache.get(qid)
  if (hit) return Promise.resolve(hit)
  let p = inflight.get(qid)
  if (!p) {
    p = (async () => {
      const { data, error } = await createClient().rpc("media_for_question", { qid }).select(`${MEDIA_COLS},target`)
      if (error || !Array.isArray(data)) return null // 실패는 기억하지 않음(다음에 다시)
      const all = data as unknown as (Media & { target: string })[]
      // 과목 "전체 강의"(여러 주제를 다루는 긴 영상, 2026-12-28)는 이 문제의 주제·단원 영상이 없을 때만 3개까지
      const near = all.filter(m => m.target !== "subject")
      const rows = (near.length ? near : all.slice(0, 3)).filter(m => m.provider === "youtube" || m.provider === "instagram" || (m.provider === "image" && m.thumbnail_url))
      cache.set(qid, rows)
      return rows
    })().finally(() => inflight.delete(qid))
    inflight.set(qid, p)
  }
  return p
}

/** max = 많아야 몇 개(없으면 전부) */
export default function RelatedMedia({ questionId, max }: { questionId: number; max?: number }) {
  const [found, setItems] = useState<Media[] | null>(() => cache.get(questionId) ?? null)

  useEffect(() => {
    let alive = true
    loadMedia(questionId).then(rows => { if (alive) setItems(rows) })
    return () => { alive = false }
  }, [questionId])

  const items = found?.slice(0, max)
  if (!items || items.length === 0) return null
  const name = items.some(m => m.provider === "image") ? "관련 영상·그림" : "관련 영상"
  return (
    <section className="mb-4" aria-label={name}>
      <p className="text-sm font-semibold text-gray-700 mb-2">{name} <span className="text-gray-400 font-normal">({items.length})</span></p>
      <MediaGrid key={questionId} items={items} />
    </section>
  )
}

/** 썸네일 카드 묶음: 누른 카드 하나만 그 자리에서 재생(다른 카드를 누르면 앞 것은 썸네일로). /videos 도 씀. */
export function MediaGrid({ items, cardClass }: { items: Media[]; cardClass?: string }) {
  const [playing, setPlaying] = useState<number | null>(null)
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {items.map(m => (
        <MediaCard key={m.id} m={m} playing={playing === m.id} onPlay={() => setPlaying(m.id)} cardClass={cardClass} />
      ))}
    </div>
  )
}

const boxOf = (m: Media) => (m.is_vertical ? "aspect-[9/16] w-full max-w-[260px] mx-auto" : "aspect-video w-full")

/** 누른 뒤의 재생 칸(유튜브 플레이어 · 인스타 공식 임베드). 필수개념의 영상 줄도 씀. */
export function MediaPlayer({ m }: { m: Media }) {
  if (m.provider !== "youtube") return <InstagramEmbed url={m.url} vertical={m.is_vertical} />
  return (
    <div className={`${boxOf(m)} bg-black`}>
      <iframe
        className="w-full h-full"
        src={`https://www.youtube-nocookie.com/embed/${m.external_id}?autoplay=1&rel=0&playsinline=1${m.start_seconds ? `&start=${m.start_seconds}` : ""}`}
        title={m.title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  )
}

function MediaCard({ m, playing, onPlay, cardClass = "bg-white border border-gray-200 rounded-xl" }: { m: Media; playing: boolean; onPlay: () => void; cardClass?: string }) {
  if (m.provider === "image") return <ImageCard m={m} open={playing} onOpen={onPlay} cardClass={cardClass} />
  const box = boxOf(m)
  const thumb = m.provider === "youtube"
    ? (m.is_vertical ? `https://i.ytimg.com/vi/${m.external_id}/hqdefault.jpg` : youtubeThumb(m.external_id))
    : m.thumbnail_url
  const label = m.provider === "youtube" ? (m.is_vertical ? "쇼츠" : "유튜브") : (m.is_vertical ? "릴스" : "인스타그램")
  return (
    <div className={`${cardClass} overflow-hidden`}>
      {playing ? (
        <MediaPlayer m={m} />
      ) : (
        <button type="button" onClick={onPlay} className="group block w-full text-left" aria-label={`${m.title} 재생`}>
          <div className={`${box} relative bg-gray-100 overflow-hidden`}>
            {thumb ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={thumb} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">{label}</div>
            )}
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="w-12 h-12 rounded-full bg-black/60 group-hover:bg-black/75 flex items-center justify-center">
                <span className="ml-1 w-0 h-0 border-y-[9px] border-y-transparent border-l-[15px] border-l-white" />
              </span>
            </span>
            <span className="absolute left-2 top-2 text-[11px] font-semibold px-1.5 py-0.5 rounded bg-black/60 text-white">{label}</span>
          </div>
        </button>
      )}
      <div className="px-3 py-2">
        <p className="text-sm font-medium text-gray-800 leading-snug line-clamp-2">{m.title}</p>
        <p className="mt-0.5 text-xs text-gray-500 truncate">
          {m.source ? `${m.source} · ` : ""}
          <a href={m.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{m.provider === "youtube" ? "유튜브에서 보기" : "인스타그램에서 보기"}</a>
        </p>
      </div>
    </div>
  )
}

function ImageCard({ m, open, onOpen, cardClass }: { m: Media; open: boolean; onOpen: () => void; cardClass: string }) {
  return (
    <div className={`${cardClass} overflow-hidden ${open ? "sm:col-span-2" : ""}`}>
      <button type="button" onClick={onOpen} disabled={open} className={`relative block w-full bg-white ${open ? "" : "aspect-video"}`} aria-label={`${m.title} 크게 보기`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={m.thumbnail_url ?? ""} alt={m.title} loading="lazy" decoding="async" className={open ? "block w-full h-auto max-h-[80vh] object-contain p-2" : "absolute inset-0 w-full h-full object-contain p-2"} />
        {!open && <span className="absolute left-2 top-2 text-[11px] font-semibold px-1.5 py-0.5 rounded bg-black/60 text-white">그림</span>}
      </button>
      <div className="px-3 py-2">
        <p className="text-sm font-medium text-gray-800 leading-snug line-clamp-2">{m.title}</p>
        <p className="mt-0.5 text-xs text-gray-500 break-words">
          {m.source ? `${m.source} · ` : ""}
          <a href={m.url} target="_blank" rel="noopener noreferrer" className="hover:underline">원본·저작권 보기</a>
        </p>
      </div>
    </div>
  )
}

// 인스타 공식 임베드: blockquote + embed.js(처음 누를 때 한 번만 받음) → instgrm.Embeds.process()
declare global { interface Window { instgrm?: { Embeds: { process: () => void } } } }
let igScript: Promise<void> | null = null
function loadInstagram(): Promise<void> {
  if (window.instgrm) return Promise.resolve()
  if (!igScript) {
    igScript = new Promise((ok, bad) => {
      const s = document.createElement("script")
      s.src = "https://www.instagram.com/embed.js"
      s.async = true
      s.onload = () => ok()
      s.onerror = () => { igScript = null; bad(new Error("embed.js")) }
      document.body.appendChild(s)
    })
  }
  return igScript
}

function InstagramEmbed({ url, vertical }: { url: string; vertical: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let alive = true
    loadInstagram().then(() => { if (alive) window.instgrm?.Embeds.process() }).catch(() => { if (alive) setFailed(true) })
    return () => { alive = false }
  }, [url])
  if (failed) return (
    <div className="aspect-video w-full flex items-center justify-center text-sm text-gray-500 bg-gray-50">
      불러오지 못했습니다. <a href={url} target="_blank" rel="noopener noreferrer" className="ml-1 text-blue-600 hover:underline">인스타그램에서 보기</a>
    </div>
  )
  return (
    <div ref={ref} className={`w-full ${vertical ? "max-w-[340px]" : "max-w-[540px]"} mx-auto`}>
      <blockquote className="instagram-media" data-instgrm-permalink={url} data-instgrm-version="14"
        style={{ margin: 0, width: "100%", minWidth: 0, border: 0 }}>
        <a href={url} target="_blank" rel="noopener noreferrer" className="block p-4 text-sm text-blue-600">인스타그램 게시물 불러오는 중…</a>
      </blockquote>
    </div>
  )
}
