"use client"
import { useState } from "react"
import Bars from "./Bars"
import { OptionText, QuestionBody } from "./ExamText"

export type Trial = { text: string; image: string | null; options: string[]; answer: number; explanation?: string | null }

/** 문제 하나를 그 자리에서 푼다: 보기를 누르면 바로 정답과 풀이. 비슷한 문제(3분 원리)와 다시 풀기(나의 학습)가 같이 쓴다. */
export default function TryQuestion({ q, source, onAnswer, children }: { q: Trial; source: string; onAnswer: (choice: number, right: boolean) => void; children?: React.ReactNode }) {
  const [mine, setMine] = useState<number | null>(null)
  const shown = mine !== null
  return (
    <div>
      <p className="mb-1 text-[13px] text-muted">{source}</p>
      <div className="[&_p]:!text-[16px] [&_p]:!text-ink"><QuestionBody text={q.text} image={q.image} /></div>
      <div className="space-y-2">
        {q.options.map((o, i) => {
          const n = i + 1, right = n === q.answer
          const look = !shown ? "border-line bg-paper hover:border-wood" : right ? "border-green-700 bg-green-50 font-semibold text-green-800" : n === mine ? "border-red-600 bg-red-50 text-red-700" : "border-line bg-paper text-muted"
          return (
            <button key={n} type="button" disabled={shown} onClick={() => { setMine(n); onAnswer(n, right) }} className={`block w-full min-h-12 rounded border-2 px-3 py-2 text-left text-[16px] leading-snug break-words ${look}`}>
              {n}. <OptionText text={o} />{shown && (right ? " (정답)" : n === mine ? " (내 답)" : "")}
            </button>
          )
        })}
      </div>
      <div role="status">
        {shown && <p className={`mt-3 text-[16px] font-bold ${mine === q.answer ? "text-green-800" : "text-red-700"}`}>{mine === q.answer ? "맞았습니다." : `틀렸습니다. 정답은 ${q.answer}번입니다.`}</p>}
      </div>
      {shown && q.explanation && <p className="mt-2 rounded bg-blue-50 px-3 py-3 text-[15px] leading-relaxed whitespace-pre-wrap break-words"><Bars text={q.explanation} /></p>}
      {shown && children}
    </div>
  )
}
