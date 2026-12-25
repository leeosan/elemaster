"use client"
import { useEffect, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { SIZE, keyOf, pickMix, wrongOf, type Marks } from "@/lib/pildap-mix"
import type { Item } from "../load"
import { Problem } from "../Picker"

// 필답 섞어 풀기(2026-12-25 사용자). 뽑은 문제를 하나씩 풀고, 답을 본 뒤 맞음·틀림을 스스로 표시한다. 뽑는 규칙은 lib/pildap-mix.ts.
//  - 문제마다 빈출 칸, 그림, 답과 풀이, 영상, 외울 것이 회차별 쪽과 똑같이 나온다.
//  - 기록은 먼저 이 브라우저에 적고, 회원이면 계정(/api/pildap/marks)에 저장한 뒤 브라우저에서 지운다.
//    그래서 로그인하기 전에 푼 것과 연결이 끊겨 못 보낸 것도 다음에 열 때 계정으로 간다.
//  - 푸는 중에는 주소 끝에 #now 가 붙는다: 뒤로 가기는 고르는 화면으로, 다른 쪽에 다녀오면 풀던 문제로 돌아온다.
type MixItem = Item & { what: string; calc: boolean; topics: { name: string; href: string }[] }
/** 뽑은 문제들과 표시한 것. at = 보고 있는 자리, null 이면 결과 화면 */
type Round = { qs: string[]; done: Record<string, boolean>; at: number | null }

const LS_MARKS = "elemaster_pildap_marks_v1", LS_ROUND = "elemaster_pildap_round_v1", NOW = "#now"
function readLocal<T extends object>(key: string): Partial<T> {
  try { return Object(JSON.parse(localStorage.getItem(key) ?? "{}")) } catch { return {} }
}
const writeLocal = (key: string, value: object) => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* 저장 공간 없음 */ } }
const readMarks = () => readLocal<Marks>(LS_MARKS) as Marks

