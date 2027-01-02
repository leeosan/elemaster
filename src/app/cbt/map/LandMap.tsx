"use client"
import SHAPE from "@/lib/pass-map-shape.json"
import { LANDS, stateOf, type LandInfo, type LandState, type Save } from "@/lib/pass-map"

export const CARD = "bg-paper border border-line rounded"
export const BTN = "px-4 py-3 rounded border border-wood text-ink font-semibold hover:bg-board disabled:opacity-40"
export const BTN_MAIN = "px-4 py-3 rounded bg-wood text-onwood font-semibold hover:brightness-125 disabled:opacity-40"

/** 땅 색. 차례 = pass-map-shape.json 의 region. 위에 놓는 밝은 글과 명암비 5 이상 */
export const REGIONS = [
  { name: "직류기", color: "#9A3F1C" }, { name: "유도기", color: "#4C6B2F" }, { name: "변압기", color: "#82560F" },
  { name: "동기기", color: "#2F5D73" }, { name: "특수·응용", color: "#6B4478" },
] as const
const SHAPES = new Map(SHAPE.lands.map((s) => [s.id, s]))
const shapeOf = (id: number) => SHAPES.get(id)!
export const regionOf = (id: number) => shapeOf(id).region
const colorOf = (id: number) => REGIONS[regionOf(id)].color
const SAY: Record<LandState, string> = { none: "아직 못 얻은 땅", faded: "흐려진 내 땅", mine: "내 땅" }

export function LandMap({ save, now, next, onPick }: { save: Save; now: number; next: LandInfo | null; onPick: (l: LandInfo) => void }) {
  return (
    <svg viewBox={`-4 -4 ${SHAPE.w + 8} ${SHAPE.h + 8}`} className="mt-2 block w-full select-none" role="group" aria-label="전기기기 지도">
      <defs>
        {REGIONS.map((r, i) => (
          <pattern key={r.name} id={`fade${i}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="7" height="7" fill="var(--color-paper)" /><rect width="2.6" height="7" fill={r.color} opacity="0.5" />
          </pattern>
        ))}
      </defs>
      {LANDS.map((l) => {
        const s = shapeOf(l.id), state = stateOf(save.lands[l.id], now), color = colorOf(l.id)
        const size = s.w > 95 ? 15 : s.w > 62 ? 13 : 12, lines = l.short, gap = size + 2
        const y0 = s.y - ((lines.length - 1) * gap) / 2 + size * 0.35 + (state === "mine" ? 7 : 0)
        return (
          <g key={l.id} role="button" tabIndex={0} aria-label={`${l.name}, ${l.count}문제 출제, ${SAY[state]}`} className="cursor-pointer outline-none [&:focus-visible>path]:stroke-[4]"
            onClick={() => onPick(l)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(l) } }}>
            <path d={s.d} fill={state === "mine" ? color : state === "faded" ? `url(#fade${s.region})` : "var(--color-paper)"} stroke={state === "mine" ? "var(--color-paper)" : color} strokeWidth="1" strokeLinejoin="round" />
            {state === "none" && <path d={s.d} fill={color} opacity="0.13" />}
            {state === "mine" && <Flag x={s.x} y={y0 - size - 3} />}
            <text textAnchor="middle" fontSize={size} fontWeight="700" fill={state === "mine" ? "var(--color-onwood)" : "var(--color-ink)"}
              {...(state === "faded" ? { stroke: "var(--color-paper)", strokeWidth: 4, paintOrder: "stroke", strokeLinejoin: "round" as const } : {})}>
              {lines.map((t, i) => <tspan key={i} x={s.x} y={y0 + i * gap}>{t}</tspan>)}
            </text>
          </g>
        )
      })}
      <path d={SHAPE.border} fill="none" stroke="var(--color-wood)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" />
      {next && <path d={shapeOf(next.id).d} fill="none" stroke="var(--color-amp)" strokeWidth="5" strokeLinejoin="round" pointerEvents="none" className="motion-safe:animate-pulse" />}
    </svg>
  )
}

const Flag = ({ x, y }: { x: number; y: number }) => (
  <g aria-hidden transform={`translate(${x - 3} ${y})`}><path d="M0 0V-13" stroke="var(--color-onwood)" strokeWidth="1.8" /><path d="M0 -13L10 -10L0 -6.5Z" fill="var(--color-amp)" /></g>
)

/** 풀이 화면 위의 땅 한 곳: 맞힌 만큼 아래에서부터 색이 찬다 */
export function LandFill({ id, ratio, className }: { id: number; ratio: number; className?: string }) {
  const s = shapeOf(id), [x0, y0, x1, y1] = s.box, h = y1 - y0
  return (
    <svg viewBox={`${x0 - 4} ${y0 - 4} ${x1 - x0 + 8} ${h + 8}`} className={className} aria-hidden>
      <clipPath id={`land${id}`}><path d={s.d} /></clipPath>
      <path d={s.d} fill="var(--color-paper)" />
      <g clipPath={`url(#land${id})`}>
        <rect x={x0} y={y0} width={x1 - x0} height={h} fill={colorOf(id)} opacity="0.13" />
        <rect x={x0} y={y0} width={x1 - x0} height={h} fill={colorOf(id)} className="transition-transform duration-700 ease-out" style={{ transform: `translateY(${(1 - ratio) * h}px)` }} />
      </g>
      <path d={s.d} fill="none" stroke="var(--color-wood)" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  )
}
