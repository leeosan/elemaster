"use client"
import { useState } from "react"
import Link from "next/link"
import { CONCEPTS, anchorOf, textOf } from "@/lib/concepts"
import LevelTag from "./LevelTag"

export default function ConceptIndex() {
  const [word, setWord] = useState("")
  const [must, setMust] = useState(false)
  const w = word.trim().toLowerCase()
  const shown = CONCEPTS
    .map((s) => ({ ...s, rows: s.topics.map((t, i) => ({ t, i })).filter(({ t }) => (!must || t.level === 3) && (!w || textOf(t).includes(w))) }))
    .filter((s) => s.rows.length > 0)
  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <p className="text-[13px] font-semibold tracking-wide text-muted">전기기능장 필기</p>
      <h1 className="mt-1 text-[26px] sm:text-[28px] font-bold">필수개념</h1>
      <p className="mt-2 text-[15px] leading-relaxed max-w-2xl">
        최근 기출(2019~2025년)에 많이 나온 차례로 추렸습니다. 개념을 읽고, 영상으로 보고, 관련 문제를 풀고, <Link href="/ai-mock" className="text-rust underline">AI 모의고사</Link>로 마무리하세요.
      </p>
      <div className="mt-5 flex flex-wrap gap-3 items-center">
        <input type="search" value={word} onChange={(e) => setWord(e.target.value)} aria-label="개념 찾기" placeholder="개념 찾기: 슬립, 역률, 절연저항"
          className="flex-1 min-w-[13rem] h-11 px-3 text-[16px] border border-line bg-paper rounded" />
        <label className="flex items-center gap-2 h-11 text-[15px]"><input type="checkbox" checked={must} onChange={(e) => setMust(e.target.checked)} className="w-5 h-5" />꼭 나오는 것만</label>
      </div>
      {shown.length === 0 && <p role="status" className="py-12 text-muted">찾는 말이 들어 있는 주제가 없습니다. 더 짧은 낱말로 찾아 보세요.</p>}
      <div className="mt-6 grid md:grid-cols-2 gap-4 items-start">
        {shown.map((s) => (
          <section key={s.slug} className="bg-paper border border-line rounded overflow-hidden">
            <h2>
              <Link href={`/concepts/${s.slug}`} className="flex items-baseline justify-between gap-3 bg-wood text-onwood px-4 py-3 hover:brightness-125">
                <span className="text-[18px] font-bold">{s.name}</span><span className="text-[14px] tabular">60문제 중 {s.count}문제</span>
              </Link>
            </h2>
            <ul>
              {s.rows.map(({ t, i }) => (
                <li key={t.name} className="border-b border-line last:border-0">
                  <Link href={`/concepts/${s.slug}#${anchorOf(i)}`} className="flex items-center justify-between gap-3 px-4 py-2.5 text-[15px] hover:bg-board">
                    <span>{t.name}</span><LevelTag level={t.level} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  )
}
