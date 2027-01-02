"use client"
import { useState } from "react"
import TryQuestion from "@/app/components/TryQuestion"
import { linkOf } from "@/lib/principle-links"
import { markSeen, seenQuestions } from "@/lib/seen-questions"
import { CALC_KINDS, calcKind } from "@/lib/calculator-links"
import type { Practice } from "@/app/api/principles/practice/route"

// 수업을 마친 뒤 (2027-01-02 lee "틀린 문제에서 원리로 가기"): 비슷한 문제 2개, 풀던 기출로 돌아가기. 점수는 세지 않는다.

/** 주소의 ?from=기출 번호. 이 수업에 이어진 기출일 때만. */
export function cameFrom(slug: string): number | null {
  const id = Number(new URLSearchParams(window.location.search).get("from"))
  return linkOf(id)?.slug === slug ? id : null
}

/** 기출 화면이 새 창으로 이 수업을 열었으므로 창을 닫으면 풀던 문제가 그대로 있다. 창을 닫지 못하는 브라우저에서는 그렇게 알려 준다. */
export function BackToQuestion({ className }: { className: string }) {
  const [stuck, setStuck] = useState(false)
  return (
    <>
      <button type="button" className={className} onClick={() => { window.close(); setTimeout(() => setStuck(true), 400) }}>풀던 기출로 돌아가기</button>
      {stuck && <p role="status" className="mt-2 w-full text-[14px] leading-relaxed">이 창을 닫으면 풀던 문제가 앞 창에 그대로 있습니다.</p>}
    </>
  )
}

export function SimilarQuestions({ slug, from }: { slug: string; from: number | null }) {
  const [items, setItems] = useState<Practice[] | null>(null)
  const [at, setAt] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  const load = async () => {
    setBusy(true); setFailed(false)
    try {
      const r = await fetch(`/api/principles/practice?lesson=${slug}&from=${from ?? 0}&skip=${[...seenQuestions()].join(",")}`, { cache: "no-store" })
      if (!r.ok) throw new Error(String(r.status))
      setItems((await r.json()).items); setAt(0); setAnswered(false)
    } catch { setFailed(true) }
    setBusy(false)
  }
  const q = items?.[at], calc = q && calcKind({ id: Number(q.key.slice(1)), ai: q.key[0] === "a" || undefined })
  const BTN = "min-h-11 rounded border border-wood px-4 text-[15px] font-semibold hover:bg-board disabled:opacity-50"

  return (
    <section className="mt-4 rounded border border-line bg-paper p-4 text-[15px]" aria-label="비슷한 문제">
      <h2 className="text-[17px] font-bold">비슷한 문제로 확인하기</h2>
      {!items && <p className="mt-1 leading-relaxed">같은 원리로 풀리는, 아직 안 푼 문제를 2개까지 골라 드립니다.</p>}
      {!items && <button type="button" onClick={load} disabled={busy} className={`mt-3 ${BTN}`}>{busy ? "고르는 중..." : "비슷한 문제 풀기"}</button>}
      {failed && <p role="alert" className="mt-2 text-red-700">문제를 불러오지 못했습니다. 잠시 뒤 다시 눌러 주세요.</p>}
      {items?.length === 0 && <p className="mt-1 leading-relaxed">이 원리로 권할 안 푼 문제가 더 없습니다.</p>}
      {items && q && (
        <div className="mt-2">
          <TryQuestion key={q.key} q={q} source={`${at + 1}/${items.length} · ${q.round ? `제${q.round}회 기출` : "AI가 최신 기출을 바탕으로 새로 쓴 문제"}`}
            onAnswer={() => { markSeen([q.key]); setAnswered(true) }}>
            {calc && <CalcLink kind={calc} />}
          </TryQuestion>
          {answered && (at < items.length - 1
            ? <button type="button" onClick={() => { setAt(at + 1); setAnswered(false) }} className={`mt-3 ${BTN}`}>다음 문제</button>
            : <p className="mt-3 font-semibold">{items.length === 1 ? "문제를 풀었습니다." : "두 문제를 모두 풀었습니다."}</p>)}
        </div>
      )}
    </section>
  )
}

export const CalcLink = ({ kind }: { kind: keyof typeof CALC_KINDS }) => (
  <a href={`/calculator#${kind}`} target="_blank" rel="noopener" className="mt-3 inline-flex min-h-11 items-center text-[15px] font-semibold text-rust underline">계산기로 누르는 법: {CALC_KINDS[kind]} (새 창)</a>
)
