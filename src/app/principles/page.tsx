import Link from "next/link"
import { pageMeta } from "@/lib/seo"
import { LESSONS, STEPS } from "@/lib/principles"

// 3분 원리 첫 화면 (2027-01-02 lee): 주제 목록. 수업 글은 src/lib/principles.ts.
export const metadata = pageMeta({
  path: "/principles",
  title: "3분 원리: 외우지 않는 전기기능장 필기 | EleMaster",
  description: "답을 외우지 않고 이유부터 알아보는 전기기능장 필기 수업. 먼저 예상해 보고, 이유를 알고, 공식을 얻은 다음 기출을 풉니다.",
})

export default function PrinciplesPage() {
  return (
    <main className="max-w-xl mx-auto px-4 py-8">
      <p className="text-[14px] font-semibold text-muted">전기기능장 필기</p>
      <h1 className="mt-1 text-[26px] sm:text-[30px] font-bold">3분 원리</h1>
      <p className="mt-2 text-[16px] leading-relaxed">답을 외우기 전에 이유부터 알아봅니다. 한 주제에 3분쯤 걸립니다.</p>
      <p className="mt-2 text-[14px] leading-relaxed text-muted">{STEPS.join(" → ")}</p>
      <ul className="mt-6 space-y-3">
        {LESSONS.map((l) => (
          <li key={l.slug}>
            <Link href={`/principles/${l.slug}`} className="block bg-paper border border-line rounded p-4 hover:border-wood">
              <span className="text-[13px] font-semibold text-rust">{l.subject}</span>
              <span className="block mt-0.5 text-[19px] font-bold">{l.name}</span>
              <span className="block mt-1 text-[15px] text-muted">{l.teaser}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-[14px] text-muted">공식만 모아 보려면 <Link href="/concepts" className="text-rust underline">필수개념</Link>을 보세요.</p>
    </main>
  )
}
