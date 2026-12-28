"use client"
import { useMemo, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { MediaPlayer } from "../cbt/RelatedMedia"
import { youtubeThumb, type Media } from "@/lib/media-url"

// /videos 화면 (서버가 넘긴 공개 자료로만 그림, 추가 DB 요청 없음). 2026-12-28 다시 구성.
// 위 = 주제 찾기 칸 + 과목 탭, 아래 = 고른 과목의 단원 → 주제 → 영상(주제마다 SHOW 개, 나머지는 [더 보기]), 맨 끝 = 과목 전체 강의.
// 고른 과목은 주소의 # 뒤에 적는다(새로고침·뒤로 가기·링크 보내기).

export type TopicRow = { id: number; subject: string; chapter: string; topic: string; often: boolean }
export type VideoRow = Media & { target: "exam" | "subject" | "chapter" | "topic"; subject: string | null; chapter: string | null; topic_id: number | null; sort_order: number }
type Concepts = Record<number, { name: string; href: string }>

const SHOW = 3
const SUBJECT_ORDER = ["전기이론", "전기기기", "전력전자", "송배전공학", "전기설비", "디지털공학", "공업경영"]
// 단원 차례 = 배우는 흐름. 여기 없는 단원은 뒤에 주제 번호 순.
const CHAPTER_ORDER: Record<string, string[]> = {
  "전기이론": ["직류회로", "정전계", "자기회로", "교류회로", "3상회로", "회로망", "비정현파", "과도현상", "4단자망", "전기계측"],
  "송배전공학": ["전력계통", "송전선로", "조상설비", "안정도", "고장해석", "중성점접지", "이상전압", "차단기·개폐기", "보호계전", "변전소", "배전", "수력·화력", "원자력·신재생"],
  "전기설비": ["총칙", "배선재료", "공사재료", "접지시스템", "저압설비", "수변전설비", "고압·특고압", "배전공사", "발전·변전", "분산형전원", "전기사용장소", "조명설비", "전기철도", "안전관리"],
}

export default function VideosBrowser({ topics, videos, concepts }: { topics: TopicRow[]; videos: VideoRow[]; concepts: Concepts }) {
  const { subjects, exam } = useMemo(() => build(topics, videos), [topics, videos])
  const hash = useSyncExternalStore(onHash, readHash, () => "")
  const [query, setQuery] = useState("")
  const [playing, setPlaying] = useState<string | null>(null)

  if (!subjects.length) return <p className="mt-8 text-[15px] text-muted">아직 공개된 영상이 없습니다.</p>

  const cur = subjects.find(s => s.name === hash) ?? subjects[0]
  const q = norm(query)
  const found = q ? subjects.flatMap(s => s.chapters.flatMap(c => c.topics.filter(t => norm(t.topic).includes(q) || norm(c.name).includes(q)))) : []
  const list = { playing, onPlay: setPlaying }

  return (
    <div className="mt-6">
      <label className="block max-w-xl">
        <span className="text-[14px] font-semibold">주제 찾기</span>
        <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="예: 유도전동기, 접지, 관리도" enterKeyHint="search"
          className="mt-1 w-full border border-line rounded bg-white px-3 py-2.5 text-[16px]" />
      </label>

      {q ? (
        <section className="mt-6" aria-label="찾은 주제">
          <p className="text-[15px] text-muted" role="status">{found.length ? `찾은 주제 ${found.length}개` : "맞는 주제가 없습니다. 낱말을 짧게 줄여 보세요."}</p>
          {found.map(t => <Topic key={t.id} t={t} path={`${t.subject} · ${t.chapter}`} concept={concepts[t.id]} {...list} />)}
        </section>
      ) : (
        <>
          <nav aria-label="과목" className="mt-5 grid grid-cols-4 sm:flex sm:flex-wrap gap-2">
            {subjects.map(s => (
              <a key={s.name} href={`#${s.name}`} aria-current={s === cur ? "true" : undefined}
                onClick={e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); setPlaying(null); goSubject(s.name) }}
                className={`flex items-center justify-center rounded border px-1 sm:px-4 min-h-11 text-[14px] sm:text-[15px] font-semibold whitespace-nowrap ${s === cur ? "bg-wood text-onwood border-wood" : "bg-paper border-line hover:border-wood"}`}>
                {s.name}
              </a>
            ))}
          </nav>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 text-[14px]">
            {cur.chapters.map((c, i) => <Jump key={c.name} to={`ch-${i}`}>{c.name}</Jump>)}
            {(cur.own.length > 0 || exam.length > 0) && <Jump to="ch-all">전체 강의</Jump>}
          </div>

          {cur.chapters.map((c, i) => (
            <section key={cur.name + c.name} id={`ch-${i}`} className="mt-9 scroll-mt-24">
              <h2 className="text-[20px] font-bold border-b-2 border-wood pb-1.5">{c.name}</h2>
              {c.own.length > 0 && <Block name="단원 전체 강의" items={c.own} k={`c${i}`} {...list} />}
              {c.topics.map(t => <Topic key={t.id} t={t} concept={concepts[t.id]} {...list} />)}
            </section>
          ))}
          {(cur.own.length > 0 || exam.length > 0) && (
            <section key={cur.name} id="ch-all" className="mt-9 scroll-mt-24">
              <h2 className="text-[20px] font-bold border-b-2 border-wood pb-1.5">전체 강의</h2>
              {cur.own.length > 0 && <Block name={`${cur.name} 여러 주제`} items={cur.own} k="s" {...list} />}
              {exam.length > 0 && <Block name="여러 과목" items={exam} k="e" {...list} />}
            </section>
          )}
        </>
      )}
    </div>
  )
}

