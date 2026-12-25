import type { ReactNode } from "react"
import { Con, Dot, INK, L, Not, Ring, T } from "@/app/components/draw"

// 필답 문제 글(DB pildap_questions)의 @gates · @ladder 줄을 그림으로 바꾼다. 문제마다 따로 그리지 않고 식에서 바로 그린다.
//  @gates X = OR(AND(A,B),NOT(C)); Y = …   적은 그대로 게이트로. NOR(A) 처럼 하나만 적으면 두 입력을 묶어 그린다.
//  @ladder X = B(A + C̄); Y = …             곱 = 직렬, 더하기 = 병렬, 윗줄 = b접점.
export type Drawn = { h: number; alt: string; body: ReactNode; note?: string }
const VAR = "[A-Z]\u0304?[₀-₉]*"
/** "RL = 식; GL = 식" → [이름, 식][] */
const outs = (s: string) => s.split(";").map((x) => { const i = x.indexOf("="); return [x.slice(0, i).trim(), x.slice(i + 1).trim()] as const })
const Name = ({ s }: { s: string }) => {
  const [, head, sub] = s.normalize("NFD").match(/^(.*?)([₀-₉]*)$/u)!
  const t = head.replace("\u0304", "")
  return <>{t === head ? t : <Not>{t}</Not>}{sub}</>
}

// ── 접점 회로
type E = { v: string; nc: boolean } | { ser: E[] } | { par: E[] }
function parse(src: string): E {
  const tok = src.normalize("NFD").match(new RegExp(`${VAR}|[()+]`, "g")) ?? []
  let i = 0
  const sum = (): E => { const k = [mul()]; while (tok[i] === "+") { i++; k.push(mul()) } return k.length > 1 ? { par: k } : k[0] }
  const mul = (): E => {
    const k: E[] = []
    while (i < tok.length && tok[i] !== "+" && tok[i] !== ")") {
      const t = tok[i++]
      if (t === "(") { k.push(sum()); i++ } else k.push({ v: t.replace("\u0304", ""), nc: t.includes("\u0304") })
    }
    return k.length > 1 ? { ser: k } : k[0]
  }
  return sum()
}
const CH = 46, CW = 52, BAR = 5
const size = (e: E): { w: number; h: number } => {
  if ("v" in e) return { w: CW + (e.v.length > 1 ? 6 : 0), h: CH }
  const k = ("ser" in e ? e.ser : e.par).map(size)
  return "ser" in e ? { w: Math.max(...k.map((s) => s.w)), h: k.reduce((a, s) => a + s.h, 0) } : { w: k.reduce((a, s) => a + s.w, 0), h: Math.max(...k.map((s) => s.h)) + BAR * 2 }
}
/** e 를 (x,y) 에서 아래로 h 만큼 그린다. 들어가고 나오는 선은 x 자리. */
function draw(e: E, x: number, y: number, h: number, key: string): ReactNode {
  const own = size(e).h, pad = (h - own) / 2
  if (pad > 0) return <g key={key}><L p={[x, y, x, y + pad]} /><L p={[x, y + h - pad, x, y + h]} />{draw(e, x, y + pad, own, "in")}</g>
  if ("v" in e) return <Con key={key} x={x} y={y} h={h} nc={e.nc}>{e.v}</Con>
  if ("ser" in e) { let at = y; return <g key={key}>{e.ser.map((k, i) => { const s = size(k).h, g = draw(k, x, at, s, `${i}`); at += s; return g })}</g> }
  let at = x
  const xs = e.par.map((k) => { const v = at; at += size(k).w; return v }), end = xs[xs.length - 1], t = y + BAR, b = y + h - BAR
  return <g key={key}><L p={[x, y, x, t]} /><L p={[x, b, x, y + h]} /><L p={[x, t, end, t]} /><L p={[x, b, end, b]} />
    {xs.slice(0, -1).map((v) => <g key={v}><Dot x={v} y={t} r={3.5} /><Dot x={v} y={b} r={3.5} /></g>)}
    {e.par.map((k, i) => draw(k, xs[i], t, b - t, `${i}`))}</g>
}
export function ladder(src: string): Drawn {
  const all = outs(src).map(([name, ex]) => { const e = parse(ex); return { name, ex, e, ...size(e) } })
  const gap = 14, total = all.reduce((a, o) => a + o.w, 0) + gap * (all.length - 1), H = Math.max(...all.map((o) => o.h)), top = 12, ring = top + 12 + H + 24, bottom = ring + 28
  let at = Math.max(14, (360 - total) / 2 + 8)
  const xs = all.map((o) => { const v = at; at += o.w + gap; return v })
  return {
    h: bottom + 12, alt: `유접점 회로: ${all.map((o) => `${o.name} = ${o.ex}`).join(", ")}`,
    body: <><L p={[Math.max(6, xs[0] - 34), top, Math.min(354, at - 10), top]} w={2.5} /><L p={[Math.max(6, xs[0] - 34), bottom, Math.min(354, at - 10), bottom]} w={2.5} />
      {all.map((o, i) => <g key={o.name}><Dot x={xs[i]} y={top} /><Dot x={xs[i]} y={bottom} /><L p={[xs[i], top, xs[i], top + 12]} />{draw(o.e, xs[i], top + 12, H, "e")}<L p={[xs[i], top + 12 + H, xs[i], bottom]} /><Ring x={xs[i]} y={ring} r={15}><Name s={o.name} /></Ring></g>)}</>,
  }
}

