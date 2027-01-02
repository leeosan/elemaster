"use client"
import React, { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import Bars from "@/app/components/Bars"
import { splitQuestion } from "@/lib/question-image"
import { shortTag } from "@/lib/concept-tag"
import type { QuizQuestion } from "@/lib/quiz-server"
import {
  BATCH, GRADE_LABEL, KNOW_DAYS, cleanRecord, freqLabel, pickBatch, progress, schedule,
  type Grade, type Kind, type PoolItem, type QuizRecord, type TopicCount, type YearSpan,
} from "@/lib/quiz"

// 빈출 퀴즈 (2026-12-22, 작업 3). 한 문제씩: 문제·보기 → 보기 고르기 또는 [답 보기] → 정답·풀이 → [모름][애매][알았음].
// 5문제가 끝나면 맞은 수·틀린 문제 → [다음 5문제]. 고르는 규칙·복습 간격은 src/lib/quiz.ts, 자료는 /api/quiz/*.
// 기록: 로그인 = 계정(/api/quiz/records, 표가 아직 없으면 브라우저), 비로그인 = 이 브라우저(localStorage).

type Pool = { items: PoolItem[]; topics: TopicCount[]; span: YearSpan; preview: boolean; canPreview: boolean }
type Store = { mode: "server" | "local"; loggedIn: boolean; records: Map<number, QuizRecord> }
type Batch = { ids: number[]; kinds: Kind[]; questions: QuizQuestion[] }
type Answer = { chosen?: number; revealed: boolean }

const LS_RECORDS = "elemaster_quiz_records_v1", LS_SUBJECT = "elemaster_quiz_subject"
const SUBJECTS = ["전기이론", "전기기기", "전력전자", "송배전공학", "전기설비", "디지털공학", "공업경영"]
const NUMS = [1, 2, 3, 4] as const
const KIND_LABEL: Record<Kind, string> = { review: "복습", new: "새 문제", extra: "복습", old: "다시 보기" }
const CARD = "bg-paper border border-line rounded"
const BTN = "px-4 py-2.5 rounded border border-wood text-ink font-semibold hover:bg-board disabled:opacity-40"
const BTN_MAIN = "px-4 py-2.5 rounded bg-wood text-onwood font-semibold hover:brightness-125 disabled:opacity-40"
const opt = (q: QuizQuestion, n: number) => q[`option_${n}` as "option_1"]

function readLocal(): Map<number, QuizRecord> {
  try {
    const raw = JSON.parse(localStorage.getItem(LS_RECORDS) ?? "[]")
    return new Map((Array.isArray(raw) ? raw : []).map(cleanRecord).filter((r): r is QuizRecord => !!r).map((r) => [r.question_id, r]))
  } catch { return new Map() }
}
const writeLocal = (m: Map<number, QuizRecord>) => { try { localStorage.setItem(LS_RECORDS, JSON.stringify([...m.values()])) } catch { /* 저장 공간 없음 */ } }

async function getJson<T>(url: string, init?: RequestInit): Promise<{ status: number; body: T | null }> {
  const r = await fetch(url, { cache: "no-store", ...init })
  return { status: r.status, body: (await r.json().catch(() => null)) as T | null }
}
const errText = (e: unknown) => (e instanceof TypeError ? "서버에 연결하지 못했습니다" : e instanceof Error ? e.message : String(e))

export default function Quiz() {
  const [subject, setSubject] = useState("")
  const [focus, setFocus] = useState<number[] | null>(null)   // 필수개념(/concepts)에서 넘어온 개념만
  const [preview, setPreview] = useState(false)
  const [pool, setPool] = useState<Pool | null>(null)
  const [store, setStore] = useState<Store | null>(null)
  const [batch, setBatch] = useState<Batch | null>(null)
  const [at, setAt] = useState(0)
  const [answers, setAnswers] = useState<Record<number, Answer>>({})
  const [grades, setGrades] = useState<Record<number, Grade>>({})
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [saveNote, setSaveNote] = useState<string | null>(null)

  // 과목 기억
  useEffect(() => {
    const s = localStorage.getItem(LS_SUBJECT); if (s && SUBJECTS.includes(s)) setSubject(s)
    const ids = (new URLSearchParams(window.location.search).get("topics") ?? "").split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0)
    if (ids.length > 0) setFocus(ids.slice(0, 20))
  }, [])
  // 문제 목록(관리자 미리 보기면 비공개 포함)
  const loadPool = useCallback(async () => {
    setErr(null); setPool(null)
    try {
      const { status, body } = await getJson<Pool & { error?: string }>(`/api/quiz/pool${preview ? "?preview=1" : ""}`)
      if (status !== 200 || !body) throw new Error(body?.error ?? `서버 응답 ${status}`)
      setPool(body)
    } catch (e) { setErr("문제 목록을 불러오지 못했습니다: " + errText(e)) }
  }, [preview])
  useEffect(() => { loadPool() }, [loadPool])
  // 기록: 로그인이면 계정, 아니면(또는 표가 아직 없으면) 브라우저
  useEffect(() => {
    (async () => {
      try {
        const { status, body } = await getJson<{ available: boolean; records: QuizRecord[] }>("/api/quiz/records")
        if (status === 200 && body?.available) { setStore({ mode: "server", loggedIn: true, records: new Map(body.records.map(cleanRecord).filter((r): r is QuizRecord => !!r).map((r) => [r.question_id, r])) }); return }
        setStore({ mode: "local", loggedIn: status === 200, records: readLocal() })
      } catch { setStore({ mode: "local", loggedIn: false, records: readLocal() }) }
    })()
  }, [])

  const counts = useMemo(() => new Map((pool?.topics ?? []).map((t) => [t.id, t.count])), [pool])
  const topicOf = useMemo(() => new Map((pool?.topics ?? []).map((t) => [t.id, t])), [pool])
  const items = useMemo(() => (pool?.items ?? []).filter((x) => (focus ? x.topic_id !== null && focus.includes(x.topic_id) : !subject || x.subject === subject)), [pool, subject, focus])

  const start = useCallback(async () => {
    if (!pool || !store) return
    setBusy(true); setErr(null)
    try {
      const { ids, kinds } = pickBatch({ pool: items, counts, records: store.records, now: Date.now() })
      if (ids.length === 0) { setBatch({ ids: [], kinds: [], questions: [] }); return }
      const { status, body } = await getJson<{ questions: QuizQuestion[]; error?: string }>(`/api/quiz/questions?ids=${ids.join(",")}${pool.preview ? "&preview=1" : ""}`)
      if (status !== 200 || !body) throw new Error(body?.error ?? `서버 응답 ${status}`)
      const got = new Map(body.questions.map((q) => [q.id, q])), keep = ids.map((id, i) => ({ id, k: kinds[i], q: got.get(id) })).filter((x) => x.q)
      setBatch({ ids: keep.map((x) => x.id), kinds: keep.map((x) => x.k), questions: keep.map((x) => x.q!) })
      setAt(0); setAnswers({}); setGrades({}); setSaveNote(null)
      window.scrollTo({ top: 0 })
    } catch (e) { setErr("문제를 불러오지 못했습니다: " + errText(e)) }
    finally { setBusy(false) }
  }, [pool, store, items, counts])
  // 처음·과목을 바꾸면 새 묶음
  useEffect(() => { if (pool && store) start() }, [pool, store === null, subject, focus]) // eslint-disable-line react-hooks/exhaustive-deps

  const clearFocus = () => { setFocus(null); setBatch(null); window.history.replaceState(null, "", "/quiz") }
  const changeSubject = (s: string) => { if (focus) clearFocus(); setSubject(s); localStorage.setItem(LS_SUBJECT, s); setBatch(null) }

  const grade = async (q: QuizQuestion, g: Grade) => {
    if (!store) return
    const a = answers[q.id], correct = a?.chosen !== undefined ? a.chosen === q.answer : false
    let rec = schedule(store.records.get(q.id), q.id, g, correct, Date.now()), note: string | null = null
    if (store.mode === "server") {
      setBusy(true)
      try {
        const { status, body } = await getJson<{ available?: boolean; record?: QuizRecord; error?: string }>("/api/quiz/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question_id: q.id, grade: g, correct }) })
        if (status === 200 && body?.record) rec = cleanRecord(body.record) ?? rec
        else note = "계정에 기록하지 못해 이 브라우저에만 적었습니다" + (body?.error ? `: ${body.error}` : "")
      } catch { note = "계정에 기록하지 못해 이 브라우저에만 적었습니다(연결 끊김)" }
      finally { setBusy(false) }
    }
    const next = new Map(store.records); next.set(q.id, rec)
    if (store.mode === "local" || note) { const local = readLocal(); local.set(q.id, rec); writeLocal(local) }
    setStore({ ...store, records: next }); setSaveNote(note)
    setGrades((p) => ({ ...p, [q.id]: g })); setAt((i) => i + 1)
    window.scrollTo({ top: 0 })
  }

  const left = pool && store ? progress(items, store.records, Date.now()) : null
  const head = (
    <header className="space-y-3">
      <div>
        <p className="text-[13px] font-semibold tracking-wide text-muted">전기기능장 필기</p>
        <h1 className="mt-1 text-[24px] sm:text-[28px] font-bold">빈출 퀴즈</h1>
        <p className="mt-1 text-[14px] text-muted leading-relaxed">
          최근 기출에 자주 나온 개념일수록 자주 나옵니다. AI가 새로 쓴 연습 문제이며 실제 시험 문제를 그대로 옮긴 것이 아닙니다.
        </p>
        <p className="mt-1 text-[14px]">가볍게 겨루어 보려면 <Link href="/quiz/speed" className="text-rust underline">60초 스피드 퀴즈</Link></p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <select value={focus ? "" : subject} onChange={(e) => changeSubject(e.target.value)} disabled={busy} aria-label="과목" className="border border-line bg-paper rounded px-3 py-2 text-[15px]">
          <option value="">전체 과목</option>
          {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        {pool?.canPreview && (
          <label className="text-[13px] flex items-center gap-1.5 text-muted"><input type="checkbox" checked={preview} onChange={(e) => { setPreview(e.target.checked); setBatch(null) }} />비공개 문제로 미리 보기(관리자)</label>
        )}
      </div>
      {focus && (
        <p className="text-[14px]">
          <b>필수개념에서 고른 주제만</b> 나옵니다{pool && ": " + focus.map((id) => topicOf.get(id)?.topic).filter(Boolean).join(", ")}.{" "}
          <Link href="/concepts" className="text-rust underline">필수개념으로</Link>{" · "}
          <button onClick={clearFocus} disabled={busy} className="text-rust underline">모든 개념 풀기</button>
        </p>
      )}
      {left && store && (
        <p className="text-[13px] text-muted">
          <span className="tabular">복습할 문제 {left.due} · 새 문제 {left.fresh} / {left.total}</span>
          {" · "}{store.mode === "server" ? "기록은 내 계정에 저장" : store.loggedIn ? "기록은 이 브라우저에 저장(계정 저장 준비 중)" : <>기록은 이 브라우저에 저장 · <Link href="/login?next=/quiz" className="text-rust underline">로그인</Link>하면 계정에</>}
          {pool?.preview && <b className="text-amber-700"> · 미리 보기(비공개 포함)</b>}
        </p>
      )}
    </header>
  )

  const wrap = (body: React.ReactNode) => <main className="max-w-2xl mx-auto px-4 py-6 space-y-5">{head}{body}</main>

  if (err) return wrap(
    <div role="alert" className={CARD + " p-6 text-center"}>
      <p className="text-red-700 mb-4 break-words">{err}</p>
      <button onClick={() => (pool ? start() : loadPool())} className={BTN}>다시 시도</button>
    </div>,
  )
  if (!pool || !store || !batch) return wrap(<p className="py-16 text-center text-muted">불러오는 중...</p>)
  if (batch.questions.length === 0) return wrap(
    <div className={CARD + " p-6 text-[15px]"}>
      <p className="font-semibold">{focus ? "이 주제의 문제는 준비 중입니다." : subject ? `${subject} 문제는 준비 중입니다.` : "빈출 퀴즈 문제를 준비하고 있습니다."}</p>
      <p className="mt-1 text-muted">검토가 끝난 문제부터 올립니다. 그동안 <Link href="/cbt/past?exam=1" className="text-rust underline">과년도 기출</Link>을 풀어 보세요.</p>
    </div>,
  )

  if (at >= batch.questions.length) return wrap(<Summary batch={batch} answers={answers} grades={grades} busy={busy} note={saveNote} onNext={start} />)

  const q = batch.questions[at], a = answers[q.id] ?? { revealed: false }, open = a.revealed || a.chosen !== undefined
  const t = q.topic_id ? topicOf.get(q.topic_id) : undefined, prev = store.records.get(q.id)
  const knowDays = KNOW_DAYS[Math.min((prev?.grade === "know" ? prev.step : 0) + 1, KNOW_DAYS.length) - 1]
  const { text, image } = splitQuestion(q.question_text)
  return wrap(
    <>
      <article className={CARD + " p-5"} aria-label={`${at + 1}번째 문제`}>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted">
          <b className="text-ink tabular">{at + 1} / {batch.questions.length}</b>
          <span className={"px-2 py-0.5 rounded-full border " + (batch.kinds[at] === "new" ? "border-line" : "border-amber-600 text-amber-800")}>{KIND_LABEL[batch.kinds[at]]}</span>
          <span>{q.subject}</span>
        </div>
        <p className="mt-2 text-[13px] text-muted break-words">
          {shortTag(q.concept_tag)}{t && <> · <b className="text-rust tabular">{freqLabel(t.count, pool.span)}</b></>}
        </p>
        <p className="mt-3 text-[16px] font-medium leading-relaxed whitespace-pre-wrap break-words"><Bars text={text} /></p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {image && <img src={image.src} alt={image.alt} className="mt-3 max-w-full max-h-80 bg-[#fff] border border-line rounded p-2" />}
      </article>

      <div className="space-y-2.5">
        {NUMS.map((n) => {
          const look = !open ? "border-line bg-paper hover:border-wood"
            : n === q.answer ? "border-green-700 bg-green-50 text-green-800 font-semibold" : n === a.chosen ? "border-red-600 bg-red-50 text-red-700" : "border-line bg-paper text-muted"
          return (
            <button key={n} onClick={() => setAnswers((p) => ({ ...p, [q.id]: { chosen: n, revealed: true } }))} disabled={open} aria-pressed={a.chosen === n}
              className={"block w-full text-left px-4 py-3.5 rounded border-2 text-[15px] break-words " + look}>
              {n}. <Bars text={opt(q, n)} />{open && n === q.answer ? " (정답)" : open && n === a.chosen ? " (내 답)" : ""}
            </button>
          )
        })}
      </div>

      {!open ? (
        <button onClick={() => setAnswers((p) => ({ ...p, [q.id]: { revealed: true } }))} className={BTN + " w-full"}>답 보기</button>
      ) : (
        <>
          <div className={CARD + " p-4 text-[15px] leading-relaxed"} aria-live="polite">
            <p className={"font-bold mb-1 " + (a.chosen === q.answer ? "text-green-800" : "text-red-700")}>
              {a.chosen === undefined ? `정답은 ${q.answer}번입니다` : a.chosen === q.answer ? "맞았습니다" : `틀렸습니다. 정답은 ${q.answer}번입니다`}
            </p>
            <p className="text-[13px] text-muted">풀이</p>
            <p className="mt-1 whitespace-pre-wrap break-words"><Bars text={q.explanation} /></p>
          </div>
          <div>
            <p className="text-[13px] text-muted mb-2">이 개념을 얼마나 알았나요? 고르면 다음 문제로 넘어갑니다.</p>
            <div className="grid grid-cols-3 gap-2" role="group" aria-label="얼마나 알았는지">
              {(["dont", "vague", "know"] as Grade[]).map((g) => (
                <button key={g} onClick={() => grade(q, g)} disabled={busy}
                  className={(g === "know" ? BTN_MAIN : BTN) + " flex flex-col items-center py-3"}>
                  <span>{GRADE_LABEL[g]}</span>
                  <span className={"text-[12px] font-normal " + (g === "know" ? "opacity-80" : "text-muted")}>{g === "dont" ? "다음 묶음" : g === "vague" ? "1일 뒤" : `${knowDays}일 뒤`}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
      {saveNote && <p role="alert" className="text-[13px] text-red-700">{saveNote}</p>}
    </>,
  )
}

function Summary({ batch, answers, grades, busy, note, onNext }: {
  batch: Batch; answers: Record<number, Answer>; grades: Record<number, Grade>; busy: boolean; note: string | null; onNext: () => void
}) {
  const right = batch.questions.filter((q) => answers[q.id]?.chosen === q.answer).length
  const wrong = batch.questions.filter((q) => answers[q.id]?.chosen !== q.answer)
  return (
    <>
      <section className={CARD + " p-6"}>
        <h2 className="font-bold">이번 묶음 결과</h2>
        <p className="mt-2 text-[32px] font-bold tabular leading-none">{right} / {batch.questions.length}</p>
        <p className="mt-2 text-[15px]"><span className="tabular">{batch.questions.length}문제 가운데 {right}문제</span> 맞음</p>
        <button onClick={onNext} disabled={busy} className={BTN_MAIN + " w-full mt-5"}>{busy ? "불러오는 중..." : `다음 ${BATCH}문제`}</button>
        {note && <p role="alert" className="mt-3 text-[13px] text-red-700">{note}</p>}
      </section>
      <section>
        <h2 className="font-bold">틀린 문제</h2>
        {wrong.length === 0 ? <p className="mt-2 text-muted">틀린 문제가 없습니다.</p> : (
          <ul className="mt-3 space-y-2">
            {wrong.map((q) => {
              const a = answers[q.id]
              return (
                <li key={q.id} className={CARD + " p-4 text-[15px] break-words"}>
                  <p><Bars text={splitQuestion(q.question_text).text} /></p>
                  <p className="mt-2 text-green-800 font-semibold">정답 {q.answer}. <Bars text={opt(q, q.answer)} /></p>
                  <p className="text-red-700">{a?.chosen ? <>내 답 {a.chosen}. <Bars text={opt(q, a.chosen)} /></> : "답 보기만 함"}</p>
                  {grades[q.id] && <p className="mt-1 text-[13px] text-muted">표시: {GRADE_LABEL[grades[q.id]]}</p>}
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </>
  )
}