/** 단원으로 내려가기. 주소의 # 은 과목 이름이 쓰므로 바꾸지 않는다. */
const Jump = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <button type="button" onClick={() => document.getElementById(to)?.scrollIntoView()} className="min-h-10 text-rust underline underline-offset-4">{children}</button>
)

type ListProps = { playing: string | null; onPlay: (k: string) => void }

function Topic({ t, path, concept, ...list }: { t: TopicNode; path?: string; concept?: Concepts[number] } & ListProps) {
  return <Block name={t.topic} often={t.often} path={path} concept={concept} items={t.items} k={`t${t.id}`} {...list} />
}

function Block({ name, often, path, concept, items, k, playing, onPlay }: { name: string; often?: boolean; path?: string; concept?: Concepts[number]; items: VideoRow[]; k: string } & ListProps) {
  const [open, setOpen] = useState(false)
  const rest = items.length - SHOW
  return (
    <div className="mt-5">
      {path && <p className="text-[13px] text-muted">{path}</p>}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <h3 className="text-[17px] font-bold">{name}</h3>
        {often && <span className="rounded bg-amp px-1.5 text-[12px] font-bold leading-[1.6] text-ink">빈출</span>}
        {concept && <Link href={concept.href} aria-label={`${name} 개념 읽기`} className="ml-auto py-1 text-[14px] text-rust underline underline-offset-4">개념 읽기</Link>}
      </div>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
        {(open ? items : items.slice(0, SHOW)).map(m => <Card key={m.id} m={m} on={playing === k + m.id} onPlay={() => onPlay(k + m.id)} />)}
      </ul>
      {rest > 0 && (
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`${name} ${open ? "접기" : `${rest}개 더 보기`}`}
          className="mt-2 min-h-11 w-full sm:w-auto rounded border border-line bg-paper px-5 text-[14px] font-semibold hover:border-wood">
          {open ? "접기" : `${rest}개 더 보기`}
        </button>
      )}
    </div>
  )
}

