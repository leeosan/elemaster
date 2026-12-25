import Link from "next/link"
import { pageMeta } from "@/lib/seo"
import { FIRST, LAST, OFTEN, PARTS, REPEATED, TOTAL, qOf, timesOf } from "@/lib/pildap"
import { OftenBadge } from "../Often"
import Picker from "../Picker"
import { loadItems } from "../load"

// 빈출순 문제(2026-12-25 사용자: "중요한 빈출빈도가 빠졌다"). 유형마다 나온 횟수와 회차 단추, 단추를 누르면 그 자리에서 문제가 열린다.
// 카드의 자리 이름 f1, f2 … = 많이 나온 차례(첫 화면의 빈출 목록이 이리로 온다). 묶음은 lib/pildap.ts 의 OFTEN, 문제 글과 영상은 DB 에서 5분마다 새로 읽는다.
export const revalidate = 300

export const metadata = pageMeta({
  path: "/pildap/often",
  title: "전기기능장 필답 빈출 문제: 많이 나온 차례 | EleMaster",
  description: `전기기능장 실기 필답형 ${FIRST}~${LAST}회 문제를 유형별로 묶어 많이 나온 차례로 풀어 봅니다. ${OFTEN.slice(0, 3).map((x) => `${x.what} ${x.qs.length}회`).join(", ")}.`,
  type: "article",
})

const BANDS = [{ id: "b5", name: "5회 이상", min: 5, max: 99 }, { id: "b3", name: "3~4회", min: 3, max: 4 }, { id: "b2", name: "2회", min: 2, max: 2 }]
  .map((b) => ({ ...b, rows: OFTEN.filter((x) => x.qs.length >= b.min && x.qs.length <= b.max) }))
const TOPIC = new Map(PARTS.flatMap((p) => p.topics.map((t) => [`${p.slug}#${t.id}`, t.name])))
/** 한 번 나온 문제: 묻는 꼴의 이름과 문제 */
const ONCE = PARTS.flatMap((p) => p.topics.flatMap((t) => t.asks)).map(([what, qs]) => ({ what, q: qOf(qs.split(" ")[0]) })).filter((x) => timesOf(x.q) === 1)

const A = "font-semibold text-rust underline underline-offset-2"
const CHIP = "flex min-h-11 items-center rounded border border-line bg-paper px-3 text-[15px] hover:border-wood"
const H2 = "scroll-mt-20 border-b-2 border-wood pb-2 text-[20px] font-bold"

export default async function PildapOftenPage() {
  const item = await loadItems()
  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <Link href="/pildap" className="text-[14px] text-rust underline">필답 전체</Link>
      <h1 className="mt-2 text-[26px] sm:text-[30px] font-bold">빈출순 문제</h1>
      <p className="mt-2 text-[16px] leading-relaxed">
        {FIRST}~{LAST}회 {TOTAL}문제를 같은 유형끼리 묶어 많이 나온 차례로 놓았습니다. 두 번 이상 나온 유형이 {OFTEN.length}개, 문제로는 {REPEATED}개입니다. 회차를 누르면 문제와 풀이가 열립니다.
      </p>
      <nav aria-label="횟수로 바로가기" className="mt-4 flex flex-wrap gap-2">
        {BANDS.map((b) => <a key={b.id} href={`#${b.id}`} className={CHIP}>{b.name}</a>)}
        <a href="#b1" className={CHIP}>한 번</a>
      </nav>
      {BANDS.map((b) => (
        <section key={b.id} className="mt-8" aria-labelledby={b.id}>
          <h2 id={b.id} className={H2}>{b.name} 나온 유형 <span className="text-[15px] font-normal text-muted tabular">{b.rows.length}개</span></h2>
          <div className="mt-4 space-y-4">
            {b.rows.map((x) => (
              <article key={x.what} id={`f${OFTEN.indexOf(x) + 1}`} className="scroll-mt-20 rounded border border-line bg-paper p-5 text-[16px] leading-[1.75] break-words">
                <h3 className="flex items-start justify-between gap-3 text-[18px] font-bold leading-snug">{x.what}<OftenBadge n={x.qs.length} /></h3>
                <Picker items={x.qs.map(item)} />
                <p className="mt-3 text-[15px]">외울 것: <Link href={`/pildap/${x.topic}`} prefetch={false} className={A}>{TOPIC.get(x.topic)}</Link></p>
              </article>
            ))}
          </div>
        </section>
      ))}
      <section className="mt-8" aria-labelledby="b1">
        <h2 id="b1" className={H2}>한 번 나온 문제 <span className="text-[15px] font-normal text-muted tabular">{ONCE.length}개</span></h2>
        <ul className="mt-4 divide-y divide-line rounded border border-line bg-paper px-5 text-[16px] leading-[1.75] break-words">
          {ONCE.map((x) => <li key={x.what} className="py-4"><p className="leading-snug">{x.what}</p><Picker items={[item(x.q)]} /></li>)}
        </ul>
      </section>
      <p className="mt-5 text-[14px] leading-relaxed text-muted">
        한 문제에 두 유형이 함께 나온 것은 양쪽에 모두 셌습니다. 시험을 본 분들이 되살린 문제를 바탕으로 묶은 것이라 실제 출제와 조금 다를 수 있습니다.
      </p>
    </main>
  )
}
