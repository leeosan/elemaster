import Link from "next/link"
import { pageMeta } from "@/lib/seo"
import { ALL_ROUNDS, COUNTED, DAYS, EXAM_DAYS, FIRST, LAST, OFTEN, OLD, OLD_ROUNDS, ONOFFS, ROUNDS, chapterOf, dayHref, dayName, parseChapter, typesOf, yearOf } from "@/lib/plc-exam"
import { TOPICS } from "@/lib/plc-basics"
import { GO } from "../Blocks"
import { SeenBadge } from "../Seen"
import Tabs from "../Tabs"
import Rights from "../Rights"
import { countPlcQuestions, loadPlcVideos } from "../load"

// PLC 셋째 칸 "PLC 기출": 문제의 틀(1과제·2과제) → 2과제에서 많이 나온 유형 → 회차별 문제와 풀이 영상(회차 화면으로) → 틀이 달랐던 63~65회. 큐넷이 공개하지 않아, 되살린 문제를 우리 글과 차트로 다시 만들었다(DB plc_questions).
// 회차는 정해 둔 63~80회에, 관리자가 "81회 1일차" 처럼 넣은 새 회차를 더한 것.
export const revalidate = 300

export const metadata = pageMeta({
  path: "/plc/exam",
  title: "전기기능장 실기 PLC 기출: 회차별 문제와 풀이 영상, 빈출 유형 | EleMaster",
  description: `전기기능장 실기 PLC 기출문제를 ${Math.min(...ALL_ROUNDS)}회부터 ${LAST}회까지 1일차, 2일차, 3일차의 1과제와 2과제로 나눠 타임차트와 함께 모았습니다. 많이 나온 유형과 풀이 영상도 있습니다.`,
})

/** 문제 하나에 든 두 과제: 하는 일, 이어지는 기본개념 */
const TASKS: { name: string; sw: string; what: string; seen: string; go: string[] }[] = [
  { name: "1과제", sw: "SS_A를 켜면", what: "타임차트대로 램프를 켭니다. 버튼마다 켜지는 차례가 다른 모드가 있고, 한 모드가 도는 동안 다른 버튼은 대개 먹지 않습니다.", seen: `${EXAM_DAYS}일 모두 타임차트였습니다. 70회부터는 날마다 모드를 골랐고, ${FIRST}~69회에는 차례로 켰다가 다른 버튼으로 차례로 끄는 문제가 ${ONOFFS}일 나왔습니다.`, go: ["chart", "step", "order", "bits"] },
  { name: "2과제", sw: "SS_B를 켜면", what: "버튼을 누른 횟수를 세어 그 숫자로 램프를 켭니다. 어느 램프를, 몇 초, 몇 번 켤지가 숫자에 따라 달라집니다.", seen: `${EXAM_DAYS}일 가운데 ${COUNTED}일이 이 틀이었습니다. 나머지 ${EXAM_DAYS - COUNTED}일은 누른 시간을 쟀습니다.`, go: ["counter", "timer", "math", "blink", "round"] },
]

const A = "text-rust font-semibold underline underline-offset-2"
const H2 = "scroll-mt-20 border-b-2 border-wood pb-2 text-[22px] font-bold"

