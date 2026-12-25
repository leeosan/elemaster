"use client"
import { useState } from "react"
import dynamic from "next/dynamic"
import type { Item } from "./load"

// "이렇게 나왔습니다": 묻는 꼴마다 나온 회차. 회차를 누르면 그 아래에서 문제 → 답과 풀이 → 풀이 영상이 열린다(주제마다 하나씩).
// 그림까지 그리는 Problem 은 처음 누를 때 받는다. 새 배포로 옛 파일이 없어져 못 받으면 회차별 쪽으로 보낸다.
const Problem = dynamic(() => import("./Problem").then((m) => m.default, () => Failed), { loading: () => <p role="status" className="text-muted">문제를 여는 중입니다.</p> })
const Failed = ({ item: { r, n } }: { item: Item }) => <p>문제를 불러오지 못했습니다. <a href={`/pildap/round/${r}#q${n}`} className="font-semibold text-rust underline underline-offset-2">{r}회 문제에서 보기</a></p>

export type AskedRow = { what: string; items: Item[] }

/** 연 문제의 머리글이 화면 아래쪽 끝에 걸리면 조금 올려서 보이게 한다 */
const intoView = (el: HTMLElement | null) => { el?.scrollIntoView({ block: "nearest" }) }

export default function Asked({ name, rows }: { name: string; rows: AskedRow[] }) {
  const [open, setOpen] = useState<string | null>(null)
  return (
    <section aria-label={`${name}: 나온 회차`} className="mt-5 border-t border-line pt-4">
      <h3 className="text-[17px] font-bold">이렇게 나왔습니다</h3>
      <p className="mt-0.5 text-[14px] text-muted">회차를 누르면 문제와 풀이가 열립니다.</p>
      <ul className="mt-3 space-y-4">
        {rows.map((row, i) => {
          const on = row.items.find((q) => open === `${i}.${q.r}.${q.n}`)
          return (
            <li key={row.what}>
              <p className="leading-snug">{row.what}</p>
              <ul className="mt-2 flex flex-wrap gap-2 text-[15px]">
                {row.items.map((q) => (
                  <li key={`${q.r}.${q.n}`}>
                    <button type="button" onClick={() => setOpen(on === q ? null : `${i}.${q.r}.${q.n}`)} aria-expanded={on === q}
                      className={`min-h-11 rounded border px-3 font-semibold tabular ${on === q ? "border-wood bg-wood text-onwood" : "border-line bg-blue-50 text-rust hover:border-wood hover:bg-blue-100"}`}>{q.r}회 {q.n}번</button>
                  </li>
                ))}
              </ul>
              {on && (
                <div key={`${on.r}.${on.n}`} className="-mx-5 mt-3 border-y-2 border-wood px-4 py-4 sm:px-5">
                  <h4 ref={intoView} className="mb-2 scroll-mt-20 scroll-mb-[45vh] text-[17px] font-bold">{on.r}회 {on.n}번 문제</h4>
                  <Problem item={on} />
                  <button type="button" onClick={() => setOpen(null)} className="mt-4 min-h-11 text-[15px] text-muted underline underline-offset-2 hover:text-ink">{on.r}회 {on.n}번 닫기</button>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