/** 계정에 저장하고, 저장한 것은 이 브라우저에서 지운다 */
async function sendMarks(marks: Marks): Promise<boolean> {
  try {
    const r = await fetch("/api/pildap/marks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(marks), keepalive: true })
    if (!r.ok) return false
    writeLocal(LS_MARKS, Object.fromEntries(Object.entries(readMarks()).filter(([k, m]) => marks[k]?.at !== m.at)))
    return true
  } catch { return false }
}

const A = "font-semibold text-rust underline underline-offset-2"
const CARD = "rounded border border-line bg-paper"
const BIG = "rounded border px-5 py-3 text-left disabled:opacity-50"
const MAIN = "border-amp bg-amp enabled:hover:brightness-105", SUB = "border-wood enabled:hover:bg-paper"

const never = () => () => {}
/** 기록과 풀던 자리는 브라우저에만 있으므로, 서버가 만든 화면에는 누를 수 없는 단추만 둔다 */
export default function Mix({ items }: { items: MixItem[] }) {
  const ready = useSyncExternalStore(never, () => true, () => false)
  return ready ? <Room items={items} /> : <Choose items={items} marks={{}} />
}

function Room({ items }: { items: MixItem[] }) {
  const [marks, setMarks] = useState(readMarks)
  const [who, setWho] = useState<"member" | "guest" | "lost" | null>(null)   // null = 계정 기록을 읽는 중, lost = 못 읽음
  const [unsaved, setUnsaved] = useState(false)
  const [round, setRound] = useState<Round | null>(() => {
    const { qs, done = {}, at = 0 } = readLocal<Round>(LS_ROUND), known = Array.isArray(qs) ? qs.filter((k) => items.some((q) => keyOf(q) === k)) : []
    return known.length === 0 ? null : { qs: known, done, at: at === null ? null : Math.min(at, known.length - 1) }
  })
  const [on, setOn] = useState(() => location.hash === NOW)

  useEffect(() => {
    const back = () => setOn(location.hash === NOW)
    window.addEventListener("popstate", back)
    return () => window.removeEventListener("popstate", back)
  }, [])

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch("/api/pildap/marks", { cache: "no-store" }), body = (await r.json()) as { member?: boolean; marks?: Marks }
        if (!r.ok) throw new Error(String(r.status))
        if (!body.member) return setWho("guest")
        // 이 브라우저에 남은 것 가운데 계정 것보다 나중에 표시한 것만 더하고, 계정으로 보낸다
        const mine = body.marks ?? {}, late = Object.fromEntries(Object.entries(readMarks()).filter(([k, m]) => !(mine[k]?.at >= m.at)))
        setMarks({ ...mine, ...late })
        setWho("member")
        writeLocal(LS_MARKS, late)
        if (Object.keys(late).length > 0) setUnsaved(!(await sendMarks(late)))
      } catch { setWho("lost") }
    })()
  }, [])

  const change = (next: Round) => { setRound(next); writeLocal(LS_ROUND, next) }
  function start(list: MixItem[]) {
    change({ qs: list.map(keyOf), done: {}, at: 0 })
    if (!on) window.history.pushState(null, "", NOW)
    setOn(true)
  }
  function stop() {
    window.history.replaceState(null, "", location.pathname)
    setOn(false)
    window.scrollTo({ top: 0 })
  }
  function mark(ok: boolean) {
    if (!round || round.at === null) return
    const k = round.qs[round.at], m = { ok, at: Date.now() }, wait = { ...readMarks(), [k]: m }
    setMarks((p) => ({ ...p, [k]: m }))
    writeLocal(LS_MARKS, wait)
    if (who === "member") sendMarks(wait).then((saved) => setUnsaved(!saved))
    const done = { ...round.done, [k]: ok }
    change({ ...round, done, at: nextOf(round.qs, done, round.at) })
  }

  if (!on || !round) return (
    <Choose items={items} marks={marks} round={round} onStart={start}
      onResume={() => { window.history.pushState(null, "", NOW); setOn(true) }}
      note={who === "member" ? (unsaved ? <Unsaved /> : "기록은 내 계정에 저장됩니다.")
        : who === "guest" ? <>기록은 이 브라우저에 저장됩니다. <Link href="/login?next=/pildap/mix" className={A}>로그인</Link>하면 계정에 저장됩니다.</>
        : who === "lost" ? "계정의 기록을 불러오지 못했습니다. 지금 푸는 것은 이 브라우저에 적어 두고 다음에 저장합니다." : undefined} />
  )

  const by = new Map(items.map((q) => [keyOf(q), q])), { qs, done, at } = round
  const q = at === null ? undefined : by.get(qs[at]), wrong = qs.filter((k) => done[k] === false)
  return (
    <>
      <div className="mt-3 flex items-center justify-between gap-3 text-[15px]">
        <p className="tabular">{qs.length}문제 가운데 {Object.keys(done).length}문제 풀었습니다.</p>
        <button type="button" onClick={stop} className="min-h-11 text-muted underline underline-offset-2 hover:text-ink">{q ? "그만 풀기" : "처음으로"}</button>
      </div>
      <nav aria-label="뽑은 문제" className="mt-1 grid grid-cols-10 gap-1 sm:gap-2">
        {qs.map((k, i) => (
          <button key={k} type="button" onClick={() => change({ ...round, at: i })} aria-current={i === at ? "step" : undefined}
            aria-label={`${i + 1}번째 문제${k in done ? (done[k] ? ", 맞음" : ", 틀림") : ""}`}
            className={`flex min-h-12 flex-col items-center justify-center rounded border leading-tight tabular hover:border-wood ${i === at ? "border-wood ring-2 ring-wood" : "border-line"} ${k in done ? (done[k] ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700") : "bg-paper"}`}>
            <b className="text-[15px]">{i + 1}</b><span aria-hidden className="h-4 text-[13px] leading-4">{k in done ? (done[k] ? "○" : "×") : ""}</span>
          </button>
        ))}
      </nav>
      {unsaved && <p role="status" className="mt-2 text-[14px] text-red-700"><Unsaved /></p>}
      {q ? (
        <article key={qs[at!]} className={`${CARD} mt-4 p-4 text-[16px] leading-[1.75] break-words sm:p-5`}>
          <h2 ref={toTop} tabIndex={-1} style={{ outline: "none" }} className="mb-2 scroll-mt-48 text-[20px] font-bold leading-snug">{q.r}회 {q.n}번</h2>
          <Problem item={q}>
            <p className="mt-4 text-[15px]">외울 것: {q.topics.map((t, i) => <span key={t.href}>{i > 0 && ", "}<Link href={t.href} prefetch={false} className={A}>{t.name}</Link></span>)}</p>
            <div role="group" aria-label="맞았는지 표시" className="mt-5 rounded bg-board p-3">
              <p className="text-[15px]">내 답과 견주어 보고 표시하세요. 표시하면 다음 문제로 넘어갑니다.</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {[true, false].map((ok) => (
                  <button key={String(ok)} type="button" onClick={() => mark(ok)} aria-pressed={done[qs[at!]] === ok}
                    className={`min-h-13 rounded border-2 text-[17px] font-bold ${ok ? "border-green-700 text-green-800" : "border-red-600 text-red-700"} ${done[qs[at!]] === ok ? (ok ? "bg-green-50" : "bg-red-50") : "bg-paper"} hover:brightness-95`}>
                    <span aria-hidden>{ok ? "○" : "×"}</span> {ok ? "맞음" : "틀림"}
                  </button>
                ))}
              </div>
            </div>
          </Problem>
        </article>
      ) : (
        <section className={`${CARD} mt-4 p-5`} aria-labelledby="mix-end">
          <h2 id="mix-end" ref={toTop} tabIndex={-1} style={{ outline: "none" }} className="scroll-mt-48 text-[22px] font-bold">{qs.length}문제 가운데 {qs.length - wrong.length}문제 맞음</h2>
          <div className="mt-4 flex flex-wrap gap-3 text-[16px] font-bold">
            {wrong.length > 0 && <button type="button" onClick={() => start(wrong.flatMap((k) => by.get(k) ?? []))} className={`${BIG} ${MAIN}`}>틀린 {wrong.length}문제 다시 풀기</button>}
            <button type="button" onClick={() => start(pickMix(items, marks))} className={`${BIG} ${wrong.length > 0 ? SUB : MAIN}`}>새로 {SIZE}문제 풀기</button>
          </div>
          <ul className="mt-5 divide-y divide-line border-y border-line text-[16px]">
            {qs.map((k, i) => {
              const x = by.get(k)!
              return (
                <li key={k} className="flex gap-3 py-3 leading-snug">
                  <b className={`w-4 shrink-0 text-center ${done[k] ? "text-green-800" : "text-red-700"}`}><span aria-hidden>{done[k] ? "○" : "×"}</span><span className="sr-only">{done[k] ? "맞음" : "틀림"}</span></b>
                  <div className="min-w-0">
                    <button type="button" onClick={() => change({ ...round, at: i })} className={`${A} tabular`}>{x.r}회 {x.n}번</button> {x.what}
                    {!done[k] && <p className="mt-1 text-[15px]">외울 것: {x.topics.map((t, j) => <span key={t.href}>{j > 0 && ", "}<Link href={t.href} prefetch={false} className={A}>{t.name}</Link></span>)}</p>}
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </>
  )
}

/** 다음에 보여 줄 자리: 뒤쪽부터 한 바퀴 돌며 표시하지 않은 문제. 다 했으면 null(결과) */
function nextOf(qs: string[], done: Record<string, boolean>, at: number): number | null {
  const i = [...qs.keys()].map((d) => (at + 1 + d) % qs.length).find((j) => !(qs[j] in done))
  return i ?? null
}
/** 새 문제나 결과가 나오면 그 머리글로 화면과 초점을 옮긴다 */
const toTop = (el: HTMLElement | null) => { el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: "start" }) }

const Unsaved = () => <>계정에 연결하지 못해 기록을 이 브라우저에 적어 두었습니다. 다음에 이 화면을 열 때 다시 저장합니다.</>

function Choose({ items, marks, round = null, note = "기록을 불러오는 중입니다.", onStart, onResume }: {
  items: MixItem[]; marks: Marks; round?: Round | null; note?: React.ReactNode; onStart?: (list: MixItem[]) => void; onResume?: () => void
}) {
  const calc = items.filter((q) => q.calc), wrong = wrongOf(items, marks), seen = items.flatMap((q) => marks[keyOf(q)] ?? [])
  const left = round ? round.qs.filter((k) => !(k in round.done)).length : 0
  const choices: [title: string, note: string, list: () => MixItem[], off?: boolean][] = [
    [`${SIZE}문제 풀기`, "시험에 나온 비율대로 뽑습니다. 많이 나온 유형일수록 자주 나오고, 같은 유형은 한 번에 하나만 나옵니다.", () => pickMix(items, marks)],
    [`계산문제만 ${SIZE}문제`, `계산하거나 식을 쓰는 ${calc.length}문제에서 같은 방법으로 뽑습니다.`, () => pickMix(calc, marks)],
    ["틀린 문제 다시 풀기", wrong.length > 0 ? `틀림으로 표시한 문제가 ${wrong.length}개 있습니다.${wrong.length > SIZE ? ` 오래된 것부터 ${SIZE}문제를 풉니다.` : ""} 맞음으로 바꾸면 빠집니다.` : "틀림으로 표시한 문제가 여기에 모입니다.", () => wrong.slice(0, SIZE), wrong.length === 0],
  ]
  return (
    <>
      <p className="mt-2 text-[16px] leading-relaxed">{items[0]?.r}~{items.at(-1)?.r}회 {items.length}문제에서 {SIZE}문제를 뽑아 하나씩 풉니다. 종이에 풀고 답을 본 뒤 맞음이나 틀림을 표시하세요.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {round && left > 0 && (
          <button type="button" onClick={onResume} className={`${BIG} ${MAIN} sm:col-span-3`}>
            <b className="block text-[18px]">이어서 풀기</b><span className="text-[15px]">뽑아 둔 {round.qs.length}문제 가운데 {left}문제가 남았습니다.</span>
          </button>
        )}
        {choices.map(([title, text, list, off], i) => (
          <button key={title} type="button" disabled={!onStart || off} onClick={() => onStart?.(list())} className={`${BIG} flex flex-col ${i === 0 && left === 0 ? MAIN : SUB}`}>
            <b className="text-[18px]">{title}</b><span className="mt-0.5 text-[15px] leading-snug">{text}</span>
          </button>
        ))}
      </div>
      <section aria-labelledby="mix-log" className={`${CARD} mt-6 p-4`}>
        <h2 id="mix-log" className="text-[17px] font-bold">내 기록</h2>
        <p className="mt-1 text-[16px] tabular">{seen.length === 0 ? "아직 푼 문제가 없습니다." : `${items.length}문제 가운데 ${seen.length}문제를 풀어 ${seen.filter((m) => m.ok).length}문제를 맞혔습니다.`}</p>
        <p className="mt-1 text-[14px] text-muted">{note}</p>
      </section>
    </>
  )
}
