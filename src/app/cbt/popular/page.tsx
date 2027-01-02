"use client"
import { Suspense, useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { createClient } from "@/lib/supabase"
import { ADMIN_EMAIL } from "@/lib/admin"
import { withNext } from "@/lib/next-path"
import { RECENT_HIDDEN_TEXT } from "@/lib/public-questions"
import type { CbtType } from "@/lib/cbt-types"
import Bars from "@/app/components/Bars"
import { OptionText, QuestionImage } from "@/app/components/ExamText"
import { OftenBadge } from "@/app/pildap/Often"
import RelatedMedia from "../RelatedMedia"
import PrincipleLink from "@/app/components/PrincipleLink"
import { markSeen } from "@/lib/seen-questions"
import { Rounds, loadTypes, typeId } from "../Often"

// 최다출제 (2026-12-25): 많이 나온 유형 차례. 누르면 그 유형의 기출을 그 자리에서 푼다. 묶음은 lib/cbt-types.ts.
//  - 전에는 문제 글이 똑같은 것만 세어, 숫자나 표현만 바뀐 문제가 빠졌다.
//  - 펼친 유형은 주소의 ?type= 에 둔다(문제 화면의 [같은 유형 더 풀기]가 이리로 온다).
//  - 문제는 본인 권한(RLS)으로 읽는다: 회원은 2018년까지, 관리자는 전체.

type Row = {
  id: number; round: number; question_number: number; question_text: string
  option_1: string; option_2: string; option_3: string; option_4: string; answer: number; explanation: string | null; image_url: string | null
}
const COLS = "id, round, question_number, question_text, option_1, option_2, option_3, option_4, answer, explanation, image_url"
const NUMS = [1, 2, 3, 4] as const
const option = (q: Row, n: number) => q[`option_${n as (typeof NUMS)[number]}`]

const SUBJECTS = ["전체", "전기이론", "전기기기", "전기설비", "전력전자", "송배전공학", "디지털공학", "공업경영"]
const BANDS = [["10회 이상", 10, 99], ["5~9회", 5, 9], ["3~4회", 3, 4], ["2회", 2, 2]] as const

const A = "font-semibold text-rust underline underline-offset-2"
const BTN = "min-h-11 rounded border border-wood px-4 font-semibold hover:bg-board disabled:opacity-50"
const chip = (on: boolean) => `min-h-11 rounded border px-3 text-[15px] font-semibold ${on ? "border-wood bg-wood text-onwood" : "border-line bg-paper hover:border-wood"}`

const intoView = (el: HTMLElement | null) => { el?.scrollIntoView({ block: "nearest" }) }
const setOpen = (t: CbtType | null) => window.history.replaceState(null, "", t ? `/cbt/popular?type=${typeId(t)}` : "/cbt/popular")

export default function PopularPage() {
  return <Suspense><Popular /></Suspense>
}

function Popular() {
  const router = useRouter()
  const asked = Number(useSearchParams().get("type"))
  const [admin, setAdmin] = useState(false)
  const [types, setTypes] = useState<CbtType[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [picked, setPicked] = useState<string | null>(null)   // 고른 과목

  const load = useCallback(() => { loadTypes().then((t) => { setTypes(t); setFailed(false) }).catch(() => setFailed(true)) }, [])
  useEffect(() => {
    createClient().auth.getUser().then(({ data: { user } }) => {
      if (!user) { router.replace(withNext("/login", location.pathname + location.search)); return }
      setAdmin(user.email === ADMIN_EMAIL)
      load()
    })
  }, [router, load])

  const open = types?.find((t) => typeId(t) === asked)
  const subject = picked ?? open?.subject ?? "전체"
  const list = (types ?? []).filter((t) => (subject === "전체" || t.subject === subject) && (admin || t.ids.length > 0)).sort((a, b) => b.rounds.length - a.rounds.length)

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/cbt" className="text-[14px] text-rust underline">필기 CBT</Link>
      <h1 className="mt-2 text-[26px] font-bold sm:text-[30px]">최다출제 유형</h1>
      <p className="mt-2 text-[16px] leading-relaxed">
        40~78회(2006~2025년) 기출에서 같은 것을 묻는 문제를 한 유형으로 묶어 많이 나온 차례로 놓았습니다. 유형을 누르면 기출 문제를 풀 수 있습니다.
      </p>
      <p className="mt-1 text-[14px] leading-relaxed text-muted">
        {admin ? "관리자에게는 2019년 이후 문제도 함께 보입니다." : <>{RECENT_HIDDEN_TEXT} 65회부터는 나온 회차만 셌고, 비슷한 새 문제는 <Link href="/ai-cbt" className="text-rust underline">최신 AI 복원문제</Link>에 있습니다.</>}
      </p>
      <div role="group" aria-label="과목" className="mt-4 flex flex-wrap gap-2">
        {SUBJECTS.map((s) => <button key={s} type="button" aria-pressed={s === subject} onClick={() => { setPicked(s); setOpen(null) }} className={chip(s === subject)}>{s}</button>)}
      </div>
      {failed ? (
        <div role="alert" className="py-16 text-center"><p className="mb-4 text-red-700">유형을 불러오지 못했습니다.</p><button type="button" onClick={load} className={BTN}>다시 시도</button></div>
      ) : !types ? <p className="py-16 text-center text-muted">불러오는 중...</p> : BANDS.map(([name, min, max]) => {
        const rows = list.filter((t) => t.rounds.length >= min && t.rounds.length <= max)
        return rows.length > 0 && (
          <section key={name} className="mt-8" aria-label={`${name} 나온 유형`}>
            <h2 className="border-b-2 border-wood pb-2 text-[20px] font-bold">{name} 나온 유형 <span className="text-[15px] font-normal text-muted tabular">{rows.length}개</span></h2>
            <ul className="mt-3 space-y-2">
              {rows.map((t) => {
                const on = t === open
                return (
                  <li key={t.name} className={`rounded border bg-paper ${on ? "border-wood" : "border-line"}`}>
                    <button type="button" ref={on ? intoView : undefined} aria-expanded={on} onClick={() => { setPicked(subject); setOpen(on ? null : t) }}
                      className="flex w-full scroll-mt-20 scroll-mb-[45vh] items-start gap-3 rounded px-4 py-3 text-left hover:bg-blue-50">
                      <span className="min-w-0 flex-1">
                        <span className="block text-[17px] font-semibold leading-snug">{t.name}</span>
                        <span className="mt-1 block text-[14px] text-muted">{subject === "전체" && `${t.subject} · `}<Rounds type={t} /></span>
                      </span>
                      <OftenBadge n={t.rounds.length} />
                    </button>
                    {on && <TypeBody type={t} ids={admin ? [...t.recent, ...t.ids] : t.ids} />}
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
      <p className="mt-6 text-[14px] leading-relaxed text-muted">한 회차에 같은 유형이 두 문제 나온 것은 한 번으로 셌습니다.</p>
    </main>
  )
}

const squash = (s: string) => s.replace(/[\s.,?]/g, "")
/** 글과 정답이 똑같은 문제는 하나로 묶는다(그림이 있으면 그림이 다를 수 있어 그대로 둔다). 여러 번 나온 것부터, 다음은 최근 것부터. */
function group(rows: Row[]): Row[][] {
  const by = new Map<string, Row[]>()
  for (const q of [...rows].sort((a, b) => b.round - a.round || a.question_number - b.question_number)) {
    const drawn = q.image_url || [q.question_text, ...NUMS.map((n) => option(q, n))].some((s) => s?.includes("!["))
    const key = drawn ? String(q.id) : `${squash(q.question_text)}|${squash(option(q, q.answer) ?? "")}`
    by.set(key, [...(by.get(key) ?? []), q])
  }
  return [...by.values()].sort((a, b) => b.length - a.length || b[0].round - a[0].round)
}

/** 펼친 유형: 외울 곳과 기출 문제들 */
function TypeBody({ type, ids }: { type: CbtType; ids: number[] }) {
  const [groups, setGroups] = useState<Row[][] | null>(null)
  const [failed, setFailed] = useState(false)
  const [at, setAt] = useState(0)
  const chips = useRef<(HTMLButtonElement | null)[]>([])
  const key = ids.join(",")

  const load = useCallback(() => {
    createClient().from("questions").select(COLS).in("id", key.split(",")).eq("is_deprecated", false).then(({ data, error }) => {
      setFailed(!!error)
      if (!error) setGroups(group(data as Row[]))
    })
  }, [key])
  useEffect(load, [load])

  return (
    <div className="border-t border-line px-4 pb-4 pt-3 text-[15px]">
      {type.place && (
        <ul className="mb-3 flex flex-wrap gap-x-4">
          <li className="py-1"><span className="text-muted">필수개념</span> <Link href={type.place.concept} className={A}>{type.place.name}</Link></li>
          <li className="py-1"><Link href={type.place.video} className={A}>영상 보기</Link></li>
          <li className="py-1"><Link href={type.place.quiz} className={A}>빈출 퀴즈</Link></li>
        </ul>
      )}
      {failed ? <p role="alert" className="text-red-700">문제를 불러오지 못했습니다. <button type="button" onClick={load} className={A}>다시 시도</button></p>
        : !groups ? <p className="text-muted">문제를 불러오는 중...</p>
        : groups.length > 0 && (
          <>
            <ul aria-label="기출 문제" className="flex flex-wrap gap-2">
              {groups.map((g, i) => (
                <li key={g[0].id}>
                  <button type="button" ref={(el) => { chips.current[i] = el }} aria-pressed={i === at} onClick={() => setAt(i)} className={`${chip(i === at)} scroll-mt-20 tabular`}>
                    {g.length > 1 ? `${g.map((q) => q.round).join("·")}회` : `${g[0].round}회 ${g[0].question_number}번`}
                  </button>
                </li>
              ))}
            </ul>
            <Question key={groups[at][0].id} rows={groups[at]} onNext={at < groups.length - 1 ? () => { setAt(at + 1); chips.current[at + 1]?.focus() } : undefined} />
          </>
        )}
    </div>
  )
}

/** 문제 하나. 보기를 누르거나 [정답 보기]를 누르면 정답이 열린다. rows = 똑같이 나온 문제들(최근 것이 앞) */
function Question({ rows, onNext }: { rows: Row[]; onNext?: () => void }) {
  const q = rows[0]
  const [mine, setMine] = useState<number | null>(null)   // 0 = 고르지 않고 정답 보기
  const [solution, setSolution] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const shown = mine !== null

  const solve = async () => {
    setBusy(true)
    try {
      const res = await fetch("/api/ai-analysis", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode: "single", singleQuestion: { id: q.id } }) })
      setSolution((await res.json()).result || "풀이를 불러오지 못했습니다.")
    } catch { setSolution("풀이를 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.") }
    setBusy(false)
  }

  return (
    <article className="mt-3 rounded border border-line bg-gray-50 p-4">
      <p className="text-[13px] text-muted tabular">{rows.map((r) => `${r.round}회 ${r.question_number}번`).join(", ")}{rows.length > 1 && "에 똑같이 나온 문제"}</p>
      <p className="mt-1 text-[16px] font-medium leading-relaxed whitespace-pre-wrap break-words"><Bars text={q.question_text} /></p>
      <QuestionImage src={q.image_url} />
      <div className="mt-3 space-y-2">
        {NUMS.map((n) => {
          const look = !shown ? "border-line bg-paper hover:border-wood"
            : n === q.answer ? "border-green-700 bg-green-50 font-semibold text-green-800" : n === mine ? "border-red-600 bg-red-50 text-red-700" : "border-line bg-paper text-muted"
          return (
            <button key={n} type="button" disabled={shown} onClick={() => { setMine(n); markSeen(rows.map((r) => `q${r.id}`)) }} className={`block w-full rounded border-2 px-4 py-3 text-left break-words ${look}`}>
              {n}. <OptionText text={option(q, n)} />{shown && (n === q.answer ? " (정답)" : n === mine ? " (내 답)" : "")}
            </button>
          )
        })}
      </div>
      <p role="status" className={mine ? `mt-3 font-bold ${mine === q.answer ? "text-green-800" : "text-red-700"}` : "sr-only"}>
        {shown && (mine === q.answer ? "맞았습니다." : `${mine ? "틀렸습니다. " : ""}정답은 ${q.answer}번입니다.`)}
      </p>
      {shown && q.explanation && <p className="mt-3 leading-relaxed whitespace-pre-wrap"><Bars text={q.explanation} /></p>}
      {shown && <PrincipleLink questionId={q.id} wrong={!!mine && mine !== q.answer} className="mt-3" />}
      {solution && <div className="mt-3 rounded border border-line bg-paper p-4 leading-relaxed whitespace-pre-wrap break-words"><Bars text={solution} /></div>}
      <div className="mt-3 flex flex-wrap gap-2">
        {!shown && <button type="button" onClick={() => setMine(0)} className={BTN}>정답 보기</button>}
        {shown && !solution && <button type="button" onClick={solve} disabled={busy} className={BTN}>{busy ? "불러오는 중..." : "AI 풀이 보기"}</button>}
        {shown && onNext && <button type="button" onClick={onNext} className={BTN}>다음 문제</button>}
      </div>
      {shown && <div className="mt-4"><RelatedMedia questionId={q.id} /></div>}
    </article>
  )
}