// ── 게이트 회로
type G = { v: string; y: number } | { g: string; k: G[]; y: number; h: number; pins: number[] }
const HEAD = /^(AND|OR|NOT|NAND|NOR|XOR)\(/
const PIN = 18, ROW = 28
function tree(src: string, at: { y: number }): G {
  const s = src.replace(/\s/g, "")
  let i = 0
  const node = (): G => {
    const m = s.slice(i).match(HEAD)
    if (!m) { const v = s.slice(i).match(/^[^,()]+/)![0]; i += v.length; return { v, y: 0 } }
    i += m[0].length
    const k: G[] = []
    for (;;) { k.push(node()); if (s[i++] === ")") break }
    return { g: m[1], k, y: 0, h: 0, pins: [] }
  }
  const place = (n: G) => {
    if (!("g" in n)) { n.y = at.y; at.y += ROW; return }
    const flat = n.k.every((c) => !("g" in c))
    if (flat) { n.k.forEach((c, j) => { c.y = at.y + j * PIN }); at.y += PIN * (n.k.length - 1) + ROW } else n.k.forEach(place)
    const m = n.k.length
    n.y = (n.k[0].y + n.k[m - 1].y) / 2
    n.pins = flat ? n.k.map((c) => c.y) : m === 1 ? [n.y] : n.k.map((_, j) => n.y + (j - (m - 1) / 2) * (m > 3 ? 13 : 16))
    n.h = n.g === "NOT" ? 20 : Math.max(32, n.pins[m - 1] - n.pins[0] + 14)
  }
  const root = node()
  place(root)
  return root
}
const depth = (n: G): number => ("g" in n ? 1 + Math.max(...n.k.map(depth)) : 0)
const leaves = (n: G): string[] => ("g" in n ? n.k.flatMap(leaves) : [n.v])
/** 게이트 몸통. (x,y) = 왼쪽 가운데. 나가는 자리의 x 를 돌려준다. */
const wide = (g: string) => (g === "NOT" ? 27 : g === "NAND" || g === "NOR" ? 42 : 34)
const Shape = ({ g, x, y, h }: { g: string; x: number; y: number; h: number }) => {
  const r = h / 2, and = g === "AND" || g === "NAND", neg = g === "NAND" || g === "NOR"
  const d = g === "NOT" ? `M${x} ${y - 10}L${x + 19} ${y}L${x} ${y + 10}Z` : and ? `M${x} ${y - r}h16C${x + 40} ${y - r} ${x + 40} ${y + r} ${x + 16} ${y + r}h-16Z` : `M${x} ${y - r}Q${x + 22} ${y - r} ${x + 34} ${y}Q${x + 22} ${y + r} ${x} ${y + r}Q${x + 10} ${y} ${x} ${y - r}Z`
  return <g stroke={INK} strokeWidth={2} fill="#FBF1E6" strokeLinejoin="round"><path d={d} />{g === "XOR" && <path d={`M${x - 6} ${y - r}Q${x + 4} ${y} ${x - 6} ${y + r}`} fill="none" />}{(neg || g === "NOT") && <circle cx={x + (neg ? 38 : 23)} cy={y} r={4} />}</g>
}
function gate(n: G, right: number, col: number, key: string): ReactNode {
  if (!("g" in n)) return null
  const x = right - wide(n.g), back = n.g === "OR" || n.g === "NOR" || n.g === "XOR" ? 5 : 0, m = n.k.length, from = x - (col - 42)
  const tied = m === 1 && n.g !== "NOT"
  return <g key={key}>
    {n.k.map((c, j) => {
      const p = n.pins[j], up = j < m / 2, rank = up ? j : m - 1 - j, turn = x - 7 - rank * 8, start = "g" in c ? from : from - 4
      return <g key={j}><L p={Math.abs(c.y - p) < 0.5 ? [start, p, x + back, p] : [start, c.y, turn, c.y, turn, p, x + back, p]} />
        {!("g" in c) && <T x={start - 4} y={c.y + 5} a="end" b><Name s={c.v} /></T>}{gate(c, from, col, `${j}`)}</g>
    })}
    {tied && <><Dot x={x - 8} y={n.y} r={3.5} /><L p={[x + back, n.y - 8, x - 8, n.y - 8, x - 8, n.y + 8, x + back, n.y + 8]} /></>}
    <Shape g={n.g} x={x} y={n.y} h={n.h} />
  </g>
}
export function gates(src: string): Drawn {
  const at = { y: 18 }
  const all = outs(src).map(([name, ex]) => ({ name, ex, t: tree(ex, at) }))
  const deep = Math.max(...all.map((o) => depth(o.t))), col = Math.min(74, (360 - 24 - 40) / deep)
  // 가운데에 오도록 오른쪽 끝을 정한다
  const right = Math.min(322, (360 + deep * col + 24 - 36) / 2), names = all.flatMap((o) => leaves(o.t))
  return {
    h: at.y - ROW + 20, alt: `게이트 회로: ${all.map((o) => `${o.name} = ${o.ex}`).join(", ")}`,
    note: new Set(names).size < names.length ? "같은 글자는 같은 입력선입니다." : undefined,
    body: <>{all.map((o) => <g key={o.name}>{"g" in o.t ? gate(o.t, right, col, "r") : <><T x={right - deep * col + 6} y={o.t.y + 5} a="end" b><Name s={o.t.v} /></T><L p={[right - deep * col + 10, o.t.y, right, o.t.y]} /></>}
      <L p={[right, o.t.y, right + 14, o.t.y]} /><T x={right + 18} y={o.t.y + 5} a="start" b><Name s={o.name} /></T></g>)}</>,
  }
}
