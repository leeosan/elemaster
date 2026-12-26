import Link from "next/link"
import { notFound } from "next/navigation"
import { pageMeta } from "@/lib/seo"
import { CONCEPTS, anchorOf, type Block, type Concept } from "@/lib/concepts"
import Bars from "@/app/components/Bars"
import LevelTag from "../LevelTag"
import ConceptFigure from "../figures"
import ConceptVideos from "../ConceptVideos"
import { loadConceptVideos } from "@/lib/concept-videos"
import { cbtTypes, type CbtType } from "@/lib/cbt-types"
import { OftenBadge } from "@/app/pildap/Often"

// 과목 하나의 필수개념. 주제마다 빈출 유형과 횟수(lib/cbt-types.ts), 영상(관리자가 공개한 것, 5분마다 새로 읽음), "이 주제 문제 풀기" = 빈출 퀴즈를 그 주제로(/quiz?topics=).
export const revalidate = 300
export const dynamicParams = false
export const generateStaticParams = () => CONCEPTS.map((s) => ({ subject: s.slug }))
type Props = { params: Promise<{ subject: string }> }

const TYPES = cbtTypes()
/** 이 자리(/concepts/과목#주제)에 이어진 빈출 유형, 많이 나온 차례 */
const typesAt = (href: string) => TYPES.filter((t) => t.place?.concept === href).sort((a, b) => b.rounds.length - a.rounds.length)

export async function generateMetadata({ params }: Props) {
  const { subject } = await params
  const it = CONCEPTS.find((x) => x.slug === subject)
  if (!it) return {}
  return pageMeta({
    path: `/concepts/${it.slug}`,
    title: `${it.name} 필수개념·공식: 전기기능장 필기 | EleMaster`,
    description: `전기기능장 필기 ${it.name}에서 자주 나오는 ${it.topics.slice(0, 5).map((t) => t.name).join(", ")} 등 ${it.topics.length}개 주제의 공식, 예제, 틀리기 쉬운 곳.`,
    type: "article",
  })
}

export default async function ConceptSubjectPage({ params }: Props) {
  const { subject } = await params
  const at = CONCEPTS.findIndex((x) => x.slug === subject)
  if (at < 0) notFound()
  const s = CONCEPTS[at], next = CONCEPTS[at + 1]
  const videos = await loadConceptVideos(s)
  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <Link href="/concepts" className="text-[14px] text-rust underline">필수개념 전체</Link>
      <h1 className="mt-2 text-[26px] sm:text-[30px] font-bold">{s.name} 필수개념</h1>
      <p className="mt-2 text-[16px] leading-relaxed">60문제 중 {s.count}문제가 나옵니다. {s.intro}</p>
      <p className="mt-1 text-[14px] leading-relaxed text-muted">&ldquo;빈출&rdquo;은 40~78회(2006~2025년) 필기에서 같은 것을 물은 횟수입니다. 유형을 누르면 그 기출을 풀 수 있습니다. &ldquo;한 번 나온 내용&rdquo;은 괄호에 적은 회차에만 나온 것이니 시간이 남을 때 보세요.</p>
      <nav aria-label="주제" className="mt-4 flex flex-wrap gap-2">
        {s.topics.map((t, i) => <a key={t.name} href={`#${anchorOf(i)}`} className="border border-line bg-paper rounded px-3 py-1.5 text-[14px] hover:border-wood">{t.name}</a>)}
      </nav>
      <div className="mt-6 space-y-5">
        {s.topics.map((t, i) => (
          <article key={t.name} id={anchorOf(i)} className="scroll-mt-20 bg-paper border border-line rounded p-5 text-[16px] leading-[1.75] break-words">
            <h2 className="flex items-center gap-2 text-[20px] font-bold leading-snug">{t.name}<LevelTag level={t.level} /></h2>
            <OftenTypes types={typesAt(`/concepts/${s.slug}#${anchorOf(i)}`)} />
            {t.blocks[0].k === "text" && <Piece b={t.blocks[0]} />}
            <ConceptFigure name={t.name} />
            {t.blocks.slice(t.blocks[0].k === "text" ? 1 : 0).map((b, n) => <Piece key={n} b={b} id={b === rareOf(t) ? `${anchorOf(i)}r` : undefined} />)}
            <div id={`${anchorOf(i)}v`} className="scroll-mt-20"><ConceptVideos name={t.name} items={videos[i]} /></div>
            <Link href={`/quiz?topics=${t.tags.join(",")}`} className="mt-4 inline-block px-4 py-2 rounded border border-wood font-semibold text-[15px] hover:bg-board">이 주제 문제 풀기</Link>
          </article>
        ))}
      </div>
      {s.slug === "install" && <p className="mt-5 text-[14px] text-muted">규정의 숫자는 개정될 수 있습니다. 시험 전에 현행 한국전기설비규정(KEC)을 확인하세요. 영상은 예전 규정으로 설명한 것이 있을 수 있으니, 숫자가 다르면 글을 따르세요.</p>}
      <div className="mt-8 flex flex-wrap gap-3">
        {next && <Link href={`/concepts/${next.slug}`} className="px-4 py-2.5 rounded bg-wood text-onwood font-semibold hover:brightness-125">다음 과목: {next.name}</Link>}
        <Link href="/ai-mock" className="px-4 py-2.5 rounded border border-wood font-semibold hover:bg-board">AI 모의고사 풀기</Link>
      </div>
    </main>
  )
}

