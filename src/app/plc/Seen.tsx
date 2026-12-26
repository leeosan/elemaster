import Link from "next/link"
import { EXAM_DAYS, FIRST, LAST, dayHref, seenOf, yearOf, type Day } from "@/lib/plc-exam"

/** 기출 표시: 이 기본개념이 나온 시험일 수. 두 번부터 "빈출" */
export const SeenBadge = ({ n }: { n: number }) => n < 2 ? <span className="shrink-0 text-[14px] text-muted tabular">{n ? "기출 1번" : "바탕"}</span>
  : <b className="inline-block shrink-0 rounded bg-amp px-2 text-[15px] leading-[1.6] text-ink tabular whitespace-nowrap">빈출 {n}번</b>

const days = (ds: Day[]) => (ds.length < 3 ? ` ${ds.join("·")}일차` : "")
const CHIP = "inline-flex min-h-11 items-center gap-2 rounded border border-line bg-white px-3 text-[15px] leading-snug tabular hover:border-wood hover:text-rust"

/** 기본개념 글 아래: 어떤 꼴로 어느 회차에 나왔는지(누르면 그날의 문제와 풀이 영상으로) */
export default function SeenList({ slug }: { slug: string }) {
  const { n, types } = seenOf(slug), once = types.filter((x) => x.n === 1)
  return (
    <section aria-labelledby="seen" className="mt-5 rounded border border-line bg-paper p-4 text-[16px] leading-[1.75] sm:p-5">
      <h2 id="seen" className="flex items-baseline justify-between gap-3 text-[20px] font-bold leading-snug">이렇게 나왔습니다<SeenBadge n={n} /></h2>
      {n === 0 ? <p className="mt-2">어느 회차든 바탕이 되는 내용입니다. 따로 묻지 않아도 모든 문제에 들어갑니다.</p> : (
        <>
          <p className="mt-2">{FIRST}~{LAST}회 시험 {EXAM_DAYS}일 가운데 {n}일에 나왔습니다. 회차를 누르면 그날의 문제와 풀이 영상으로 갑니다.</p>
          <ul className="mt-1 divide-y divide-line">
            {types.filter((x) => x.n > 1).map((x) => (
              <li key={`${x.task}${x.type}`} className="py-3">
                <p className="flex items-baseline justify-between gap-3 leading-snug"><b>{x.type}</b><span className="shrink-0 text-[14px] text-muted tabular">{x.task || "1·2"}과제 {x.n}번</span></p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {x.rounds.map(({ r, ds }) => <Link key={r} href={dayHref(r, ds[0])} prefetch={false} title={yearOf(r)} className={CHIP}>{r}회{days(ds)}</Link>)}
                </div>
              </li>
            ))}
            {once.length > 0 && (
              <li className="py-3">
                <p className="leading-snug"><b>한 번씩 나온 것</b></p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {once.map(({ type, rounds: [{ r, ds }] }) => <Link key={type} href={dayHref(r, ds[0])} prefetch={false} title={yearOf(r)} className={CHIP}><b className="font-semibold">{type}</b>{r}회{days(ds)}</Link>)}
                </div>
              </li>
            )}
          </ul>
        </>
      )}
    </section>
  )
}
