"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import type { MockMine } from "@/lib/ai-mock-records"

// 나의 학습의 "AI 모의고사" 칸: 푼 회차 수와 오답 다시 풀기. 위 통계(과년도 기출의 오답·합격 예측)와는 섞지 않는다. 푼 적이 없으면 숨긴다.
export default function MockCard() {
  const [mine, setMine] = useState<MockMine | null>(null)
  useEffect(() => {
    let alive = true
    fetch("/api/ai-mock", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((d) => { if (alive) setMine(d?.mine ?? null) }).catch(() => {})
    return () => { alive = false }
  }, [])
  const done = Object.values(mine?.rounds ?? {})
  if (!mine || (done.length === 0 && mine.wrong === 0)) return null
  return (
    <section className="bg-white rounded-xl shadow p-5 mb-6 flex flex-wrap items-center gap-3">
      <div className="flex-1 min-w-[11rem]">
        <h2 className="font-bold text-gray-700 text-sm">AI 모의고사</h2>
        <p className="mt-1 text-sm text-gray-600">
          {done.length > 0 && `푼 회차 ${done.length}개 · 최근 점수 평균 ${Math.round(done.reduce((a, r) => a + r.last, 0) / done.length)}점 · `}오답 {mine.wrong}문제
        </p>
      </div>
      <Link href={mine.wrong > 0 ? "/ai-mock?wrong=1" : "/ai-mock"} className="text-sm bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700">{mine.wrong > 0 ? "오답 다시 풀기" : "회차 고르기"}</Link>
    </section>
  )
}
