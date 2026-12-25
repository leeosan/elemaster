import type { ReactNode } from "react"
import Bars from "@/app/components/Bars"

// 설명 그림을 그리는 도구: 필수개념(concepts/figures)과 필답(pildap/figures)이 같이 쓴다. 화면에 바로 들어가는 SVG.
//  - 폭은 모두 360. 휴대폰에서 읽히게 글자는 13 이상. alt = 화면을 읽어 주는 도구용 설명.
export const INK = "#2B1D10", RUST = "#9A4A0C", BLUE = "#1F5C8B", SOFT = "#6B5843", LINE = "#CFBFA3", AMP = "#F0A04B"
export const RED = "#B3261E", GREEN = "#2E7D32", PAPER = "#FBF7EF"
export type Figure = { h: number; alt: string; caption: string; body: ReactNode }
type P = { x: number; y: number }

export const T = ({ x, y, c = INK, a = "middle", s = 14, b, children }: P & { c?: string; a?: "start" | "middle" | "end"; s?: number; b?: boolean; children: ReactNode }) =>
  <text x={x} y={y} fill={c} textAnchor={a} fontSize={s} fontWeight={b ? 700 : 500}>{children}</text>
export const L = ({ p, c = INK, w = 2, d }: { p: number[]; c?: string; w?: number; d?: boolean }) => {
  const pts: string[] = []
  for (let i = 0; i < p.length; i += 2) pts.push(`${p[i]},${p[i + 1]}`)
  return <polyline points={pts.join(" ")} fill="none" stroke={c} strokeWidth={w} strokeDasharray={d ? "5 4" : undefined} strokeLinejoin="round" strokeLinecap="round" />
}
/** 화살표: (x1,y1) → (x2,y2). both = 양쪽 */
export const A = ({ p: [x1, y1, x2, y2], c = INK, w = 2, both }: { p: [number, number, number, number]; c?: string; w?: number; both?: boolean }) => {
  const g = Math.atan2(y2 - y1, x2 - x1), k = 6 + w * 1.5
  const head = (x: number, y: number, t: number) => <polygon fill={c} points={[[x, y], [x - k * Math.cos(t - 0.42), y - k * Math.sin(t - 0.42)], [x - k * Math.cos(t + 0.42), y - k * Math.sin(t + 0.42)]].map((q) => q.map((n) => n.toFixed(1)).join(",")).join(" ")} />
  const cut = k * 0.8, ex = x2 - cut * Math.cos(g), ey = y2 - cut * Math.sin(g), sx = both ? x1 + cut * Math.cos(g) : x1, sy = both ? y1 + cut * Math.sin(g) : y1
  return <g><line x1={sx.toFixed(1)} y1={sy.toFixed(1)} x2={ex.toFixed(1)} y2={ey.toFixed(1)} stroke={c} strokeWidth={w} />{head(x2, y2, g)}{both && head(x1, y1, g + Math.PI)}</g>
}
/** 곡선: t 를 a~b 로 바꾸며 at(t) 를 잇는다 */
export const path = (at: (t: number) => [number, number], a: number, b: number, n = 80) =>
  Array.from({ length: n + 1 }, (_, i) => at(a + ((b - a) * i) / n)).map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("")
export const C = ({ at, a, b, n, c = RUST, w = 2.5, d }: { at: (t: number) => [number, number]; a: number; b: number; n?: number; c?: string; w?: number; d?: boolean }) =>
  <path d={path(at, a, b, n)} fill="none" stroke={c} strokeWidth={w} strokeDasharray={d ? "5 4" : undefined} strokeLinejoin="round" />
export const Dot = ({ x, y, c = INK, r = 4 }: P & { c?: string; r?: number }) => <circle cx={x} cy={y} r={r} fill={c} />
/** 저항 네모·콘덴서·접지 */
export const Box = ({ x, y, w, h, c = INK, f = "#FBF7EF", children }: P & { w: number; h: number; c?: string; f?: string; children?: ReactNode }) =>
  <g><rect x={x} y={y} width={w} height={h} rx={3} fill={f} stroke={c} strokeWidth={2} />{children && <T x={x + w / 2} y={y + h / 2 + 5} c={c}>{children}</T>}</g>
