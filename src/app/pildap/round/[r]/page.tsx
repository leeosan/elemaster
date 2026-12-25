import Link from "next/link"
import { notFound } from "next/navigation"
import { pageMeta } from "@/lib/seo"
import { FIRST, LAST, LOST, ROUNDS, SITE, timesOf, topicsOf } from "@/lib/pildap"
import Problem from "../../Problem"
import Sorted from "../../Sorted"
import { loadItems } from "../../load"

// 회차별 필답 문제(2026-12-25 사용자: "텍스트 문제도 연동"). 문제 10개의 글과 그림이 처음부터 화면에 있고, 답과 풀이는 눌러서 연다.
// 글은 DB pildap_questions 에서 5분마다 새로 읽는다. 풀이 끝에는 외울 것(주제)을 이어 준다.
// 번호 칸과 문제 위에 빈출 횟수를 적고, 빈출순으로도 놓을 수 있다(2026-12-25 사용자: "중요한 빈출빈도가 빠졌다").
export const revalidate = 300
export const dynamicParams = false
export const generateStaticParams = () => ROUNDS.map((r) => ({ r: String(r) }))
type Props = { params: Promise<{ r: string }> }

const NOS = Array.from({ length: 10 }, (_, i) => i + 1)
/** 많이 나온 문제일수록 진한 번호 칸 */
const SHADE = (n: number) => (n >= 5 ? "border-amp bg-amp" : n >= 3 ? "border-amp bg-amp/50" : n === 2 ? "border-amp bg-amp/15" : "border-line bg-paper")
const A = "font-semibold text-rust underline underline-offset-2"

export async function generateMetadata({ params }: Props) {
  const r = Number((await params).r)
  if (!ROUNDS.includes(r)) return {}
  const names = [...new Set(NOS.flatMap((n) => topicsOf(`${r}-${n}`).slice(0, 1).map((t) => t.name)))].slice(0, 5)
  return pageMeta({
    path: `/pildap/round/${r}`,
    title: `${r}회 전기기능장 필답 기출문제와 풀이 | EleMaster`,
    description: `전기기능장 실기 필답형 ${r}회 기출복원 문제를 그림과 함께 풀어 봅니다. ${names.join(", ")} 등 답과 풀이, 영상을 한 화면에서 봅니다.`,
    type: "article",
  })
}

export default async function PildapRoundPage({ params }: Props) {
  const r = Number((await params).r)
  if (!ROUNDS.includes(r)) notFound()
  const item = await loadItems(r)
  const [prev, next] = [r - 1, r + 1].map((x) => (ROUNDS.includes(x) ? x : null))
  const times = NOS.map((n) => (LOST.includes(`${r}-${n}`) ? 0 : timesOf({ r, n })))
  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <Link href="/pildap" className="text-[14px] text-rust underline">필답 전체</Link>
      <h1 className="mt-2 text-[26px] sm:text-[30px] font-bold">{r}회 필답 문제</h1>
      <p className="mt-2 text-[16px] leading-relaxed">먼저 종이에 풀어 보고 답과 풀이를 여세요.</p>
      <nav aria-label="문제 번호" className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-10">
        {NOS.map((n, i) => <a key={n} href={`#q${n}`} className={`flex min-h-13 flex-col items-center justify-center rounded border leading-tight tabular hover:border-wood ${SHADE(times[i])}`}><b className="text-[15px]">{n}번</b>{times[i] > 0 && <span className="text-[13px]">{times[i]}회</span>}</a>)}
      </nav>
      <p className="mt-2 text-[14px] leading-relaxed text-muted">번호 아래는 같은 유형이 {FIRST}~{LAST}회에 나온 횟수입니다. 진할수록 많이 나왔습니다.</p>
      <Sorted often={NOS.map((_, i) => i).sort((a, b) => times[b] - times[a] || a - b)} cards={
        NOS.map((n) => {
          const key = `${r}-${n}`
          return (
            <article key={n} id={`q${n}`} className="scroll-mt-20 rounded border border-line bg-paper p-4 text-[16px] leading-[1.75] break-words sm:p-5">
              <h2 className="mb-2 text-[20px] font-bold leading-snug">{n}번</h2>
              {LOST.includes(key) && <p>규정이 바뀌어 지금은 정해진 답이 없는 문제입니다.</p>}
              <Problem item={item({ r, n })}>
                <p className="mt-4 text-[15px]">외울 것: {topicsOf(key).map((t, i) => <span key={t.href}>{i > 0 && ", "}<Link href={t.href} className={A}>{t.name}</Link></span>)}</p>
              </Problem>
            </article>
          )
        })} />
      <p className="mt-5 text-[14px] leading-relaxed text-muted">
        시험을 본 분들이 되살린 문제를 바탕으로 글과 그림을 새로 썼습니다. 실제 시험지와 표현이 다를 수 있습니다. 원문은 램프를켜라 님이 만든 <a href={`${SITE}?sel_th=${r}`} target="_blank" rel="noopener noreferrer" className={A}>electriciankorea.com</a> 에 있습니다.
        규정의 숫자는 한국전기설비규정(KEC) 2026년 1월 개정판과 맞춰 보았습니다.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        {prev && <Link href={`/pildap/round/${prev}`} className="px-4 py-2.5 rounded bg-wood text-onwood font-semibold hover:brightness-125">{prev}회 문제</Link>}
        {next && <Link href={`/pildap/round/${next}`} className="px-4 py-2.5 rounded border border-wood font-semibold hover:bg-board">{next}회 문제</Link>}
        <Link href="/pildap/often" className="px-4 py-2.5 rounded border border-wood font-semibold hover:bg-board">빈출순 문제</Link>
        <Link href="/pildap" className="px-4 py-2.5 rounded border border-wood font-semibold hover:bg-board">필답 전체</Link>
      </div>
    </main>
  )
}
