import Link from "next/link"
import { pageMeta } from "@/lib/seo"
import { CALC, FIRST, LAST, LOST, PARTS, ROUNDS, TOTAL, topicsOf } from "@/lib/pildap"
import { keyOf } from "@/lib/pildap-mix"
import { loadItems } from "../load"
import Mix from "./Mix"

// 필답 섞어 풀기(2026-12-25 사용자). 문제 글과 영상은 DB 에서 5분마다 새로 읽어 모두 싣고, 뽑기와 기록은 브라우저가 한다(Mix.tsx).
export const revalidate = 300

export const metadata = pageMeta({
  path: "/pildap/mix",
  title: "전기기능장 필답 섞어 풀기: 빈출 비율대로 10문제 | EleMaster",
  description: `전기기능장 실기 필답형 ${FIRST}~${LAST}회 ${TOTAL}문제에서 시험에 나온 비율대로 10문제를 뽑아 풉니다. 계산문제만 풀거나 틀린 문제만 다시 풀 수 있습니다.`,
})

/** 문제마다 묻는 꼴의 이름(결과 목록에 적는다) */
const ASK = new Map(PARTS.flatMap((p) => p.topics.flatMap((t) => t.asks)).flatMap(([what, qs]) => qs.split(" ").map((k) => [k, what] as const)))
const ALL = ROUNDS.flatMap((r) => Array.from({ length: 10 }, (_, i) => ({ r, n: i + 1 }))).filter((q) => !LOST.includes(keyOf(q)))

export default async function PildapMixPage() {
  const item = await loadItems()
  const items = ALL.map(item).filter((q) => q.text).map((q) => ({ ...q, what: ASK.get(keyOf(q)) ?? "", calc: CALC.has(keyOf(q)), topics: topicsOf(keyOf(q)) }))
  return (
    <main className="max-w-3xl mx-auto px-4 py-8">
      <Link href="/pildap" className="text-[14px] text-rust underline">필답 전체</Link>
      <h1 className="mt-2 text-[26px] sm:text-[30px] font-bold">필답 섞어 풀기</h1>
      <Mix items={items} />
    </main>
  )
}
