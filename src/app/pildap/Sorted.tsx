"use client"
import { useState, type ReactNode } from "react"

const BY = [["no", "번호순"], ["often", "빈출순"]] as const

/** 문제 카드를 번호순이나 빈출순으로 놓는다. often = 빈출순으로 놓을 카드의 자리 번호들 */
export default function Sorted({ cards, often }: { cards: ReactNode[]; often: number[] }) {
  const [by, setBy] = useState<(typeof BY)[number][0]>("no")
  return (
    <>
      <div role="group" aria-label="문제 차례" className="mt-5 flex gap-2">
        {BY.map(([k, t]) => (
          <button key={k} type="button" aria-pressed={by === k} onClick={() => setBy(k)}
            className={`min-h-11 rounded border px-4 text-[15px] font-semibold ${by === k ? "border-wood bg-wood text-onwood" : "border-line bg-paper hover:border-wood"}`}>{t}</button>
        ))}
      </div>
      <div className="mt-4 space-y-5">{by === "no" ? cards : often.map((i) => cards[i])}</div>
    </>
  )
}