export const Cap = ({ x, y }: P) => <g><rect x={x - 4} y={y - 14} width={8} height={28} fill="#FBF7EF" /><L p={[x - 4, y - 14, x - 4, y + 14]} w={3} /><L p={[x + 4, y - 14, x + 4, y + 14]} w={3} /></g>
export const Earth = ({ x, y, c = INK }: P & { c?: string }) => <g><L p={[x, y, x, y + 10]} c={c} /><L p={[x - 11, y + 10, x + 11, y + 10]} c={c} /><L p={[x - 7, y + 15, x + 7, y + 15]} c={c} /><L p={[x - 3, y + 20, x + 3, y + 20]} c={c} /></g>
export const Axes = ({ x, y, w, h, xl, yl }: P & { w: number; h: number; xl?: string; yl?: string }) =>
  <g><A p={[x, y, x, y - h]} c={SOFT} w={1.5} /><A p={[x, y, x + w, y]} c={SOFT} w={1.5} />{yl && <T x={x + 8} y={y - h + 8} a="start" c={SOFT} s={13}>{yl}</T>}{xl && <T x={x + w} y={y + 18} a="end" c={SOFT} s={13}>{xl}</T>}</g>

// ── 회로 기호 (필답 그림)
/** 권선: (x,y) 에서 반원 n 개. v = 세로, flip = 볼록한 쪽을 반대로 */
export const Coil = ({ x, y, n = 4, r = 6, v, flip, c = INK, w = 2 }: P & { n?: number; r?: number; v?: boolean; flip?: boolean; c?: string; w?: number }) =>
  <path d={`M${x} ${y}` + `a${r} ${r} 0 0 ${flip ? 0 : 1} ${v ? `0 ${2 * r}` : `${2 * r} 0`}`.repeat(n)} fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round" />
/** 저항(톱니): (x,y) 에서 길이 w. v = 세로 */
export const Res = ({ x, y, w = 36, v, c = INK, k = 6 }: P & { w?: number; v?: boolean; c?: string; k?: number }) => {
  const u = w / 12, q = [[0, 0], [1, -k], [3, k], [5, -k], [7, k], [9, -k], [11, k], [12, 0]]
  return <L c={c} p={q.flatMap(([a, b]) => (v ? [x + b, y + a * u] : [x + a * u, y + b]))} />
}
/** 다이오드: 가운데 (x,y), deg = 전류 방향(0 오른쪽, -90 위) */
export const Diode = ({ x, y, deg = 0, c = INK }: P & { deg?: number; c?: string }) =>
  <g transform={`translate(${x} ${y}) rotate(${deg})`}><polygon points="-7,-7 -7,7 6,0" fill={c} /><line x1={6} y1={-8} x2={6} y2={8} stroke={c} strokeWidth={2.5} /></g>
/** 동그라미 안 글자: 램프·전동기·계기 */
export const Ring = ({ x, y, r = 14, c = INK, f = PAPER, s = 13, children }: P & { r?: number; c?: string; f?: string; s?: number; children?: ReactNode }) =>
  <g><circle cx={x} cy={y} r={r} fill={f} stroke={c} strokeWidth={2} />{children && <T x={x} y={y + s * 0.36} c={c} s={s} b>{children}</T>}</g>
/** 변압기(단선도): 겹친 두 원. (x,y) 는 위 원의 가운데. h = 가로로 */
export const Trafo = ({ x, y, r = 11, h, c = INK }: P & { r?: number; h?: boolean; c?: string }) =>
  <g fill="none" stroke={c} strokeWidth={2}><circle cx={x} cy={y} r={r} /><circle cx={h ? x + r * 1.3 : x} cy={h ? y : y + r * 1.3} r={r} /></g>
