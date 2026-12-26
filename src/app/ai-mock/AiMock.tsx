"use client"
import { useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import type { AiQuestion } from "@/lib/ai-cbt"
import type { MockRound } from "@/lib/ai-mock"
import type { MockMine } from "@/lib/ai-mock-records"
import { BTN, CARD, Quiz, Status, useLoad } from "@/app/ai-cbt/AiCbt"
import { useTypes } from "@/app/cbt/Often"
import SaveNote from "./SaveNote"

// 회차 목록(/ai-mock) · 풀기(/ai-mock?set=1) · 오답 다시 풀기(/ai-mock?wrong=1). 풀기 화면은 최신 AI 복원문제와 같은 것을 쓰고, 점수·오답 저장은 여기만 한다.
const HOME = "/ai-mock"

export default function AiMock() {
  const p = useSearchParams(), set = p.get("set"), wrong = p.get("wrong")
  const [turn, setTurn] = useState(0)   // 다시 풀기 = 처음 상태로(오답은 목록도 새로 읽음)
  const again = () => { setTurn((n) => n + 1); window.scrollTo({ top: 0 }) }
  if (set) return <Solve key={`${set}-${turn}`} query={`set=${encodeURIComponent(set)}`} title={`AI 모의고사 ${set}회`} set={Number(set)} empty="이 회차에는 올린 문제가 없습니다." onAgain={again} />
  if (wrong) return <Solve key={`w-${turn}`} query="wrong=1" title="AI 모의고사 오답" set={null} empty="다시 풀 오답이 없습니다." onAgain={again} />
  return <RoundList />
}

function RoundList() {
  const { data, err, load } = useLoad<{ rounds: MockRound[]; mine: MockMine | null }>("/api/ai-mock", HOME)
  const mine = data?.mine
  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <p className="text-[13px] font-semibold tracking-wide text-muted">전기기능장 필기</p>
      <h1 className="mt-1 text-[26px] sm:text-[28px] font-bold">AI 모의고사</h1>
      <p className="mt-2 text-[15px] leading-relaxed">
        최근 기출의 과목·주제 비중에 맞춰 AI가 새로 만든 예상문제입니다. 실제 시험 문제가 아닙니다. 문제에 붙은 &ldquo;빈출&rdquo;은 같은 유형이 과년도 기출에 나온 횟수입니다.
        {mine && " 점수와 틀린 문제는 내 계정에 저장됩니다."}{" "}
        먼저 개념을 보려면 <Link href="/concepts" className="text-rust underline">필수개념</Link>을 이용하세요.
      </p>
      {mine && mine.wrong > 0 && (
        <div className={CARD + " mt-6 p-4 flex flex-wrap items-center gap-3"}>
          <p className="flex-1 min-w-[12rem] text-[15px]"><b className="tabular">내 오답 {mine.wrong}문제</b><span className="block text-[14px] text-muted">맞히면 목록에서 빠집니다.{mine.wrong > 60 && " 한 번에 60문제씩 나옵니다."}</span></p>
          <Link href={`${HOME}?wrong=1`} className={BTN}>오답 다시 풀기</Link>
        </div>
      )}
      {!data ? <Status err={err} onRetry={load} /> : data.rounds.length === 0 ? (
        <div className={CARD + " mt-6 p-6 text-[15px]"}>
          <p className="font-semibold">문제를 검토하고 있습니다.</p>
          <p className="mt-1 text-muted">검토가 끝난 회차부터 올립니다. 그동안 <Link href="/cbt/start?exam=1&mode=random" className="text-rust underline">랜덤 모의고사</Link>를 풀어 보세요.</p>
        </div>
      ) : (
        <ul className="mt-6 grid sm:grid-cols-2 gap-3">
          {data.rounds.map((r) => {
            const m = mine?.rounds[r.set]
            return (
              <li key={r.set}>
                <Link href={`${HOME}?set=${r.set}`} className={CARD + " block p-4 hover:border-wood"}>
                  <span className="block font-semibold tabular">AI 모의고사 {r.set}회</span>
                  <span className="block mt-0.5 text-[14px] text-muted tabular">{r.count}문제 · {r.count}분{r.hidden > 0 && ` · 비공개 ${r.hidden}(관리자만 보임)`}</span>
                  {m && <span className="block mt-1 text-[14px] tabular"><b>최근 {m.last}점</b>{m.tries > 1 && ` · 최고 ${m.best}점 · ${m.tries}번 풂`}</span>}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </main>
  )
}

function Solve({ query, title, set, empty, onAgain }: { query: string; title: string; set: number | null; empty: string; onAgain: () => void }) {
  const { data, err, load } = useLoad<{ questions: AiQuestion[] }>(`/api/ai-mock?${query}`, `${HOME}?${query}`)
  const types = useTypes("mock")
  if (!data) return <Status err={err} onRetry={load} />
  if (data.questions.length === 0) return (
    <div className="py-16 text-center">
      <p className="mb-4">{empty}</p>
      <Link href={HOME} className={BTN}>회차 고르기</Link>
    </div>
  )
  return <Quiz title={title} questions={data.questions} types={types} home={HOME} onAgain={onAgain} note={(answers) => <SaveNote set={set} questions={data.questions} answers={answers} />} />
}