export default async function PlcExamPage() {
  const [by, asked] = await Promise.all([loadPlcVideos(), countPlcQuestions()])
  const rounds = [...new Set([...ALL_ROUNDS, ...[...by.keys()].flatMap((c) => parseChapter(c)?.r ?? [])])].sort((a, b) => b - a)
  const count = (r: number, d: (typeof DAYS)[number]) => by.get(chapterOf(r, d))?.length ?? 0
  const total = rounds.reduce((n, r) => n + DAYS.reduce<number>((m, d) => m + count(r, d), 0), 0), problems = [...asked.values()].reduce((n, x) => n + x, 0)
  const cards = (of: number[], cols: string) => (
    <div className={`mt-4 grid gap-4 ${cols}`}>
      {of.map((r) => (
        <section key={r} aria-label={`${r}회`} className="overflow-hidden rounded border border-line bg-paper">
          <h3><Link href={`/plc/exam/${r}`} className="flex items-baseline justify-between gap-3 bg-wood px-4 py-3 text-onwood hover:brightness-125"><span className="text-[18px] font-bold tabular">{r}회</span><span className="text-[14px] tabular">{yearOf(r)}</span></Link></h3>
          <ul>
            {DAYS.filter((d) => count(r, d) > 0 || asked.has(`${r}-${d}`)).map((d) => (
              <li key={d} className="border-b border-line last:border-0">
                <Link href={dayHref(r, d)} prefetch={false} className="grid min-h-11 grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2 text-[15px] leading-snug hover:bg-board">
                  <b className="tabular">{dayName(d)}</b>{d ? <span>{OLD[r] ?? typesOf(r, d).map((x) => x.type).join(", ")}</span> : <span className="text-muted">3일 치를 한 영상에</span>}<span className="text-[14px] text-muted tabular">영상 {count(r, d)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <p className="text-[13px] font-semibold tracking-wide text-muted">전기기능장 실기 PLC</p>
      <h1 className="mt-1 mb-4 text-[26px] sm:text-[28px] font-bold">PLC 기출</h1>
      <Tabs at={2} page />
      <p className="mt-5 text-[16px] leading-relaxed max-w-2xl">
        {Math.min(...rounds)}회부터 {rounds[0]}회까지 문제 {problems}개와 유튜브 풀이 영상 {total}개를 회차와 일차로 모았습니다. 시험은 3일 동안 치르고 날마다 문제가 다릅니다. 하루에 1과제와 2과제를 함께 풉니다.
      </p>
      <p className="mt-2 text-[15px] leading-relaxed text-muted max-w-2xl">
        실기의 PLC 문제는 큐넷이 공개하지 않습니다. 응시한 분들이 되살린 문제를 여러 풀이 영상에서 견주어 글과 타임차트로 다시 만들었습니다. 실제 시험과 다를 수 있습니다.
      </p>

      <section className="mt-8" aria-labelledby="frame">
        <h2 id="frame" className={H2}>문제 하나에 과제가 둘입니다</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {TASKS.map((x) => (
            <section key={x.name} aria-label={x.name} className="rounded border border-line bg-paper p-4 text-[16px] leading-[1.7]">
              <h3 className="text-[18px] font-bold">{x.name} <span className="ml-1 text-[15px] font-normal text-muted">{x.sw}</span></h3>
              <p className="mt-2">{x.what}</p>
              <p className="mt-2 text-[15px] text-muted">{x.seen}</p>
              <div className="mt-3 flex flex-wrap gap-2">{TOPICS.filter((t) => x.go.includes(t.slug)).map((t) => <Link key={t.slug} href={`/plc/${t.slug}`} className={GO}>{t.name}</Link>)}</div>
            </section>
          ))}
        </div>
        <Link href="/plc/frame" className={`mt-4 ${GO}`}>두 과제의 뼈대를 래더로 보기</Link>
      </section>

      <section className="mt-10" aria-labelledby="often">
        <h2 id="often" className={H2}>2과제에서 많이 나온 유형</h2>
        <p className="mt-4 text-[15px] leading-relaxed max-w-2xl">
          {FIRST}~{LAST}회 시험 {EXAM_DAYS}일을 셌습니다. 칸의 숫자는 나온 회차이고 점 하나가 하루입니다. 누르면 그 유형의 기본개념으로 갑니다.
        </p>
        <ul className="mt-4 overflow-hidden rounded border border-line bg-paper">
          {OFTEN.map(({ t, n, last, per, types }) => (
            <li key={t.slug} className="border-b border-line last:border-0">
              <Link href={`/plc/${t.slug}`} className="block px-4 py-3 hover:bg-board/50 md:grid md:grid-cols-[minmax(0,1fr)_24rem] md:items-center md:gap-6">
                <span className="flex items-start justify-between gap-3">
                  <span><span className="text-[17px] font-semibold leading-snug">{t.name}</span><span className="mt-0.5 block text-[14px] leading-snug text-muted">{types.slice(0, 5).map((x) => (x.n > 1 ? `${x.type} ${x.n}` : x.type)).join(", ")}{types.length > 5 && ` 외 ${types.length - 5}가지`}{LAST - last >= 5 && <>. <b className="font-semibold text-ink whitespace-nowrap">{last}회가 마지막</b></>}</span></span>
                  <SeenBadge n={n} />
                </span>
                <span className="sr-only">{ROUNDS.filter(per).map((r) => `${r}회 ${per(r)}일`).join(", ")}</span>
                <span aria-hidden className="mt-2 grid grid-cols-[repeat(15,minmax(0,1fr))] gap-0.5 md:mt-0">
                  {[...ROUNDS].reverse().map((r) => (
                    <span key={r} className={`h-9 whitespace-nowrap rounded-[2px] text-center text-[12px] font-bold leading-6 tracking-tight tabular min-[360px]:text-[13px] min-[360px]:tracking-normal ${per(r) ? "bg-rust text-onwood" : "bg-board"}`}>
                      {per(r) > 0 && <>{r}<span className="flex justify-center gap-[1.5px] min-[360px]:gap-0.5">{Array.from({ length: per(r) }, (_, i) => <i key={i} className="h-1 w-1 shrink-0 rounded-full bg-onwood" />)}</span></>}
                    </span>
                  ))}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[14px] leading-relaxed text-muted max-w-2xl">
          풀이 영상에 나온 복원 문제로 셌습니다. 큐넷이 공개한 것이 아니라 실제 시험과 다를 수 있습니다. 거의 날마다 나온 펄스 접점과 카운터는 뺐습니다.
        </p>
      </section>

      <section className="mt-10" aria-labelledby="rounds">
        <h2 id="rounds" className={H2}>회차별 문제와 풀이 영상</h2>
        <nav aria-label="회차 고르기" className="mt-4 grid grid-cols-6 gap-2 md:grid-cols-9 lg:grid-cols-[repeat(18,minmax(0,1fr))]">
          {rounds.map((r) => <Link key={r} href={`/plc/exam/${r}`} prefetch={false} title={yearOf(r)} className="flex min-h-11 items-center justify-center rounded border border-line bg-paper text-[15px] font-semibold tabular hover:border-wood hover:text-rust">{r}회</Link>)}
        </nav>
        <p className="mt-4 text-[15px] leading-relaxed max-w-2xl">회차를 누르면 1일차, 2일차, 3일차의 1과제와 2과제 문제가 나옵니다. 일차 옆에 적은 것은 2과제의 유형입니다.</p>
        {cards(rounds.filter((r) => !OLD[r]), "md:grid-cols-2")}
      </section>

      <section className="mt-10" aria-labelledby="old">
        <h2 id="old" className={H2}>틀이 다른 옛 문제</h2>
        <p className="mt-4 text-[15px] leading-relaxed max-w-2xl">
          {Math.min(...OLD_ROUNDS)}~{Math.max(...OLD_ROUNDS)}회는 과제가 둘로 나뉘기 전의 문제입니다. 63회는 타임차트 하나, 64회와 65회는 플로차트(흐름도)를 보고 짰습니다. 위의 회차를 먼저 풀고 나서 보세요.
        </p>
        {cards(OLD_ROUNDS, "md:grid-cols-3")}
      </section>

      <p className="mt-8 text-[15px] leading-relaxed">
        시험 구성과 준비물은 <Link href="/silgi-guide" className={A}>실기 안내</Link>에, 결선 연습은 <Link href="/simulator" className={A}>실기 시뮬레이터</Link>에 있습니다.
      </p>
      <Rights />
    </main>
  )
}