/** 세로 접점: (x,y) 에서 아래로 h. a접점 = 떨어진 막대(오른쪽), nc(b접점) = 붙은 막대(왼쪽) */
export const Con = ({ x, y, h = 48, nc, children }: P & { h?: number; nc?: boolean; children?: ReactNode }) => {
  const a = y + h / 2 - 11, b = y + h / 2 + 11
  return <g><L p={[x, y, x, a]} /><L p={[x, b, x, y + h]} />{[a, b].map((q) => <circle key={q} cx={x} cy={q} r={3} fill={PAPER} stroke={INK} strokeWidth={1.8} />)}
    <L p={nc ? [x - 4.5, a - 2, x - 4.5, b + 2] : [x + 8, a - 2, x + 8, b + 2]} w={2.6} /><T x={x + (nc ? 9 : 14)} y={y + h / 2 + 5} a="start" b>{children}</T></g>
}
/** 게이트: (x,y) = 왼쪽 가운데. 입력은 y±9(NOT 은 y), 출력은 x + GATE[k] */
export const GATE = { AND: 34, OR: 36, NOT: 27, NOR: 44, XOR: 36 }
export const Gate = ({ k, x, y, c = INK, f = "#FBF1E6" }: P & { k: keyof typeof GATE; c?: string; f?: string }) => {
  const or = `M${x} ${y - 16}Q${x + 22} ${y - 16} ${x + 36} ${y}Q${x + 22} ${y + 16} ${x} ${y + 16}Q${x + 9} ${y} ${x} ${y - 16}Z`
  const d = k === "AND" ? `M${x} ${y - 16}h18a16 16 0 0 1 0 32h-18Z` : k === "NOT" ? `M${x} ${y - 10}L${x + 19} ${y}L${x} ${y + 10}Z` : or
  return <g stroke={c} strokeWidth={2} fill={f} strokeLinejoin="round"><path d={d} />{k === "XOR" && <path d={`M${x - 6} ${y - 16}Q${x + 3} ${y} ${x - 6} ${y + 16}`} fill="none" />}{(k === "NOT" || k === "NOR") && <circle cx={x + (k === "NOT" ? 23 : 40)} cy={y} r={4} />}</g>
}
/** 피뢰기: 네모 안에 마주 보는 세모 둘. (x,y) = 위 가운데 */
export const Arrester = ({ x, y, w = 18, h = 32 }: P & { w?: number; h?: number }) =>
  <g><rect x={x - w / 2} y={y} width={w} height={h} fill={PAPER} stroke={INK} strokeWidth={2} /><path d={`M${x - w / 2 + 2} ${y + 1}h${w - 4}L${x} ${y + h * 0.4}ZM${x - w / 2 + 2} ${y + h - 1}h${w - 4}L${x} ${y + h * 0.6}Z`} fill={INK} /></g>
/** 개폐기: (x,y) 에서 아래로 h, 열린 날. fuse = 날에 퓨즈(PF·COS) */
export const Sw = ({ x, y, h = 40, fuse }: P & { h?: number; fuse?: boolean }) => {
  const a = y + h / 2 - 11, b = y + h / 2 + 11
  return <g><L p={[x, y, x, a]} /><L p={[x, b, x, y + h]} /><L p={[x, b, x + 11, a - 2]} />{fuse && <ellipse cx={x + 6} cy={y + h / 2 - 1} rx={3.4} ry={10} transform={`rotate(25 ${x + 6} ${y + h / 2 - 1})`} fill="none" stroke={INK} strokeWidth={1.6} />}
    {[a, b].map((q) => <circle key={q} cx={x} cy={q} r={3} fill={PAPER} stroke={INK} strokeWidth={1.8} />)}</g>
}
/** 보호도체: 녹색-노란색 */
export const Pe = ({ p, w = 4 }: { p: number[]; w?: number }) => {
  const q = p.map((n, i) => (i % 2 ? n + " " : n + ",")).join("")
  return <g fill="none" strokeWidth={w} strokeLinejoin="round"><polyline points={q} stroke={GREEN} /><polyline points={q} stroke="#F2C94C" strokeDasharray="5 7" /></g>
}
/** 땅: y 아래 h 만큼 흙색 */
export const Soil = ({ y, h, x = 0, w = 360 }: { y: number; h: number; x?: number; w?: number }) => <g><rect x={x} y={y} width={w} height={h} fill="#EADCC2" /><L p={[x, y, x + w, y]} c={SOFT} /></g>
/** 글자 위 윗줄(부정) */
export const Not = ({ children }: { children: ReactNode }) => <tspan textDecoration="overline">{children}</tspan>
/** 아래 첨자 */
export const Sub = ({ children }: { children: ReactNode }) => <><tspan fontSize="0.72em" dy="0.3em">{children}</tspan><tspan dy="-0.22em">{"\u200b"}</tspan></>

/** 그림 한 칸: 글 폭에 맞추고 PC 에서는 480 까지. 아래 한 줄은 그림이 말하는 것. */
export const FigureView = ({ f }: { f: Figure }) => (
  <figure className="mt-4">
    <svg viewBox={`0 0 360 ${f.h}`} role="img" aria-label={f.alt} className="block w-full max-w-[480px] mx-auto h-auto">{f.body}</svg>
    <figcaption className="mt-2 text-[14px] leading-relaxed text-muted text-center text-balance"><Bars text={f.caption} /></figcaption>
  </figure>
)
