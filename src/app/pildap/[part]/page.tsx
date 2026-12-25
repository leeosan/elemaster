import Link from "next/link"
import { notFound } from "next/navigation"
import { pageMeta } from "@/lib/seo"
import { anonClient } from "@/lib/supabase-server"
import { MEDIA_COLS, PILDAP, type Media } from "@/lib/media-url"
import { PARTS, TOTAL, cutOf, partQs, qOf, qsOf, sourceUrl, type Ask, type Topic } from "@/lib/pildap"
import { FigureView } from "@/app/components/draw"
import { FIGURES } from "../figures"
import Rich from "../Rich"
import Memo from "../Memo"
import Asked, { type AskedQ, type AskedRow } from "../Asked"

// 필답 필수 암기 개념 한 묶음. 주제마다 쉬운 설명 → 그림 → 외울 것(가리고 외우기) → 예 → 틀리기 쉬운 곳 → 나온 회차(원문·풀이 영상).
// 풀이 영상은 관리자 "자료 관리" 에서 공개해 둔 것만 단추가 나온다(5분마다 새로 읽음).
export const revalidate = 300
export const dynamicParams = false
export const generateStaticParams = () => PARTS.map((p) => ({ part: p.slug }))
type Props = { params: Promise<{ part: string }> }

export async function generateMetadata({ params }: Props) {
  const { part } = await params
  const p = PARTS.find((x) => x.slug === part)
  if (!p) return {}
  return pageMeta({
    path: `/pildap/${p.slug}`,
    title: `${p.name} 필수 암기: 전기기능장 실기 필답 | EleMaster`,
    description: `전기기능장 실기 필답형에 나온 ${p.topics.slice(0, 4).map((t) => t.name).join(", ")} 등 ${p.topics.length}개 주제를 그림과 함께 정리했습니다.`,
    type: "article",
  })
}

async function loadVideos() {
  const { data } = await anonClient().from("media_links").select(MEDIA_COLS).eq("target", "subject").eq("subject", PILDAP).eq("provider", "youtube")
  return new Map(((data ?? []) as unknown as Media[]).map((m) => [m.external_id, m]))
}

function rowsOf(asks: Ask[], videos: Map<string, Media>): AskedRow[] {
  return asks.map(([what, qs]) => ({
    what,
    qs: qs.split(" ").map((s): AskedQ => {
      const q = qOf(s), cut = cutOf(q), m = cut && videos.get(cut.id)
      const video = m ? { ...m, start_seconds: cut.start, url: cut.start ? `${m.url}&t=${cut.start}s` : m.url } : undefined
      return { ...q, href: sourceUrl(q), video }
    }),
  }))
}

export default async function PildapPartPage({ params }: Props) {
  const { part } = await params
  const at = PARTS.findIndex((x) => x.slug === part)
  if (at < 0) notFound()
  const p = PARTS[at], next = PARTS[at + 1]
  const videos = await loadVideos()
  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <Link href="/pildap" className="text-[14px] text-rust underline">필답 전체</Link>
      <h1 className="mt-2 text-[26px] sm:text-[30px] font-bold">{p.name} 필수 암기</h1>
      <p className="mt-2 text-[16px] leading-relaxed">{p.intro} 필답 {TOTAL}문제 중 {partQs(p).size}문제가 여기에서 나왔습니다.</p>
      <nav aria-label="주제" className="mt-4 flex flex-wrap gap-2">
        {p.topics.map((t) => <a key={t.id} href={`#${t.id}`} className="border border-line bg-paper rounded px-3 py-1.5 text-[14px] hover:border-wood">{t.name}</a>)}
      </nav>
      <div className="mt-6 space-y-5">
        {p.topics.map((t) => <TopicCard key={t.id} t={t} rows={rowsOf(t.asks, videos)} />)}
      </div>
      <p className="mt-5 text-[14px] leading-relaxed text-muted">
        규정의 숫자는 한국전기설비규정(KEC) 2026년 1월 개정판과 맞춰 보았습니다. 규정은 바뀔 수 있으니 시험 전에 현행 규정을 확인하고, 영상의 숫자가 글과 다르면 글을 따르세요.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        {next && <Link href={`/pildap/${next.slug}`} className="px-4 py-2.5 rounded bg-wood text-onwood font-semibold hover:brightness-125">다음 묶음: {next.name}</Link>}
        <Link href="/pildap" className="px-4 py-2.5 rounded border border-wood font-semibold hover:bg-board">필답 전체</Link>
      </div>
    </main>
  )
}

function TopicCard({ t, rows }: { t: Topic; rows: AskedRow[] }) {
  return (
    <article id={t.id} className="scroll-mt-20 bg-paper border border-line rounded p-5 text-[16px] leading-[1.75] break-words">
      <h2 className="flex items-baseline justify-between gap-3 text-[20px] font-bold leading-snug">
        {t.name}<span className="shrink-0 text-[15px] tabular text-rust">{qsOf(t).length}번 나옴</span>
      </h2>
      <p className="mt-3"><Rich text={t.lead} /></p>
      {FIGURES[t.id].map((f) => <FigureView key={f.alt} f={f} />)}
      <Memo name={t.name} formulas={t.formulas} tables={t.tables} memo={t.memo} />
      {t.examples?.map(([q, ...steps]) => (
        <div key={q} className="mt-4">
          <p><b className="text-rust">예</b> <Rich text={q} /></p>
          {steps.length === 1 ? <p className="mt-1"><Rich text={steps[0]} /></p>
            : <ol className="mt-1 list-decimal space-y-1 pl-6">{steps.map((s) => <li key={s}><Rich text={s} /></li>)}</ol>}
        </div>
      ))}
      {t.warn && (
        <div className="mt-4">
          <b className="text-rust">틀리기 쉬운 곳</b>
          <ul className="mt-1 list-disc space-y-1 pl-5">{t.warn.map((w) => <li key={w}><Rich text={w} /></li>)}</ul>
        </div>
      )}
      {t.tool && <Link href={t.tool[0]} className="mt-4 inline-block px-4 py-2 rounded border border-wood font-semibold text-[15px] hover:bg-board">{t.tool[1]}</Link>}
      <Asked name={t.name} rows={rows} />
    </article>
  )
}
