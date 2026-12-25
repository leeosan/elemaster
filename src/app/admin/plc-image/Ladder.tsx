import type { ReactNode } from "react"
import type { Contact, Logic } from "@/lib/plc/logic"

// 래더 한 줄(SVG). 왼쪽 세로선 = 전원, 오른쪽 끝 = 코일. 켜져 있을 때(live)는 전기가 흐르는 데까지 굵게.
const CW = 80, RH = 56, WIRE = 28, COIL = 104
const INK = "#2B1D10", SOFT = "#75634D", HOT = "#C2410C", WARM = "#F6E1CA"

type Coil = { name: string; addr: string; lit?: boolean }
type Props = {
  logic: Logic
  coils: Coil[]
  addrOf: (c: Contact) => string
  closed?: (c: Contact) => boolean      // 주면 흐름을 그린다
  picked?: string                       // 고른 접점 자리 "0.1"
  onPick?: (path: number[]) => void
}

const size = (n: Logic): { w: number; h: number } => {
  if (n.k === "c" || n.kids.length === 0) return { w: 1, h: 1 }
  const all = n.kids.map(size)
  return n.k === "s"
    ? { w: all.reduce((a, x) => a + x.w, 0), h: Math.max(...all.map((x) => x.h)) }
    : { w: Math.max(...all.map((x) => x.w)), h: all.reduce((a, x) => a + x.h, 0) }
}
export const contactName = (c: Contact) => (c.name[0] === "@" ? `공통선 ${c.name.slice(1)}` : c.name) + (c.timed ? " 한시" : "")

export default function Ladder({ logic, coils, addrOf, closed, picked, onPick }: Props) {
  const out: ReactNode[] = []
  const wire = (x1: number, y1: number, x2: number, y2: number, hot: boolean) =>
    out.push(<line key={out.length} x1={x1} y1={y1} x2={x2} y2={y2} stroke={hot ? HOT : INK} strokeWidth={hot ? 3 : 1.6} strokeLinecap="round" />)

  const contact = (c: Contact, x: number, y: number, hot: boolean, path: number[]) => {
    const on = closed?.(c) ?? false, m = x + CW / 2, me = path.join("."), name = contactName(c)
    wire(x, y, m - 7, y, hot); wire(m + 7, y, x + CW, y, hot && on)
    const say = `${name} ${c.nc ? "b접점" : "a접점"}`
    out.push(
      <g key={out.length} {...(onPick ? {
        role: "button", tabIndex: 0, "aria-label": `${say} 고치기`, "aria-pressed": picked === me, className: "cursor-pointer outline-none [&:focus-visible>rect]:stroke-[2]",
        onClick: () => onPick(path), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick(path) } },
      } : {})}>
        <title>{say}</title>
        <rect x={x + 5} y={y - WIRE + 3} width={CW - 10} height={RH - 6} rx={4} fill={picked === me ? "#F6E1CA" : on ? WARM : "transparent"} stroke={picked === me ? HOT : "transparent"} />
        <line x1={m - 7} y1={y - 9} x2={m - 7} y2={y + 9} stroke={on ? HOT : INK} strokeWidth={2.4} />
        <line x1={m + 7} y1={y - 9} x2={m + 7} y2={y + 9} stroke={on ? HOT : INK} strokeWidth={2.4} />
        {c.nc && <line x1={m - 9} y1={y + 9} x2={m + 9} y2={y - 9} stroke={on ? HOT : INK} strokeWidth={2} />}
        <text x={m} y={y - 13} textAnchor="middle" fontSize={13} fontWeight={600} fill={INK}>{name}</text>
        <text x={m} y={y + 21} textAnchor="middle" fontSize={11.5} fill={SOFT}>{addrOf(c)}</text>
      </g>)
    return hot && on
  }
  /** (x, y) = 왼쪽 끝 선의 자리. 오른쪽 끝까지 흐르는지 돌려준다. */
  const draw = (n: Logic, x: number, y: number, hot: boolean, path: number[]): boolean => {
    if (n.k === "c") return contact(n, x, y, hot, path)
    if (n.kids.length === 0) { wire(x, y, x + CW, y, hot); return hot }
    if (n.k === "s") { let at = x, live = hot; n.kids.forEach((kid, i) => { live = draw(kid, at, y, live, [...path, i]); at += size(kid).w * CW }); return live }
    const right = x + size(n).w * CW
    let row = y, any = false
    const ends: { y: number; from: number; live: boolean }[] = []
    n.kids.forEach((kid, i) => {
      const s = size(kid), live = draw(kid, x, row, hot, [...path, i])
      ends.push({ y: row, from: x + s.w * CW, live }); any ||= live
      row += s.h * RH
    })
    const last = ends[ends.length - 1].y
    wire(x, y, x, last, hot); wire(right, y, right, last, any)
    for (const e of ends) if (e.from < right) wire(e.from, e.y, right, e.y, e.live)
    return any
  }

  const s = size(logic), left = 6, end = left + s.w * CW, W = end + COIL, H = Math.max(s.h, coils.length) * RH + 4
  const live = draw(logic, left, WIRE, !!closed, [])
  coils.forEach((c, i) => {
    const y = WIRE + i * RH, m = end + COIL / 2
    if (i > 0) wire(end, y - RH, end, y, live)
    wire(end, y, m - 24, y, live); wire(m + 24, y, W - 4, y, live)
    const plain = c.name[0] === "@"
    out.push(
      <g key={"c" + i}>
        {plain ? <rect x={m - 24} y={y - 12} width={48} height={24} rx={3} fill={c.lit ? WARM : "none"} stroke={c.lit ? HOT : SOFT} strokeDasharray="4 3" />
          : <ellipse cx={m} cy={y} rx={24} ry={13} fill={c.lit ? "#F0A04B" : "none"} stroke={c.lit ? HOT : INK} strokeWidth={2} />}
        <text x={m} y={y + 4.5} textAnchor="middle" fontSize={plain ? 12 : c.name.length > 5 ? 11 : 13} fontWeight={700} fill={INK}>{plain ? `공통 ${c.name.slice(1)}` : c.name}</text>
        <text x={m} y={y + 25} textAnchor="middle" fontSize={11.5} fill={SOFT}>{c.addr}</text>
      </g>)
  })
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="block max-w-full h-auto" role="img" aria-label={`${coils.map((c) => c.name).join("·")} 래더`}>
      <line x1={left} y1={4} x2={left} y2={H - 6} stroke={closed ? HOT : INK} strokeWidth={3} />
      <line x1={W - 3} y1={4} x2={W - 3} y2={H - 6} stroke={INK} strokeWidth={3} />
      {out}
    </svg>
  )
}