/** 드문 내용이 시작하는 소제목. 한 번 나온 기출의 링크(#t1r)가 여기로 온다(lib/cbt-types.ts 의 ONCE). */
const rareOf = (t: Concept) => t.blocks.find((b) => b.k === "head" && b.level)

/** 많이 나온 유형 셋과 횟수. 나머지는 접어 둔다. 회원이 볼 문제가 없는 유형(2019년 이후에만 나온 것)은 이름만. */
function OftenTypes({ types }: { types: CbtType[] }) {
  if (types.length === 0) return null
  const list = (some: CbtType[]) => (
    <ul>
      {some.map((t) => (
        <li key={t.name} className="flex items-baseline gap-2 py-1">
          <OftenBadge n={t.rounds.length} small />
          {t.ids.length > 0 ? <Link href={`/cbt/popular?type=${t.ids[0]}`} prefetch={false} className="text-rust underline underline-offset-2">{t.name}</Link> : <span>{t.name}</span>}
        </li>
      ))}
    </ul>
  )
  return (
    <section aria-label="많이 나온 유형" className="mt-3 rounded border border-amp bg-amp/15 px-3 py-1.5 text-[15px] leading-normal">
      {list(types.slice(0, 3))}
      {types.length > 3 && <details><summary className="cursor-pointer py-1 text-[14px] font-semibold">유형 {types.length - 3}개 더 보기</summary>{list(types.slice(3))}</details>}
    </section>
  )
}

function Piece({ b, id }: { b: Block; id?: string }) {
  if (b.k === "formula") return (
    <dl className="mt-3 rounded bg-blue-50 px-4 py-1">
      {b.v.map(([f, note]) => (
        <div key={f} className="py-2 border-b border-line last:border-0">
          <dt className="text-[17px] font-semibold"><Bars text={f} /></dt>
          {note && <dd className="text-[14px] text-muted"><Bars text={note} /></dd>}
        </div>
      ))}
    </dl>
  )
  if (b.k === "list") return <ul className="mt-3 list-disc pl-5 space-y-1">{b.v.map((x) => <li key={x}><Bars text={x} /></li>)}</ul>
  if (b.k === "head") return <><h3 id={id} className="mt-6 flex scroll-mt-24 items-center gap-2 text-[17px] font-bold leading-snug">{b.v}{b.level && <LevelTag level={b.level} />}</h3><ConceptFigure name={b.v} /></>
  return (
    <p className="mt-3">
      {b.k !== "text" && <b className="text-rust">{b.k === "example" ? "예" : "틀리기 쉬운 곳"}{" "}</b>}
      <Bars text={b.v} />
    </p>
  )
}
