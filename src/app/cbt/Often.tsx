"use client"
import { Fragment, useEffect, useState } from "react"
import type { CbtType } from "@/lib/cbt-types"
import type { Place } from "@/lib/weak-topics"
import { OftenBadge } from "@/app/pildap/Often"

// 필기의 빈출 표시 (2026-12-25). 같은 것을 묻는 문제가 나온 횟수와 회차. 묶음은 lib/cbt-types.ts.
// 유형 이름이 답을 알려 주는 것이 있어(예: "흡수법칙 A+AB=A") 이름은 답을 본 뒤의 TypeNote 에만 쓴다.

const cache = new Map<string, Promise<unknown>>()
/** 늘 같은 표. 한 번만 받고, 실패하면 다음에 다시 받는다. */
function load<T>(url: string): Promise<T> {
  const p = cache.get(url) ?? fetch(url).then((r) => {
    if (!r.ok) throw new Error(`유형표를 불러오지 못했습니다 (${r.status})`)
    return r.json()
  }).catch((e) => { cache.delete(url); throw e })
  cache.set(url, p)
  return p as Promise<T>
}
/** 유형표 */
export const loadTypes = () => load<CbtType[]>("/api/cbt-types")

/** 유형표에서 문제 번호를 꺼내는 자리. past = 과년도 기출(questions), ai = 최신 AI 복원문제, mock = AI 모의고사(둘은 ai_exams_v2) */
const IDS = { past: (t: CbtType) => [...t.ids, ...t.recent], ai: (t: CbtType) => t.ai, mock: (t: CbtType) => t.mock }

/** 문제 번호 → 유형. 못 받으면 null 이고 빈출 칸을 그리지 않는다. */
export function useTypes(kind: keyof typeof IDS): Map<number, CbtType> | null {
  const [map, setMap] = useState<Map<number, CbtType> | null>(null)
  useEffect(() => {
    let alive = true
    loadTypes().then((all) => {
      if (alive) setMap(new Map(all.flatMap((t) => IDS[kind](t).map((id) => [id, t] as const))))
    }).catch((e) => console.error("[cbt types]", e))
    return () => { alive = false }
  }, [kind])
  return map
}

/** 한 번만 나온 과년도 기출의 번호 → 필수개념의 자리(TypeNote 의 place). 못 받으면 null 이고 링크를 그리지 않는다. */
export function usePlaces(): Map<number, Place> | null {
  const [map, setMap] = useState<Map<number, Place> | null>(null)
  useEffect(() => {
    let alive = true
    load<{ place: Place; ids: number[] }[]>("/api/cbt-types/once").then((all) => {
      if (alive) setMap(new Map(all.flatMap(({ place, ids }) => ids.map((id) => [id, place] as const))))
    }).catch((e) => console.error("[cbt places]", e))
    return () => { alive = false }
  }, [])
  return map
}

/** 최다출제 주소(/cbt/popular?type=)에 쓰는 번호: 그 유형의 가장 최근 문제. 이름은 바뀔 수 있어 쓰지 않는다. */
export const typeId = (t: CbtType) => t.ids[0] ?? t.recent[0]

/** 나온 회차: 최근 것부터. now = 지금 보는 문제의 회차 */
export const Rounds = ({ type, now }: { type: CbtType; now?: number }) => (
  <span className="tabular">{type.rounds.map((r, i) => <Fragment key={r}>{i > 0 && ", "}{r === now ? <b aria-current="true">{r}</b> : r}</Fragment>)}회</span>
)

/** 문제 위의 빈출 칸. now 가 없으면(AI 문제) 그 회차에 나온 것이 이 문제가 아니라 같은 유형이라고 적는다. */
export function OftenBox({ type, now, className = "mb-3" }: { type: CbtType; now?: number; className?: string }) {
  return (
    <p className={`${className} rounded border border-amp bg-amp/15 px-3 py-2 text-[14px] leading-relaxed`}>
      <OftenBadge n={type.rounds.length} /> {now === undefined && <span className="text-muted">같은 유형이 나온 회차 </span>}<Rounds type={type} now={now} />
    </p>
  )
}

/** 답을 본 뒤: 유형 이름과 외울 곳. place = 이 문제의 주제(유형이 없는 문제, 유형과 다른 개념에 든 문제가 있다). 풀던 시험이 사라지지 않게 새 창으로 연다. */
export function TypeNote({ type, place, className = "mb-4 rounded border border-line bg-paper px-4 py-3" }: { type?: CbtType; place?: Place; className?: string }) {
  const places = [place, type?.place].filter((p, i, all): p is Place => !!p && all.findIndex((x) => x?.concept === p.concept) === i)
  const open = (href: string, label: string) => <a href={href} target="_blank" rel="noopener" aria-label={`${label} (새 창)`} className="font-semibold text-rust underline underline-offset-2">{label}</a>
  return (
    <section aria-label={type ? "출제 유형" : "필수개념"} className={`${className} text-[15px] leading-relaxed`}>
      {type && <p className="mb-1"><span className="text-muted">출제 유형</span> <b>{type.name}</b></p>}
      <ul className="flex flex-wrap gap-x-4 gap-y-1">
        {places.length > 0 && <li><span className="text-muted">필수개념</span> {places.map((p, i) => <Fragment key={p.concept}>{i > 0 && ", "}{open(p.concept, p.name)}</Fragment>)}</li>}
        {places.length > 0 && <li>{open(places[0].video, "영상 보기")}</li>}
        {type && type.ids.length > 1 && <li>{open(`/cbt/popular?type=${typeId(type)}`, "같은 유형 더 풀기")}</li>}
        {!type && place && <li>{open(place.quiz, "이 주제 문제 풀기")}</li>}
      </ul>
    </section>
  )
}
