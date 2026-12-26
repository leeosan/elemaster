"use client"
import React, { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import type { AiQuestion, AiRound } from "@/lib/ai-cbt"
import type { CbtType } from "@/lib/cbt-types"
import { withNext } from "@/lib/next-path"
import { splitQuestion } from "@/lib/question-image"
import Bars from "@/app/components/Bars"
import WeakTopics from "@/app/components/WeakTopics"
import { shortTag } from "@/lib/concept-tag"
import { OftenBadge } from "@/app/pildap/Often"
import { OftenBox, TypeNote, useTypes } from "@/app/cbt/Often"


// "최신 AI 복원문제" 회차 목록(/ai-cbt)과 풀기(/ai-cbt?set=202578).
// /cbt/start 를 같이 쓰지 않는 까닭: 그 화면의 북마크·오답·신고·풀이는 questions 의 id 로 저장하는데 여기 문제는 다른 표라 번호가 겹친다.
// 그래서 여기서는 점수·오답을 저장하지 않는다(AI 모의고사는 자기 표에 따로 저장: note 로 결과 화면에 붙음).
// 풀기 화면(Quiz)은 "AI 모의고사"(/ai-mock)도 같이 쓴다. home = 회차 고르기로 돌아갈 주소, types = 빈출 표시.

const SECONDS_PER_QUESTION = 60, PASS_SCORE = 60, LAST_MINUTES = 300
const NUMS = [1, 2, 3, 4] as const
type Num = (typeof NUMS)[number]
type Mode = "exam" | "instant"
const MODE_KEY = "cbt_mode"   // /cbt/start 와 같은 값: 고른 모드가 이어짐
export const CARD = "bg-paper border border-line rounded"
export const BTN = "px-4 py-2.5 rounded border border-wood text-ink font-semibold hover:bg-board disabled:opacity-40"
const BTN_MAIN = "px-4 py-2.5 rounded bg-wood text-onwood font-semibold hover:brightness-125 disabled:opacity-40"
const option = (q: AiQuestion, n: Num) => q[`option_${n}`]

/** 서버 경로 읽기(/api/ai-cbt, /api/ai-mock). 로그인이 풀렸으면 로그인으로 보내고 돌아온다. */
export function useLoad<T>(path: string, back: string) {
  const router = useRouter()
  const [data, setData] = useState<T | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const load = useCallback(async () => {
    setErr(null)
    try {
      const r = await fetch(path, { cache: "no-store" })
      if (r.status === 401) { router.replace(withNext("/login", back)); return }
      const body = await r.json().catch(() => null)
      if (!r.ok || !body) throw new Error(body?.error ?? `서버 응답 ${r.status}`)
      setData(body as T)
    } catch (e) {
      setErr(e instanceof TypeError ? "서버에 연결하지 못했습니다" : e instanceof Error ? e.message : String(e))
    }
  }, [path, back, router])
  useEffect(() => { load() }, [load])
  return { data, err, load }
}

export default function AiCbt() {
  const set = useSearchParams().get("set")
  return set ? <Round key={set} set={set} /> : <RoundList />
}

export function Status({ err, onRetry }: { err: string | null; onRetry: () => void }) {
  if (!err) return <p className="py-20 text-center text-muted">불러오는 중...</p>
  return (
    <div role="alert" className="py-16 text-center">
      <p className="text-red-700 mb-4">{err}</p>
      <button onClick={onRetry} className={BTN}>다시 시도</button>
    </div>
  )
}

function RoundList() {
  const { data, err, load } = useLoad<{ rounds: AiRound[] }>("/api/ai-cbt", "/ai-cbt")
  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <p className="text-[13px] font-semibold tracking-wide text-muted">전기기능장 필기</p>
      <h1 className="mt-1 text-[26px] sm:text-[28px] font-bold">최신 AI 복원문제</h1>
      <p className="mt-2 text-[15px] leading-relaxed">
        2019년 이후 기출이 묻는 개념을 바탕으로 AI가 문장·수치·보기를 새로 쓴 연습 문제입니다. 실제 시험 문제를 그대로 옮긴 것이 아닙니다.
        점수와 오답은 저장되지 않습니다. 자주 나온 개념부터 5문제씩 복습하려면 <Link href="/quiz" className="text-rust underline">빈출 퀴즈</Link>를 이용하세요.
      </p>
      {!data ? <Status err={err} onRetry={load} /> : data.rounds.length === 0 ? (
        <div className={CARD + " mt-6 p-6 text-[15px]"}>
          <p className="font-semibold">아직 올린 문제가 없습니다.</p>
          <p className="mt-1 text-muted">검토가 끝난 회차부터 올립니다. 그동안 <Link href="/cbt/past?exam=1" className="text-rust underline">과년도 기출</Link>을 풀어 보세요.</p>
        </div>
      ) : (
        <ul className="mt-6 grid sm:grid-cols-2 gap-3">
          {data.rounds.map((r) => (
            <li key={r.set}>
              <Link href={`/ai-cbt?set=${r.set}`} className={CARD + " block p-4 hover:border-wood"}>
                <span className="block font-semibold tabular">{r.year}년 제{r.round}회 개념</span>
                <span className="block mt-0.5 text-[14px] text-muted tabular">{r.count}문제 · {r.count}분</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

function Round({ set }: { set: string }) {
  const { data, err, load } = useLoad<{ questions: AiQuestion[] }>(`/api/ai-cbt?set=${encodeURIComponent(set)}`, `/ai-cbt?set=${set}`)
  const types = useTypes("ai")
  const [turn, setTurn] = useState(0)   // 다시 풀기 = 처음 상태로
  if (!data) return <Status err={err} onRetry={load} />
  if (data.questions.length === 0) return (
    <div className="py-16 text-center">
      <p className="mb-4">이 회차에는 올린 문제가 없습니다.</p>
      <Link href="/ai-cbt" className={BTN}>회차 고르기</Link>
    </div>
  )
  const title = `${set.slice(0, 4)}년 제${Number(set.slice(4))}회 개념`
  return <Quiz key={turn} title={title} questions={data.questions} types={types} onAgain={() => { setTurn((n) => n + 1); window.scrollTo({ top: 0 }) }} />
}

export type Answers = Record<number, Num>   // 자리(0부터) → 고른 번호
type Types = Map<number, CbtType> | null

/** note = 결과 점수 아래에 붙일 것(AI 모의고사의 저장 알림). */
export function Quiz({ title, questions, types = null, onAgain, home = "/ai-cbt", note }: { title: string; questions: AiQuestion[]; types?: Types; onAgain: () => void; home?: string; note?: (a: Answers) => React.ReactNode }) {
  const [at, setAt] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [mode, setMode] = useState<Mode>(() => (localStorage.getItem(MODE_KEY) === "instant" ? "instant" : "exam"))
  const [left, setLeft] = useState(questions.length * SECONDS_PER_QUESTION)
  const [submitted, setSubmitted] = useState(false)
  const [asking, setAsking] = useState(false)   // 안 푼 문제가 있을 때 제출 확인
  const timed = mode === "exam" && !submitted
  const finished = submitted || (mode === "exam" && left <= 0)

  useEffect(() => {
    if (!timed) return
    const t = setInterval(() => setLeft((n) => Math.max(0, n - 1)), 1000)
    return () => clearInterval(t)
  }, [timed])

  if (finished) return <Result title={title} questions={questions} types={types} answers={answers} timeOver={!submitted} onAgain={onAgain} home={home} note={note?.(answers)} />

  const q = questions[at], type = types?.get(q.id), mine = answers[at], open = mode === "instant" && mine !== undefined
  const blank = questions.length - Object.keys(answers).length
  const go = (i: number) => { setAt(i); setAsking(false) }
  const change = (m: Mode) => { setMode(m); localStorage.setItem(MODE_KEY, m) }
  const submit = () => { if (blank > 0 && !asking) setAsking(true); else { setSubmitted(true); window.scrollTo({ top: 0 }) } }

  return (
    <main className="max-w-5xl mx-auto px-4 py-6 grid lg:grid-cols-[1fr_16rem] gap-6 items-start">
      <div className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href={home} className="text-[14px] text-rust underline">회차 고르기</Link>
          <h1 className="font-bold tabular">{title}</h1>
          <div role="group" aria-label="풀이 방식" className="ml-auto flex border border-wood rounded overflow-hidden text-[13px] font-semibold">
            {([["exam", "시험 모드"], ["instant", "정답 모드"]] as const).map(([m, label]) => (
              <button key={m} onClick={() => change(m)} aria-pressed={mode === m} className={"px-3 py-1.5 " + (mode === m ? "bg-wood text-onwood" : "bg-paper")}>{label}</button>
            ))}
          </div>
          <span className={"tabular font-bold text-[17px] " + (mode === "instant" ? "text-muted text-[13px] font-semibold" : left < LAST_MINUTES ? "text-red-700" : "")}>
            {mode === "instant" ? "시간 제한 없음" : `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`}
          </span>
        </div>

        <article className={CARD + " p-5"}>
          <p className="text-[13px] text-muted">{q.subject} · <span className="tabular">{at + 1} / {questions.length}</span></p>
          <p className="mt-2 text-[16px] font-medium leading-relaxed whitespace-pre-wrap break-words">{at + 1}. <Bars text={splitQuestion(q.question_text).text} /></p>
          {type && <OftenBox type={type} className="mt-3" />}
          <Figure q={q} />
        </article>

        <div className="space-y-2.5">
          {NUMS.map((n) => {
            const look = !open ? (mine === n ? "border-rust bg-blue-50 font-semibold" : "border-line bg-paper hover:border-wood")
              : n === q.answer ? "border-green-700 bg-green-50 text-green-800 font-semibold" : n === mine ? "border-red-600 bg-red-50 text-red-700" : "border-line bg-paper text-muted"
            return (
              <button key={n} onClick={() => setAnswers((p) => ({ ...p, [at]: n }))} disabled={open} aria-pressed={mine === n}
                className={"block w-full text-left px-4 py-3.5 rounded border-2 text-[15px] break-words " + look}>
                {n}. <Bars text={option(q, n)} />{open && n === q.answer ? " (정답)" : open && n === mine ? " (내 답)" : ""}
              </button>
            )
          })}
        </div>

        {open && <Explain q={q} type={type} right={mine === q.answer} />}

        <div className="flex gap-3">
          <button onClick={() => go(at - 1)} disabled={at === 0} className={BTN + " flex-1"}>이전</button>
          <button onClick={() => go(at + 1)} disabled={at === questions.length - 1} className={BTN_MAIN + " flex-1"}>다음</button>
        </div>
      </div>

      <aside className={CARD + " p-4 lg:sticky lg:top-20"}>
        <p className="text-[14px] font-semibold">문제 번호 <span className="font-normal text-muted tabular">푼 문제 {questions.length - blank} / {questions.length}</span></p>
        <div className="mt-3 grid grid-cols-10 lg:grid-cols-6 gap-1.5">
          {questions.map((x, i) => {
            const a = answers[i], bad = mode === "instant" && a !== undefined && a !== x.answer
            return (
              <button key={x.id} onClick={() => go(i)} aria-current={i === at ? "true" : undefined}
                aria-label={`${i + 1}번${a === undefined ? "" : bad ? " 틀림" : " 풀었음"}`}
                className={"h-8 rounded border text-[13px] tabular " + (i === at ? "bg-rust text-white border-rust font-bold" : a === undefined ? "border-line text-muted hover:border-wood" : bad ? "bg-red-50 border-red-600 text-red-700" : "bg-board border-wood")}>
                {i + 1}
              </button>
            )
          })}
        </div>
        {asking && <p role="alert" className="mt-3 text-[14px]">안 푼 문제가 <b className="tabular">{blank}개</b> 있습니다. 한 번 더 누르면 제출합니다.</p>}
        <button onClick={submit} className={BTN_MAIN + " w-full mt-3"}>{asking ? "그대로 제출" : "제출"}</button>
      </aside>
    </main>
  )
}

function Figure({ q }: { q: AiQuestion }) {
  const { image } = splitQuestion(q.question_text)
  // eslint-disable-next-line @next/next/no-img-element
  return image && <img src={image.src} alt={image.alt} className="mt-3 max-w-full max-h-80 bg-[#fff] border border-line rounded p-2" />
}

function Explain({ q, type, right }: { q: AiQuestion; type?: CbtType; right?: boolean }) {
  return (
    <div className={CARD + " p-4 text-[15px] leading-relaxed"}>
      {right !== undefined && <p className={"font-bold mb-1 " + (right ? "text-green-800" : "text-red-700")}>{right ? "맞았습니다" : `틀렸습니다. 정답은 ${q.answer}번입니다`}</p>}
      <p className="text-[13px] text-muted">풀이 · {shortTag(q.concept_tag)}</p>
      <p className="mt-1 whitespace-pre-wrap break-words"><Bars text={q.explanation} /></p>
      {(type || q.place) && <TypeNote type={type} place={q.place} className="mt-3 border-t border-line pt-3" />}
    </div>
  )
}

function Result({ title, questions, types, answers, timeOver, onAgain, home, note }: {
  title: string; questions: AiQuestion[]; types: Types; answers: Answers; timeOver: boolean; onAgain: () => void; home: string; note?: React.ReactNode
}) {
  const [onlyWrong, setOnlyWrong] = useState(false)
  const right = questions.filter((q, i) => answers[i] === q.answer).length
  const score = Math.round((right / questions.length) * 100)
  const rows = questions.map((q, i) => ({ q, i, mine: answers[i] as Num | undefined })).filter((r) => !onlyWrong || r.mine !== r.q.answer)
  return (
    <main className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <section className={CARD + " p-6"}>
        <h1 className="font-bold">{title} 결과</h1>
        {timeOver && <p className="mt-1 text-[14px] text-red-700">시간이 다 되어 채점했습니다.</p>}
        <p className="mt-3 text-[34px] font-bold tabular leading-none">{score}점</p>
        <p className="mt-2 text-[15px]"><span className="tabular">{questions.length}문제 가운데 {right}문제</span> 맞음 · {score >= PASS_SCORE ? "합격 기준(60점)을 넘었습니다" : "합격 기준은 60점입니다"}</p>
        {note}
        <div className="mt-5 flex flex-wrap gap-3">
          <button onClick={onAgain} className={BTN_MAIN}>다시 풀기</button>
          <Link href={home} className={BTN}>회차 고르기</Link>
        </div>
      </section>
      {Object.keys(answers).length > 0 && right < questions.length && (
        <WeakTopics title="이번에 많이 틀린 주제" query={`ai=${questions.filter((q, i) => answers[i] !== q.answer).map((q) => q.id).join(",")}`} className={CARD} />
      )}
      <section>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-bold">정답과 풀이</h2>
          <label className="text-[14px] flex items-center gap-1.5"><input type="checkbox" checked={onlyWrong} onChange={(e) => setOnlyWrong(e.target.checked)} />틀린 문제만</label>
        </div>
        {rows.length === 0 && <p className="mt-3 text-muted">틀린 문제가 없습니다.</p>}
        <ul className="mt-3 space-y-2">
          {rows.map(({ q, i, mine }) => {
            const type = types?.get(q.id)
            return <li key={q.id}>
              <details className={CARD + " group"}>
                <summary className="px-4 py-3 cursor-pointer text-[15px] break-words">
                  <b className={mine === q.answer ? "text-green-800" : "text-red-700"}>{mine === q.answer ? "맞음" : mine ? "틀림" : "안 풂"}</b> {type && <span className="group-open:hidden"><OftenBadge small n={type.rounds.length} /> </span>}<span className="tabular">{i + 1}.</span> <Bars text={splitQuestion(q.question_text).text} />
                </summary>
                <div className="px-4 pb-4 space-y-3">
                  {type && <OftenBox type={type} className="" />}
                  <Figure q={q} />
                  <ul className="text-[15px] space-y-1">
                    {NUMS.map((n) => (
                      <li key={n} className={"break-words " + (n === q.answer ? "font-semibold text-green-800" : n === mine ? "text-red-700" : "")}>
                        {n}. <Bars text={option(q, n)} />{n === q.answer ? " (정답)" : n === mine ? " (내 답)" : ""}
                      </li>
                    ))}
                  </ul>
                  <Explain q={q} type={type} />
                </div>
              </details>
            </li>
          })}
        </ul>
      </section>
    </main>
  )
}