/** 폰 = 왼쪽 썸네일 + 오른쪽 제목 한 줄, 넓은 화면 = 카드. 누르면 그 자리에서 재생(폰은 줄 전체 너비). */
function Card({ m, on, onPlay }: { m: VideoRow; on: boolean; onPlay: () => void }) {
  const site = m.provider === "youtube" ? "유튜브" : m.provider === "instagram" ? "인스타그램" : "원본·저작권"
  const thumb = m.provider === "youtube" ? youtubeThumb(m.external_id) : m.thumbnail_url
  const text = (
    <>
      <span className="line-clamp-2 text-[14px] sm:text-[15px] font-medium leading-snug [overflow-wrap:anywhere]">{cleanTitle(m.title)}</span>
      {m.source && <span className="mt-0.5 block truncate text-[13px] text-muted">{m.source}</span>}
    </>
  )
  const link = <a href={m.url} target="_blank" rel="noopener noreferrer" className="inline-block py-1 text-[13px] text-rust underline">{site}에서 보기</a>
  if (on) return (
    <li className="overflow-hidden rounded border border-wood bg-paper">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {m.provider === "image" ? <img src={m.thumbnail_url ?? ""} alt={m.title} className="block w-full h-auto p-2" /> : <MediaPlayer m={m} />}
      <div className="px-3 py-2">{text}{link}</div>
    </li>
  )
  return (
    <li className="overflow-hidden rounded border border-line bg-paper hover:border-wood">
      <button type="button" onClick={onPlay} aria-label={`${m.title} ${m.provider === "image" ? "크게 보기" : "재생"}`} className="flex w-full items-center text-left sm:block">
        <span className="relative block aspect-video w-[136px] shrink-0 overflow-hidden bg-gray-100 sm:w-full">
          {thumb ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
          ) : <span className="absolute inset-0 flex items-center justify-center text-[13px] text-muted">{site}</span>}
          {m.is_vertical && <span className="absolute left-1.5 top-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[12px] font-semibold text-white">짧은 영상</span>}
        </span>
        <span className="block min-w-0 flex-1 px-3 py-2">{text}</span>
      </button>
    </li>
  )
}

// ── 묶기 ───────────────────────────────────────────────────────────
type TopicNode = TopicRow & { items: VideoRow[] }
type ChapterNode = { name: string; own: VideoRow[]; topics: TopicNode[] }
type SubjectNode = { name: string; own: VideoRow[]; chapters: ChapterNode[] }

function build(topics: TopicRow[], videos: VideoRow[]): { subjects: SubjectNode[]; exam: VideoRow[] } {
  // 주제 안 차례: 가로 강의 → 짧은 세로 영상 → 제목에 한글이 없는 영상(같은 것끼리는 관리자 순서 그대로)
  const late = (v: VideoRow) => (/[가-힣]/.test(v.title) ? 0 : 2) + (v.is_vertical ? 1 : 0)
  const pick = (f: (v: VideoRow) => boolean) => videos.filter(f).sort((a, b) => late(a) - late(b))
  const subjects = [...new Set(topics.map(t => t.subject))].sort((a, b) => rank(SUBJECT_ORDER, a) - rank(SUBJECT_ORDER, b)).map((name): SubjectNode => {
    const mine = topics.filter(t => t.subject === name)
    const order = CHAPTER_ORDER[name] ?? []
    const chapters = [...new Set(mine.map(t => t.chapter))].sort((a, b) => rank(order, a) - rank(order, b)).map((c): ChapterNode => ({
      name: c,
      own: pick(v => v.target === "chapter" && v.subject === name && v.chapter === c),
      topics: mine.filter(t => t.chapter === c).map(t => ({ ...t, items: pick(v => v.target === "topic" && v.topic_id === t.id) })).filter(t => t.items.length > 0),
    })).filter(c => c.own.length > 0 || c.topics.length > 0)
    return { name, chapters, own: pick(v => v.target === "subject" && v.subject === name) }
  }).filter(s => s.chapters.length > 0 || s.own.length > 0)
  return { subjects, exam: pick(v => v.target === "exam") }
}

const rank = (order: string[], s: string) => { const i = order.indexOf(s); return i < 0 ? 99 : i }
const norm = (s: string) => s.toLowerCase().replace(/[\s·()/,-]/g, "")
/** 제목 뒤에 줄줄이 붙은 해시태그는 화면에서만 뺀다. */
const cleanTitle = (s: string) => s.replace(/\s*#[^\s#]+/g, "").trim() || s

// ── 고른 과목 = 주소의 # ─────────────────────────────────────────────
const onHash = (f: () => void) => { addEventListener("hashchange", f); return () => removeEventListener("hashchange", f) }
const readHash = () => { try { return decodeURIComponent(location.hash.slice(1)) } catch { return "" } }
const goSubject = (name: string) => { history.replaceState(history.state, "", `#${encodeURIComponent(name)}`); dispatchEvent(new HashChangeEvent("hashchange")) }
