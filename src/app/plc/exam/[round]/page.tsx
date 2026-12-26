import Link from "next/link"
import { notFound } from "next/navigation"
import { pageMeta } from "@/lib/seo"
import { TOPICS } from "@/lib/plc-basics"
import { DAYS, ROUNDS, chapterOf, dayName, typesOf, yearOf } from "@/lib/plc-exam"
import { MediaGrid } from "@/app/cbt/RelatedMedia"
import { GO } from "../../Blocks"
import Rights from "../../Rights"
import Tabs from "../../Tabs"
import { loadPlcVideos } from "../../load"

// 한 회차의 PLC 풀이 영상: 일차마다 유형, 먼저 볼 기본개념, 영상. #d1 = 1일차, #d0 = 사흘 치를 한 영상에 담은 것.
// 정해 둔 71~80회는 미리 만들고, 관리자가 새 회차 영상을 넣으면 그 주소는 처음 열 때 만들어진다(영상이 없는 회차는 404).
export const revalidate = 300
export const generateStaticParams = () => ROUNDS.map((r) => ({ round: String(r) }))
type Props = { params: Promise<{ round: string }> }

const roundOf = async (params: Props["params"]) => { const s = (await params).round; return /^[1-9]\d{1,2}$/.test(s) ? Number(s) : null }
const BTN = "px-4 py-2.5 rounded border border-wood font-semibold hover:bg-board"

export async function generateMetadata({ params }: Props) {
  const r = await roundOf(params)
  if (!r) return {}
  const types = [...new Set(DAYS.flatMap((d) => typesOf(r, d)).map((x) => x.type))]
  return pageMeta({
    path: `/plc/exam/${r}`,
    title: `${r}회 전기기능장 실기 PLC 기출 풀이 영상 | EleMaster`,
    description: `${yearOf(r)} ${r}회 전기기능장 실기 PLC 문제의 풀이 영상을 일차별로 모았습니다.${types.length ? ` 2과제 유형: ${types.join(", ")}.` : ""}`,
    type: "article",
  })
}

export default async function PlcRoundPage({ params }: Props) {
  const r = await roundOf(params)
  if (!r) notFound()
  const by = await loadPlcVideos([r - 1, r, r + 1].flatMap((x) => DAYS.map((d) => chapterOf(x, d))))
  const has = (x: number) => ROUNDS.includes(x) || DAYS.some((d) => by.has(chapterOf(x, d)))
  if (!has(r)) notFound()
  const days = DAYS.map((d) => ({ d, videos: by.get(chapterOf(r, d)) ?? [], types: typesOf(r, d) })).filter((x) => x.videos.length > 0)
  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <Tabs at={2} />
      <p className="mt-6 text-[14px] text-muted"><Link href="/plc/exam" className="text-rust underline">PLC 기출 전체</Link></p>
      <h1 className="mt-1 text-[26px] sm:text-[30px] font-bold">{r}회 PLC 풀이 영상</h1>
      <p className="mt-2 text-[16px] leading-relaxed">{yearOf(r)} 시험입니다. 1과제는 어느 날이나 <Link href="/plc/frame" className="text-rust font-semibold underline underline-offset-2">틀이 비슷합니다</Link>. 버튼으로 모드를 골라 타임차트대로 켭니다. 날마다 달라지는 2과제의 유형을 아래에 적었습니다. 영상을 보기 전에 타임차트만 보고 먼저 짜 보세요.</p>
      <nav aria-label="일차" className="mt-4 flex flex-wrap gap-2">
        {days.map(({ d }) => <a key={d} href={`#d${d}`} className="flex min-h-11 items-center rounded border border-line bg-paper px-4 text-[15px] font-semibold hover:border-wood">{dayName(d)}</a>)}
      </nav>
      {days.map(({ d, videos, types }) => {
        const slugs = new Set(types.flatMap((x) => x.slugs)), learn = TOPICS.filter((t) => slugs.has(t.slug))
        return (
          <section key={d} aria-labelledby={`d${d}`} className="mt-8">
            <h2 id={`d${d}`} className="scroll-mt-20 border-b-2 border-wood pb-2 text-[22px] font-bold">{dayName(d)}{d === 0 && <span className="ml-2 text-[15px] font-normal text-muted">사흘 치를 한 영상에 담은 것</span>}</h2>
            {types.length > 0 && <p className="mt-3 text-[16px] leading-relaxed"><b className="text-rust">2과제 유형</b> {types.map((x) => x.type).join(", ")}</p>}
            {learn.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-2 text-[15px]"><span className="text-muted">먼저 볼 기본개념</span>
                {learn.map((t) => <Link key={t.slug} href={`/plc/${t.slug}`} className={GO}>{t.name}</Link>)}
              </div>
            )}
            <div className="mt-4"><MediaGrid items={videos} cardClass="bg-paper border border-line rounded" /></div>
          </section>
        )
      })}
      <p className="mt-8 max-w-2xl text-[14px] leading-relaxed text-muted">응시한 분들이 되살린 문제라 실제 시험과 숫자나 조건이 다를 수 있습니다. 채널마다 짜는 방법도 다릅니다.</p>
      <Rights />
      <div className="mt-8 flex flex-wrap gap-3">
        {has(r - 1) && <Link href={`/plc/exam/${r - 1}`} className="px-4 py-2.5 rounded bg-wood text-onwood font-semibold hover:brightness-125">{r - 1}회 영상</Link>}
        {has(r + 1) && <Link href={`/plc/exam/${r + 1}`} className={BTN}>{r + 1}회 영상</Link>}
        <Link href="/plc/exam" className={BTN}>PLC 기출 전체</Link>
      </div>
    </main>
  )
}
