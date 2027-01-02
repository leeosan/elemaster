import type { Kept } from "@/lib/karnaugh"
import { T } from "@/app/components/draw"

// 식의 항. 부정은 글자 위의 선(바)으로 쓴다(2027-01-02 사용자: b' 대신).
// 선은 글자마다 따로, 사이를 띄워 긋는다. 이어 그으면 ab 전체의 부정으로 읽힌다.
export const Term = ({ kept }: { kept: Kept[] }) =>
  kept.length === 0 ? <span className="font-mono">1</span> : (
    <span className="whitespace-nowrap font-mono">
      {kept.map((k) => (
        <span key={k.name} className="relative mx-[0.1em] inline-block pt-[0.3em] leading-none">
          {!k.on && <span aria-hidden className="absolute inset-x-0 top-0 h-[max(2px,0.09em)] bg-current" />}
          {k.name}{!k.on && <span className="sr-only"> 부정 </span>}
        </span>
      ))}
    </span>
  )

/** 그림 안의 항. (x,y) = 첫 글자의 왼쪽 밑줄. 글자마다 11.5 씩 */
export const SvgTerm = ({ kept, x, y, c }: { kept: Kept[]; x: number; y: number; c: string }) => (
  <>{kept.map((k, i) => { const m = x + 5 + i * 11.5; return <g key={k.name}><T x={m} y={y} b s={15} c={c}>{k.name}</T>{!k.on && <path d={`M${m - 4} ${y - 14.8}h8`} stroke={c} strokeWidth={2} />}</g> })}</>
)

/** 화면을 읽어 주는 도구용: a'b → a 부정 b */
export const spoken = (term: string) => term.replace(/([a-d])'/g, "$1 부정 ").trim()
