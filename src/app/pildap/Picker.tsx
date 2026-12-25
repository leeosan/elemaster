"use client"
import { useState, type ReactNode } from "react"
import dynamic from "next/dynamic"
import type { Item } from "./load"

// 회차 단추들. 누르면 그 아래에서 빈출 → 문제 → 답과 풀이 → 풀이 영상이 열린다(한 줄에 하나씩).
// 그림까지 그리는 Problem 은 처음 누를 때 받는다. 새 배포로 옛 파일이 없어져 못 받으면 회차별 쪽으로 보낸다.
export const Problem = dynamic(() => import("./Problem").then((m) => m.default, () => Failed), { loading: () => <p role="status" className="text-muted">문제를 여는 중입니다.</p> })
const Failed = ({ item: { r, n } }: { item: Item; children?: ReactNode }) => <p>문제를 불러오지 못했습니다. <a href={`/pildap/round/${r}#q${n}`} className="font-semibold text-rust underline underline-offset-2">{r}회 문제에서 보기</a></p>

/** 연 문제의 머리글이 화면 아래쪽 끝에 걸리면 조금 올려서 보이게 한다 */
const intoView = (el: HTMLElement | null) => { el?.scrollIntoView({ block: "nearest" }) }

/** 카드 안쪽(p-5)에서 쓴다: 열린 칸은 카드 폭을 다 쓴다 */
export default function Picker({ items }: { items: Item[] }) {
  const [open, setOpen] = useState<string | null>(null)
  const on = items.find((q) => open === `${q.r}-${q.n}`)
  return (
    <>
      <ul className="mt-2 flex flex-wrap gap-2 text-[15px]">
        {items.map((q) => (
          <li key={`${q.r}-${q.n}`}>
            <button type="button" onClick={() => setOpen(on === q ? null : `${q.r}-${q.n}`)} aria-expanded={on === q}
              className={`min-h-11 rounded border px-3 font-semibold tabular ${on === q ? "border-wood bg-wood text-onwood" : "border-line bg-blue-50 text-rust hover:border-wood hover:bg-blue-100"}`}>{q.r}회 {q.n}번</button>
          </li>
        ))}
      </ul>
      {on && (
        <div key={open} className="-mx-5 mt-3 border-y-2 border-wood px-4 py-4 sm:px-5">
          <h4 ref={intoView} className="mb-2 scroll-mt-20 scroll-mb-[45vh] text-[17px] font-bold">{on.r}회 {on.n}번 문제</h4>
          <Problem item={on} />
          <button type="button" onClick={() => setOpen(null)} className="mt-4 min-h-11 text-[15px] text-muted underline underline-offset-2 hover:text-ink">{on.r}회 {on.n}번 닫기</button>
        </div>
      )}
    </>
  )
}
