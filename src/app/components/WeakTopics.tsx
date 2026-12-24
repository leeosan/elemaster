"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import type { Weak } from "@/lib/weak-topics"

// 많이 틀린 주제와 갈 곳(개념 · 영상 · 문제). 나의 학습과 시험 결과가 같이 쓴다. 틀린 것이 없거나 못 읽으면 칸을 숨긴다.
//  - query 없음 = 내 오답 전체, "past=1,2" / "ai=3,4" = 방금 푼 시험에서 틀린 문제 번호
const LINKS = [["concept", "개념 읽기"], ["video", "영상 보기"], ["quiz", "문제 풀기"]] as const

export default function WeakTopics({ title, note, query = "", className }: { title: string; note?: string; query?: string; className: string }) {
  const [weak, setWeak] = useState<Weak | null>(null)
  useEffect(() => {
    let alive = true
    fetch(`/api/weak-topics${query && `?${query}`}`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((d) => { if (alive) setWeak(d) }).catch(() => {})
    return () => { alive = false }
  }, [query])
  if (!weak || weak.items.length === 0) return null
  return (
    <section className={className + " p-5 text-left"} aria-label={title}>
      <h2 className="font-bold text-[16px]">{title}</h2>
      {note && <p className="mt-0.5 text-[13px] text-muted">{note}</p>}
      <ol className="mt-2">
        {weak.items.map((t, i) => (
          <li key={t.concept} className="border-t border-line first:border-0 py-3">
            <p className="flex items-baseline gap-2 text-[15px]">
              <span className="font-bold text-rust tabular">{i + 1}</span>
              <span className="min-w-0 flex-1"><b>{t.name}</b> <span className="text-[13px] text-muted whitespace-nowrap">{t.subject}</span></span>
              <span className="shrink-0 text-[14px] tabular">틀림 {t.wrong}</span>
            </p>
            <p className="mt-2 grid grid-cols-3 gap-2">
              {LINKS.map(([k, label]) => (
                <Link key={k} href={t[k]} aria-label={`${t.name} ${label}`} className="rounded border border-wood px-2 py-2 text-center text-[14px] font-semibold hover:bg-board">{label}</Link>
              ))}
            </p>
          </li>
        ))}
      </ol>
      {weak.other > 0 && <p className="mt-1 text-[13px] text-muted">필수개념에 없는 주제의 오답 {weak.other}문제는 뺐습니다.</p>}
    </section>
  )
}
