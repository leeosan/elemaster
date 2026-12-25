import Link from "next/link"
import type { Often, Q } from "@/lib/pildap"

/** 빈출 표시: 같은 유형이 나온 횟수. small = 목록의 작은 글 줄 */
export const OftenBadge = ({ n, small }: { n: number; small?: boolean }) => <b className={`inline-block shrink-0 rounded bg-amp leading-[1.6] text-ink tabular whitespace-nowrap ${small ? "px-1.5 text-[12px]" : "px-2 text-[15px]"}`}>빈출 {n}회</b>

/** 문제 위에 붙는 빈출 칸: 유형마다 횟수와 나온 문제들(누르면 그 문제로 간다) */
export default function OftenBox({ q, often }: { q: Q; often: Often[] }) {
  if (often.length === 0) return <p className="mb-2 text-[14px] text-muted">한 번 나온 문제입니다.</p>
  return (
    <div className="mb-4 space-y-3 rounded border border-amp bg-amp/15 px-3 py-2.5 text-[14px] leading-relaxed">
      {often.map(({ what, qs }) => (
        <div key={what}>
          <p className="font-semibold"><OftenBadge n={qs.length} /> {what}</p>
          <ul className="mt-1 flex flex-wrap gap-x-3 tabular" aria-label={`${what}: 나온 회차`}>
            {qs.map(({ r, n }) => (
              <li key={r} className="py-0.5">{r === q.r ? <b aria-current="true">{r}회 {n}번</b>
                : <Link href={`/pildap/round/${r}#q${n}`} prefetch={false} className="text-rust underline underline-offset-2">{r}회 {n}번</Link>}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
