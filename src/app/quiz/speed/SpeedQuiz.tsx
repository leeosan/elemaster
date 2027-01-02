"use client"
import React, { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import Bars from "@/app/components/Bars"
import { shortTag } from "@/lib/concept-tag"
import {
  COUNTDOWN_MS, EMPTY, PLAY_MS, RIGHT_MS, WRONG_MS, WRONG_POINTS, next, optionsOf,
  type Ranking, type SpeedQuestion, type Tally,
} from "@/lib/speed-quiz"

// 60초 스피드 퀴즈 (2026-12-27): 시작 → 3·2·1 → 60초 동안 보기를 누르면 바로 다음 문제 → 점수·틀린 문제 풀이·이번 주 순위.
// 남은 시간은 프레임을 세지 않고 끝나는 때(endAt)와 지금의 차이로 센다: 다른 탭에 갔다 와도 시간이 늘어나지 않는다.

type Game = { ticket: string; questions: SpeedQuestion[]; startAt: number; endAt: number }
type Phase = "ready" | "count" | "play" | "over"

const LS_BEST = "elemaster_speed_best"
const CARD = "bg-paper border border-line rounded"
const BTN = "px-4 py-3 rounded border border-wood text-ink font-semibold hover:bg-board text-center"
const BTN_MAIN = "px-4 py-3.5 rounded bg-wood text-onwood text-[17px] font-bold hover:brightness-125 disabled:opacity-40"
const TICK_MS = 100

const readBest = () => { try { return Number(localStorage.getItem(LS_BEST)) || 0 } catch { return 0 } }
const writeBest = (n: number) => { try { localStorage.setItem(LS_BEST, String(n)) } catch { /* 저장 공간 없음 */ } }

export default function SpeedQuiz() {
  const [phase, setPhase] = useState<Phase>("ready")
  const [game, setGame] = useState<Game | null>(null)
  const [answers, setAnswers] = useState<number[]>([])      // 고른 번호, 푼 차례대로(누르는 즉시 넣는다: 정답을 보여 주는 사이에 시간이 끝나도 점수와 맞게)
  const [tally, setTally] = useState<Tally>(EMPTY)
  const [shown, setShown] = useState<number | null>(null)   // 방금 고른 보기(정답을 보여 주는 동안)
  const [now, setNow] = useState(0)
  const [best, setBest] = useState(0)
  const [isBest, setIsBest] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [ranking, setRanking] = useState<Ranking | null>(null)
  const [rankNote, setRankNote] = useState<string | null>(null)
  const nextTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setBest(readBest())
    fetch("/api/quiz/speed", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((r) => { if (r) setRanking(r) }).catch(() => { /* 순위 없이도 풀 수 있음 */ })
    return () => { if (nextTimer.current) clearTimeout(nextTimer.current) }
  }, [])

  const start = useCallback(async () => {
    setBusy(true); setErr(null)
    try {
      const r = await fetch("/api/quiz/speed?new=1", { cache: "no-store" })
      const body = (await r.json().catch(() => null)) as { ticket: string; questions: SpeedQuestion[]; error?: string } | null
      if (!r.ok || !body) throw new Error(body?.error ?? `서버 응답 ${r.status}`)
      if (body.questions.length === 0) throw new Error("준비된 문제가 없습니다")
      const startAt = Date.now() + COUNTDOWN_MS
      setGame({ ...body, startAt, endAt: startAt + PLAY_MS })
      setAnswers([]); setTally(EMPTY); setShown(null); setIsBest(false); setRankNote(null); setNow(Date.now()); setPhase("count")
      window.scrollTo({ top: 0 })
    } catch (e) { setErr(e instanceof TypeError ? "서버에 연결하지 못했습니다" : e instanceof Error ? e.message : String(e)) }
    finally { setBusy(false) }
  }, [])

  const finish = useCallback(async (g: Game, given: number[], t: Tally) => {
    if (nextTimer.current) clearTimeout(nextTimer.current)
    setPhase("over"); setShown(null)
    window.scrollTo({ top: 0 })
    if (t.score > readBest()) { writeBest(t.score); setBest(t.score); setIsBest(true) }
    if (!ranking?.available || !ranking.loggedIn || t.score === 0) return
    try {
      const r = await fetch("/api/quiz/speed", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ticket: g.ticket, answers: given }) })
      const body = await r.json().catch(() => null)
      if (r.ok && body) setRanking(body)
      else setRankNote(body?.error ?? "점수를 저장하지 못했습니다")
    } catch { setRankNote("연결이 끊겨 순위에 올리지 못했습니다") }
  }, [ranking])

  // 시계
  useEffect(() => {
    if (!game || (phase !== "count" && phase !== "play")) return
    const tick = () => {
      const t = Date.now()
      setNow(t)
      if (t >= game.endAt) finish(game, answers, tally)
      else if (phase === "count" && t >= game.startAt) setPhase("play")
    }
    const id = setInterval(tick, TICK_MS)
    return () => clearInterval(id)
  }, [game, phase, answers, tally, finish])

  const choose = useCallback((n: number) => {
    if (!game || phase !== "play" || shown !== null || Date.now() >= game.endAt) return
    const right = game.questions[answers.length].answer === n
    const given = [...answers, n], t = next(tally, right)
    setTally(t); setAnswers(given); setShown(n)
    nextTimer.current = setTimeout(() => {
      setShown(null)
      if (given.length === game.questions.length) finish(game, given, t)
    }, right ? RIGHT_MS : WRONG_MS)
  }, [game, phase, shown, answers, tally, finish])

  // PC: 숫자 단추 1~4
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && /^[1-4]$/.test(e.key)) choose(Number(e.key)) }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [choose])

  if (phase === "count" && game) return (
    <main className="max-w-2xl mx-auto px-4 py-24 text-center">
      <p className="text-[15px] text-muted">곧 시작합니다</p>
      <p className="mt-2 text-[96px] leading-none font-bold tabular text-rust" role="timer">{Math.min(3, Math.max(1, Math.ceil((game.startAt - now) / 1000)))}</p>
    </main>
  )

  if (phase === "play" && game && (shown !== null || answers.length < game.questions.length)) {
    const q = game.questions[shown === null ? answers.length : answers.length - 1], left = Math.max(0, game.endAt - now), hurry = left <= 10_000
    return (
      <main className="max-w-2xl mx-auto px-4 py-4">
        <div className="flex items-end justify-between gap-3">
          <p className={"text-[34px] leading-none font-bold tabular " + (hurry ? "text-red-700" : "")} role="timer" aria-label="남은 시간">{Math.ceil(left / 1000)}<span className="text-[15px] font-semibold">초</span></p>
          <p className="text-[15px] font-bold text-rust" aria-live="polite">{tally.combo >= 2 ? `${tally.combo}콤보` : ""}</p>
          <p className="text-[24px] leading-none font-bold tabular">{tally.score.toLocaleString("ko-KR")}<span className="text-[14px] font-semibold">점</span></p>
        </div>
        <div className="mt-2 h-2 rounded bg-line overflow-hidden" aria-hidden>
          <div className={"h-full " + (hurry ? "bg-red-600" : "bg-amp")} style={{ width: `${(left / PLAY_MS) * 100}%` }} />
        </div>
        <article className={CARD + " mt-4 p-4"}>
          <p className="text-[13px] text-muted">{q.subject}</p>
          <p className="mt-1 text-[17px] font-medium leading-relaxed whitespace-pre-wrap break-words"><Bars text={q.question_text} /></p>
        </article>
        <div className="mt-3 space-y-2">
          {optionsOf(q).map((o, i) => {
            const n = i + 1
            const look = shown === null ? "border-line bg-paper hover:border-wood"
              : n === q.answer ? "border-green-700 bg-green-50 text-green-800 font-semibold" : n === shown ? "border-red-600 bg-red-50 text-red-700" : "border-line bg-paper text-muted"
            return (
              <button key={`${q.id}-${n}`} onClick={() => choose(n)} disabled={shown !== null} className={"block w-full text-left px-4 py-3.5 rounded border-2 text-[16px] break-words touch-manipulation " + look}>
                {n}. <Bars text={o} />{shown !== null && n === q.answer ? " (정답)" : ""}
              </button>
            )
          })}
        </div>
      </main>
    )
  }

  const links = (
    <p className="text-[14px] text-muted">
      시간 제한 없이 풀려면 <Link href="/quiz" className="text-rust underline">빈출 퀴즈</Link>, 개념부터 보려면 <Link href="/concepts" className="text-rust underline">필수개념</Link>으로 가세요.
    </p>
  )

  if (phase === "over" && game) {
    const missed = game.questions.slice(0, answers.length).map((q, i) => ({ q, mine: answers[i] })).filter((x) => x.mine !== x.q.answer)
    return (
      <main className="max-w-2xl mx-auto px-4 py-6 space-y-5">
        <section className={CARD + " p-6 text-center"}>
          <h1 className="text-[15px] font-semibold text-muted">시간 끝</h1>
          <p className="mt-2 text-[48px] leading-none font-bold tabular">{tally.score.toLocaleString("ko-KR")}<span className="text-[20px]">점</span></p>
          <p className="mt-2 text-[15px] font-semibold text-rust">{isBest ? "내 최고 기록입니다" : `내 최고 기록 ${best.toLocaleString("ko-KR")}점`}</p>
          <p className="mt-3 text-[15px] tabular">맞힘 {tally.correct} · 틀림 {tally.wrong} · 가장 긴 콤보 {tally.best}</p>
          <button onClick={start} disabled={busy} className={BTN_MAIN + " w-full mt-5"}>{busy ? "불러오는 중..." : "한 판 더"}</button>
          {err && <p role="alert" className="mt-3 text-[14px] text-red-700">{err}</p>}
        </section>
        <Rank ranking={ranking} note={rankNote} />
        <section>
          <h2 className="font-bold">틀린 문제</h2>
          {missed.length === 0 ? <p className="mt-2 text-muted">{answers.length ? "틀린 문제가 없습니다." : "푼 문제가 없습니다."}</p> : (
            <ul className="mt-3 space-y-2">
              {missed.map(({ q, mine }) => (
                <li key={q.id} className={CARD + " p-4 text-[15px] leading-relaxed break-words"}>
                  <p className="text-[13px] text-muted">{shortTag(q.concept_tag)}</p>
                  <p className="mt-1 font-medium"><Bars text={q.question_text} /></p>
                  <p className="mt-2 text-green-800 font-semibold">정답 {q.answer}. <Bars text={optionsOf(q)[q.answer - 1]} /></p>
                  <p className="text-red-700">내 답 {mine}. <Bars text={optionsOf(q)[mine - 1]} /></p>
                  <p className="mt-2 whitespace-pre-wrap"><Bars text={q.explanation} /></p>
                </li>
              ))}
            </ul>
          )}
        </section>
        {links}
      </main>
    )
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      <header>
        <p className="text-[13px] font-semibold tracking-wide text-muted">전기기능장 필기</p>
        <h1 className="mt-1 text-[24px] sm:text-[28px] font-bold">60초 스피드 퀴즈</h1>
        <p className="mt-1 text-[15px] text-muted leading-relaxed">60초 동안 몇 문제나 맞힐 수 있을까요?</p>
      </header>
      <section className={CARD + " p-5"}>
        <ul className="space-y-1.5 text-[15px] leading-relaxed list-disc pl-5">
          <li>보기를 누르면 바로 다음 문제로 넘어갑니다. PC 에서는 숫자 1~4 로도 고릅니다.</li>
          <li>맞히면 100점, 연달아 맞히면 콤보 점수가 더 붙습니다.</li>
          <li>틀리면 {WRONG_POINTS}점이 깎이고, 정답을 잠깐 보여 줍니다.</li>
        </ul>
        {best > 0 && <p className="mt-4 text-[15px] font-semibold text-rust tabular">내 최고 기록 {best.toLocaleString("ko-KR")}점</p>}
        <button onClick={start} disabled={busy} className={BTN_MAIN + " w-full mt-5"}>{busy ? "불러오는 중..." : "시작"}</button>
        {err && <p role="alert" className="mt-3 text-[14px] text-red-700">{err}</p>}
      </section>
      <Rank ranking={ranking} note={null} />
      <p className="text-[13px] text-muted">AI가 새로 쓴 연습 문제이며 실제 시험 문제를 그대로 옮긴 것이 아닙니다. 계산 문제와 그림 문제는 나오지 않습니다.</p>
      {links}
    </main>
  )
}

