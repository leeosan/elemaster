import Link from "next/link"
import { notFound } from "next/navigation"
import { pageMeta } from "@/lib/seo"
import { TOPICS } from "@/lib/plc-basics"
import { seenOf } from "@/lib/plc-exam"
import ConceptVideos from "@/app/concepts/ConceptVideos"
import Memo from "@/app/pildap/Memo"
import Blocks, { Say } from "../Blocks"
import SeenList, { SeenBadge } from "../Seen"
import Tabs from "../Tabs"
import { loadPlcVideos } from "../load"

// PLC 기본개념 한 주제: 쉬운 글과 그림, 눌러 보는 래더 → 외울 것(가리고 외우기) → 틀리기 쉬운 곳 → 강의 영상 → 나온 회차.
// 영상은 DB 에서 5분마다 새로 읽는다(관리자 "자료 관리", 과목 PLC, 단원 = 주제 이름).
export const revalidate = 300
export const dynamicParams = false
export const generateStaticParams = () => TOPICS.map((t) => ({ topic: t.slug }))
type Props = { params: Promise<{ topic: string }> }

export async function generateMetadata({ params }: Props) {
  const { topic } = await params
  const t = TOPICS.find((x) => x.slug === topic)
  if (!t) return {}
  return pageMeta({
    path: `/plc/${t.slug}`,
    title: `${t.name}: XG5000 PLC 기본개념 | EleMaster`,
    description: `${t.lead} 전기기능장 실기 PLC를 XG5000 래더로 배웁니다. 화면에서 버튼을 눌러 보고, 외울 것과 틀리기 쉬운 곳을 정리합니다.`,
    type: "article",
  })
}

const CARD = "rounded border border-line bg-paper p-4 text-[16px] leading-[1.75] break-words sm:p-5"
const H2 = "text-[20px] font-bold leading-snug"
const PLAIN = "px-4 py-2.5 rounded border border-wood font-semibold hover:bg-board"

export default async function PlcTopicPage({ params }: Props) {
  const { topic } = await params
  const at = TOPICS.findIndex((x) => x.slug === topic)
  if (at < 0) notFound()
  const t = TOPICS[at], prev = TOPICS[at - 1], next = TOPICS[at + 1], seen = seenOf(t.slug).n
  const videos = (await loadPlcVideos([t.name])).get(t.name) ?? []
  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <Tabs at={0} />
      <p className="mt-6 text-[14px] text-muted tabular"><Link href="/plc" className="text-rust underline">기본개념 전체</Link> {at + 1} / {TOPICS.length}</p>
      <h1 className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[26px] sm:text-[30px] font-bold leading-tight">{t.name}{seen > 0 && <SeenBadge n={seen} />}</h1>
      <p className="mt-2 text-[17px] leading-relaxed">{t.lead}</p>
      <article className="mt-5 space-y-5">
        {t.parts.map((p, i) => <section key={p.h} id={`p${i + 1}`} className={`scroll-mt-20 ${CARD}`}><h2 className={H2}>{p.h}</h2><Blocks b={p.b} /></section>)}
        <div className={`${CARD} [&>section:first-child]:mt-0`}>
          <Memo name={t.name} {...t.memo} />
          <h2 className="mt-5 text-[17px] font-bold text-rust">틀리기 쉬운 곳</h2>
          <ul className="mt-1 list-disc space-y-1.5 pl-5">{t.warn.map((w) => <li key={w}><Say text={w} /></li>)}</ul>
          <ConceptVideos name={t.name} items={videos} />
        </div>
      </article>
      <SeenList slug={t.slug} />
      <div className="mt-8 flex flex-wrap gap-3">
        {next && <Link href={`/plc/${next.slug}`} className="px-4 py-2.5 rounded bg-wood text-onwood font-semibold hover:brightness-125">다음: {next.name}</Link>}
        {prev && <Link href={`/plc/${prev.slug}`} className={PLAIN}>이전: {prev.name}</Link>}
        <Link href="/plc" className={PLAIN}>기본개념 전체</Link>
      </div>
    </main>
  )
}
