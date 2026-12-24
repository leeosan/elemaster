"use client"
import { useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import type { AiQuestion } from "@/lib/ai-cbt"
import type { MockRound } from "@/lib/ai-mock"
import { BTN, CARD, Quiz, Status, useLoad } from "@/app/ai-cbt/AiCbt"

// 회차 목록(/ai-mock)과 풀기(/ai-mock?set=1). 풀기 화면은 최신 AI 복원문제와 같은 것을 쓴다(점수·오답 저장 안 함).
const HOME = "/ai-mock"

export default function AiMock() {
  const set = useSearchParams().get("set")
  return set ? <Round key={set} set={set} /> : <RoundList />
}

function RoundList() {
  const { data, err, load } = useLoad<{ rounds: MockRound[] }>("/api/ai-mock", HOME)
  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <p className="text-[13px] font-semibold tracking-wide text-muted">전기기능장 필기</p>
      <h1 className="mt-1 text-[26px] sm:text-[28px] font-bold">AI 모의고사</h1>
      <p className="mt-2 text-[15px] leading-relaxed">
        최근 기출의 과목·주제 비중에 맞춰 AI가 새로 만든 예상문제입니다. 실제 시험 문제가 아니며, 점수와 오답은 저장되지 않습니다.
        먼저 개념을 보려면 <Link href="/concepts" className="text-rust underline">필수개념</Link>을 이용하세요.
      </p>
      {!data ? <Status err={err} onRetry={load} /> : data.rounds.length === 0 ? (
        <div className={CARD + " mt-6 p-6 text-[15px]"}>
          <p className="font-semibold">문제를 검토하고 있습니다.</p>
          <p className="mt-1 text-muted">검토가 끝난 회차부터 올립니다. 그동안 <Link href="/cbt/start?exam=1&mode=random" className="text-rust underline">랜덤 모의고사</Link>를 풀어 보세요.</p>
        </div>
      ) : (
        <ul className="mt-6 grid sm:grid-cols-2 gap-3">
          {data.rounds.map((r) => (
            <li key={r.set}>
              <Link href={`${HOME}?set=${r.set}`} className={CARD + " block p-4 hover:border-wood"}>
                <span className="block font-semibold tabular">AI 모의고사 {r.set}회</span>
                <span className="block mt-0.5 text-[14px] text-muted tabular">{r.count}문제 · {r.count}분{r.hidden > 0 && ` · 비공개 ${r.hidden}(관리자만 보임)`}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

function Round({ set }: { set: string }) {
  const { data, err, load } = useLoad<{ questions: AiQuestion[] }>(`/api/ai-mock?set=${encodeURIComponent(set)}`, `${HOME}?set=${set}`)
  const [turn, setTurn] = useState(0)   // 다시 풀기 = 처음 상태로
  if (!data) return <Status err={err} onRetry={load} />
  if (data.questions.length === 0) return (
    <div className="py-16 text-center">
      <p className="mb-4">이 회차에는 올린 문제가 없습니다.</p>
      <Link href={HOME} className={BTN}>회차 고르기</Link>
    </div>
  )
  return <Quiz key={turn} title={`AI 모의고사 ${set}회`} questions={data.questions} home={HOME} onAgain={() => { setTurn((n) => n + 1); window.scrollTo({ top: 0 }) }} />
}