function Rank({ ranking, note }: { ranking: Ranking | null; note: string | null }) {
  if (!ranking?.available) return null
  const { top, mine, loggedIn } = ranking
  return (
    <section className={CARD + " p-5"}>
      <h2 className="font-bold">이번 주 순위</h2>
      <p className="text-[13px] text-muted">회원마다 가장 높은 점수로 겨루고, 월요일 0시에 새로 시작합니다.</p>
      {top.length === 0 ? <p className="mt-3 text-[15px]">아직 기록이 없습니다. 첫 기록을 남겨 보세요.</p> : (
        <ol className="mt-3 text-[15px]">
          {top.map((r, i) => (
            <li key={i} className={"flex items-baseline gap-3 px-2 py-2 border-b border-line last:border-0 " + (r.me ? "bg-board font-bold" : "")}>
              <span className="w-7 tabular text-muted">{i + 1}</span>
              <span className="flex-1">{r.name}{r.me && " (나)"}</span>
              <span className="text-[13px] text-muted tabular">{r.correct}문제</span>
              <span className="w-20 text-right font-semibold tabular">{r.score.toLocaleString("ko-KR")}점</span>
            </li>
          ))}
        </ol>
      )}
      {mine && mine.rank > top.length && <p className="mt-3 text-[15px] font-semibold tabular">나는 {mine.rank}위, {mine.score.toLocaleString("ko-KR")}점</p>}
      {note && <p role="alert" className="mt-3 text-[14px] text-red-700">{note}</p>}
      {!loggedIn && <Link href="/login?next=/quiz/speed" className={BTN + " block mt-4"}>로그인하고 순위에 오르기</Link>}
    </section>
  )
}
