import type { ReactNode } from "react"
import { A, AMP, Box, C, Dot, INK, L, LINE, PAPER, Ring, RUST, T, type Figure } from "@/app/components/draw"

// 3분 원리 그림의 공통 부품. 폭 360, 글자 13 이상(draw.tsx 규칙).
//  - 움직여야 이해되는 것만 움직인다(SPIN 을 그림 안에 한 번 넣음). 기기에서 움직임 줄이기를 켜면 멈춘다.
//  - 길이로 보이는 값은 실제 비율대로 그린다. 크게 보이려고 바꾸면 그렇다고 그림 설명에 적는다.
export type Figs = Record<string, Figure>

export const SPIN = `@keyframes pr-spin{to{transform:rotate(360deg)}}.pr-spin{animation:pr-spin linear infinite}@media (prefers-reduced-motion:reduce){.pr-spin{animation:none}}`
/** (x,y) 둘레로 sec 초에 한 바퀴. start = 처음 각도 */
export const Turn = ({ x, y, sec, start = 0, children }: { x: number; y: number; sec?: number; start?: number; children: ReactNode }) =>
  <g transform={`translate(${x} ${y}) rotate(${start})`}><g className={sec ? "pr-spin" : undefined} style={sec ? { animationDuration: `${sec}s`, transformOrigin: "0 0" } : undefined}>{children}</g></g>
/** 전동기 단면: 바깥 띠의 주황 덩이 = 자기장, 안쪽 원의 금 = 회전자 */
export const Motor = ({ x, y, field, rotor, lag = 0 }: { x: number; y: number; field?: number; rotor?: number; lag?: number }) => (
  <g>
    <circle cx={x} cy={y} r={52} fill="none" stroke={LINE} strokeWidth={14} />
    <Turn x={x} y={y} sec={field}><path d="M-17 -49A52 52 0 0 1 17 -49" fill="none" stroke={AMP} strokeWidth={14} /><path d="M17 -57l11 13l-15 4z" fill={RUST} /></Turn>
    <circle cx={x} cy={y} r={36} fill="#FBF1E6" stroke={INK} strokeWidth={2} />
    <Turn x={x} y={y} sec={rotor} start={-lag}><line x1={0} y1={0} x2={0} y2={-34} stroke={INK} strokeWidth={4} /><circle cx={0} cy={-26} r={6} fill={INK} /></Turn>
    <Dot x={x} y={y} r={5} />
  </g>
)
/** 둥근 화살표: (x,y) 둘레를 위에서부터 시계 방향으로 deg 만큼 */
export const Arc = ({ x, y, r, deg, c = RUST }: { x: number; y: number; r: number; deg: number; c?: string }) => {
  const at = (t: number): [number, number] => [x + r * Math.sin(t), y - r * Math.cos(t)], e = (deg * Math.PI) / 180, [x2, y2] = at(e), [x1, y1] = at(e - 0.28)
  return <g><C at={at} a={0} b={e - 0.2} c={c} w={4} /><A p={[x1, y1, x2, y2]} c={c} w={4} /></g>
}
/** 이어진 네모 n 개(몫). first = 첫 칸 색 */
export const Parts = ({ x, y, w, h = 34, n, labels, first = AMP, rest = PAPER }: { x: number; y: number; w: number; h?: number; n: number; labels: string[]; first?: string; rest?: string }) =>
  <g>{Array.from({ length: n }, (_, i) => <g key={i}><rect x={x + i * w} y={y} width={w} height={h} fill={i ? rest : first} stroke={INK} strokeWidth={1.5} /><T x={x + i * w + w / 2} y={y + h / 2 + 5} b>{labels[i]}</T></g>)}</g>
export const Bits = ({ x, y, v, w = 30, h = 32, f = PAPER, c = INK }: { x: number; y: number; v: string; w?: number; h?: number; f?: string; c?: string }) =>
  <g>{[...v].map((b, i) => <g key={i}><rect x={x + i * w} y={y} width={w} height={h} fill={f} stroke={INK} strokeWidth={1.5} /><T x={x + i * w + w / 2} y={y + h / 2 + 6} s={18} c={c} b>{b}</T></g>)}</g>

/** 전류계와 옆길. i = [들어온 전류, 전류계, 옆길], w = 옆길 전류의 굵기 */
export const Shunt = ({ y, i, w, wide, name }: { y: number; i: [string, string, string]; w: number; wide?: boolean; name: string }) => (
  <g>
    <L p={[20, y + 45, 90, y + 45]} /><L p={[90, y + 12, 90, y + 78]} /><L p={[90, y + 12, 270, y + 12]} /><L p={[90, y + 78, 270, y + 78]} /><L p={[270, y + 12, 270, y + 78]} /><L p={[270, y + 45, 340, y + 45]} />
    <Dot x={90} y={y + 45} /><Dot x={270} y={y + 45} />
    <Ring x={180} y={y + 12} r={17} f="#FBF1E6" s={15}>A</Ring><Box x={wide ? 150 : 155} y={y + (wide ? 65 : 69)} w={wide ? 60 : 50} h={wide ? 26 : 18} f={AMP} />
    <A p={[28, y + 45, 76, y + 45]} c={RUST} w={w + 1} /><T x={52} y={y + 32} c={RUST} b>{i[0]}</T>
    <A p={[102, y + 12, 146, y + 12]} c={RUST} w={2} /><T x={124} y={y + 1} c={RUST} b>{i[1]}</T>
    <A p={[102, y + 78, 146, y + 78]} c={RUST} w={w} /><T x={120} y={y + 101} c={RUST} b>{i[2]}</T>
    <T x={220} y={y + 1} a="start">전류계</T><T x={180} y={y + 108}>{name}</T>
  </g>
)

/** 가로 막대 견주기: [이름, 값, 오른쪽 글, 색]. 길이는 값에 비례 */
export const Compare = ({ y = 20, rows, max, gap = 50 }: { y?: number; rows: [name: string, value: number, text: string, color?: string][]; max?: number; gap?: number }) => {
  const top = max ?? Math.max(...rows.map((r) => r[1]))
  return <g>{rows.map(([n, v, t, c = AMP], i) => <g key={n}><T x={20} y={y + i * gap} a="start" b>{n}</T><T x={340} y={y + i * gap} a="end" c={RUST} b>{t}</T><rect x={20} y={y + 7 + i * gap} width={Math.max(2, (320 * v) / top)} height={18} fill={c} stroke={INK} strokeWidth={1.5} /></g>)}</g>
}
/** 세로 줄로 나눈 두 칸 제목 */
export const Halves = ({ l, r, h }: { l: string; r: string; h: number }) => <g><T x={90} y={18} b>{l}</T><T x={270} y={18} b>{r}</T><L p={[180, 8, 180, h - 6]} c={LINE} w={1} /></g>
/** 곡선: x0 에서 폭 w, 가운데 y0. f(0~1) 은 위로 높이(픽셀) */
export const Plot = ({ x, y, w, f, c = RUST, d, lw }: { x: number; y: number; w: number; f: (t: number) => number; c?: string; d?: boolean; lw?: number }) =>
  <C at={(t) => [x + t * w, y - f(t)]} a={0} b={1} n={120} c={c} d={d} w={lw} />
