"use client"
import { Fragment, useEffect, useState } from "react"
import type { CbtType } from "@/lib/cbt-types"
import { OftenBadge } from "@/app/pildap/Often"

// 필기의 빈출 표시 (2026-12-25). 같은 것을 묻는 문제가 나온 횟수와 회차. 묶음은 lib/cbt-types.ts.
// 유형 이름이 답을 알려 주는 것이 있어(예: "흡수법칙 A+AB=A") 이름은 답을 본 뒤의 TypeNote 에만 쓴다.

let cache: Promise<CbtType[]> | undefined
/** 유형표. 한 번만 받고, 실패하면 다음에 다시 받는다. */
export function loadTypes(): Promise<CbtType[]> {
  return cache ??= fetch("/api/cbt-types").then((r) => {
    if (!r.ok) throw new Error(`유형표를 불러오지 못했습니다 (${r.status})`)
    return r.json() as Promise<CbtType[]>
  }).catch((e) => { cache = undefined; throw e })
}

/** 문제 번호 → 유형. past = 과년도 기출(questions), ai = 최신 AI 복원문제(ai_exams_v2). 못 받으면 null 이고 빈출 칸을 그리지 않는다. */
export function useTypes(kind: "past" | "ai"): Map<number, CbtType> | null {
  const [map, setMap] = useState<Map<number, CbtType> | null>(null)
  useEffect(() => {
    let alive = true
    loadTypes().then((all) => {
      if (alive) setMap(new Map(all.flatMap((t) => (kind === "ai" ? t.ai : [...t.ids, ...t.recent]).map((id) => [id, t] as const))))
    }).catch((e) => console.error("[cbt types]", e))
    return () => { alive = false }
  }, [kind])
  return map
}

/** 최다출제 주소(/cbt/popular?type=)에 쓰는 번호: 그 유형의 가장 최근 문제. 이름은 바뀔 수 있어 쓰지 않는다. */
export const typeId = (t: CbtType) => t.ids[0] ?? t.recent[0]

/** 나온 회차: 최근 것부터. now = 지금 보는 문제의 회차 */
export const Rounds = ({ type, now }: { type: CbtType; now?: number }) => (
  <span className="tabular">{type.rounds.map((r, i) => <Fragment key={r}>{i > 0 && ", "}{r === now ? <b aria-current="true">{r}</b> : r}</Fragment>)}회</span>
)

/** 문제 위의 빈출 칸 */
export function OftenBox({ type, now, className = "mb-3" }: { type: CbtType; now?: number; className?: string }) {
  return (
    <p className={`${className} rounded border border-amp bg-amp/15 px-3 py-2 text-[14px] leading-relaxed`}>
      <OftenBadge n={type.rounds.length} /> <Rounds type={type} now={now} />
    </p>
  )
}

/** 답을 본 뒤: 유형 이름과 외울 곳. 풀던 시험이 사라지지 않게 새 창으로 연다. */
export function TypeNote({ type, className = "mb-4 rounded border border-line bg-paper px-4 py-3" }: { type: CbtType; className?: string }) {
  const open = (href: string, label: string) => <a href={href} target="_blank" rel="noopener" aria-label={`${label} (새 창)`} className="font-semibold text-rust underline underline-offset-2">{label}</a>
  return (
    <section aria-label="출제 유형" className={`${className} text-[15px] leading-relaxed`}>
      <p><span className="text-muted">출제 유형</span> <b>{type.name}</b></p>
      <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
        {type.place && <li><span className="text-muted">필수개념</span> {open(type.place.concept, type.place.name)}</li>}
        {type.place && <li>{open(type.place.video, "영상 보기")}</li>}
        {type.ids.length > 1 && <li>{open(`/cbt/popular?type=${typeId(type)}`, "같은 유형 더 풀기")}</li>}
      </ul>
    </section>
  )
}
