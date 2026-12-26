import Link from "next/link"
import { notFound } from "next/navigation"
import { pageMeta } from "@/lib/seo"
import { TOPICS } from "@/lib/plc-basics"
import { ALL_ROUNDS, DAYS, OLD, chapterOf, dayName, typesOf, yearOf } from "@/lib/plc-exam"
import { MediaGrid } from "@/app/cbt/RelatedMedia"
import { GO } from "../../Blocks"
import Problem, { Guide } from "../../Problem"
import Rights from "../../Rights"
import Tabs from "../../Tabs"
import { loadPlcQuestions, loadPlcVideos } from "../../load"

// 한 회차의 PLC 기출: 일차마다 1과제·2과제 문제(DB plc_questions)와 풀이 영상. #d1 = 1일차, #d1-2 = 1일차 2과제, #v1 = 1일차 영상, #d0 = 3일 치를 한 영상에 담은 것.
// 정해 둔 63~80회는 미리 만들고, 관리자가 새 회차 영상을 넣으면 그 주소는 처음 열 때 만들어진다(영상도 문제도 없는 회차는 404).
export const revalidate = 300
export const generateStaticParams = () => ALL_ROUNDS.map((r) => ({ round: String(r) }))
type Props = { params: Promise<{ round: string }> }

const roundOf = async (params: Props["params"]) => { const s = (await params).round; return /^[1-9]\d{1,2}$/.test(s) ? Number(s) : null }
const BTN = "px-4 py-2.5 rounded border border-wood font-semibold hover:bg-board"
const A = "text-rust font-semibold underline underline-offset-2"
const JUMP = "flex min-h-11 flex-1 items-center justify-center border-l border-line hover:bg-board"

export async function generateMetadata({ params }: Props) {
  const r = await roundOf(params)
  if (!r) return {}
  const types = [...new Set(DAYS.flatMap((d) => typesOf(r, d)).map((x) => x.type))], asked = ALL_ROUNDS.includes(r) // 새 회차는 영상부터 생기고 문제는 나중에 올린다
  return pageMeta({
    path: `/plc/exam/${r}`,
    title: `${r}회 전기기능장 실기 PLC ${asked ? "기출문제와 " : ""}풀이 영상 | EleMaster`,
    description: asked
      ? `${yearOf(r)} ${r}회 전기기능장 실기 PLC 문제를 1일차, 2일차, 3일차로 나눠 동작 조건과 ${OLD[r] ?? "타임차트"}로 정리했습니다. 풀이 영상도 있습니다.${types.length ? ` 2과제 유형: ${types.join(", ")}.` : ""}`
      : `${yearOf(r)} ${r}회 전기기능장 실기 PLC 풀이 영상을 1일차, 2일차, 3일차로 나눠 모았습니다.`,
    type: "article",
  })
}

export default async function PlcRoundPage({ params }: Props) {
  const r = await roundOf(params)
  if (!r) notFound()
  const [by, all] = await Promise.all([loadPlcVideos([r - 1, r, r + 1].flatMap((x) => DAYS.map((d) => chapterOf(x, d)))), loadPlcQuestions(r)])
  const has = (x: number) => ALL_ROUNDS.includes(x) || DAYS.some((d) => by.has(chapterOf(x, d)))
  if (!has(r) && all.length === 0) notFound()
  const days = DAYS.map((d) => ({ d, videos: by.get(chapterOf(r, d)) ?? [], qs: all.filter((q) => q.day === d) })).filter((x) => x.videos.length > 0 || x.qs.length > 0)
  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <Tabs at={2} />
      <p className="mt-6 text-[14px] text-muted"><Link href="/plc/exam" className="text-rust underline">PLC 기출 전체</Link></p>
      <h1 className="mt-1 text-[26px] sm:text-[30px] font-bold">{r}회 PLC 기출{all.length > 0 && "문제"}</h1>
      <p className="mt-2 text-[16px] leading-relaxed">
        {yearOf(r)} 시험입니다. {OLD[r]
          ? <>과제가 둘로 나뉘기 전이라 <Link href="/plc/frame" className={A}>지금 문제의 틀</Link>과 다릅니다. {OLD[r]}{r === 63 ? "를" : "(흐름도)를"} 보고 짜는 문제였습니다.</>
          : <>1과제는 타임차트대로, 2과제는 대개 버튼을 누른 횟수로 램프를 켭니다. 두 과제의 <Link href="/plc/frame" className={A}>뼈대</Link>는 어느 날이나 비슷합니다.</>} {all.length > 0 ? "영상을 보기 전에 문제만 보고 먼저 짜 보세요." : "이 회차의 문제는 아직 올리지 않았습니다. 먼저 풀이 영상으로 보세요."}
      </p>
      <nav aria-label="일차와 과제" className="mt-4 max-w-md overflow-hidden rounded border border-line bg-paper text-[15px] font-semibold">
        {days.map(({ d, videos, qs }) => (
          <div key={d} className="flex border-b border-line last:border-0">
            <a href={`#d${d}`} className="flex min-h-11 w-20 shrink-0 items-center justify-center bg-wood text-onwood hover:brightness-125">{dayName(d)}</a>
            {qs.map((q) => <a key={q.task} href={`#d${d}-${q.task}`} className={JUMP}>{q.task ? `${q.task}과제` : "문제"}</a>)}
            {videos.length > 0 && <a href={`#v${d}`} className={JUMP}>영상 {videos.length}</a>}
          </div>
        ))}
      </nav>
      {all.length > 0 && <Guide round={r} chart={all.some((q) => q.chart)} flow={all.some((q) => q.flow)} />}
      {days.map(({ d, videos, qs }) => {
        const slugs = new Set(([1, 2] as const).flatMap((no) => typesOf(r, d, no)).flatMap((x) => x.slugs)), learn = TOPICS.filter((t) => slugs.has(t.slug))
        return (
          <section key={d} aria-labelledby={`d${d}`} className="mt-8">
            <h2 id={`d${d}`} className="scroll-mt-20 border-b-2 border-wood pb-2 text-[22px] font-bold">{dayName(d)}{d === 0 && <span className="ml-2 text-[15px] font-normal text-muted">3일 치를 한 영상에 담은 것</span>}</h2>
            {learn.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[15px]"><span className="text-muted">먼저 볼 기본개념</span>
                {learn.map((t) => <Link key={t.slug} href={`/plc/${t.slug}`} className={GO}>{t.name}</Link>)}
              </div>
            )}
            {qs.map((q) => <Problem key={q.task} q={q} types={q.task ? typesOf(r, d, q.task as 1 | 2).map((x) => x.type) : []} />)}
            {videos.length > 0 && <>
              <h3 id={`v${d}`} className="mt-6 mb-3 scroll-mt-20 text-[18px] font-bold">풀이 영상 <span className="font-normal text-muted tabular">{videos.length}</span></h3>
              <MediaGrid items={videos} cardClass="bg-paper border border-line rounded" />
            </>}
          </section>
        )
      })}
      <Rights />
      <div className="mt-8 flex flex-wrap gap-3">
        {has(r - 1) && <Link href={`/plc/exam/${r - 1}`} className="px-4 py-2.5 rounded bg-wood text-onwood font-semibold hover:brightness-125">{r - 1}회 문제</Link>}
        {has(r + 1) && <Link href={`/plc/exam/${r + 1}`} className={BTN}>{r + 1}회 문제</Link>}
        <Link href="/plc/exam" className={BTN}>PLC 기출 전체</Link>
      </div>
    </main>
  )
}
