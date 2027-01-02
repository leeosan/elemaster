import type { Group } from "./karnaugh"

// 간소화한 식을 논리 회로와 래더로 그릴 자리(좌표)만 계산한다. 그리는 곳은 src/app/tools/karnaugh/Explain.tsx.
// scripts/check-karnaugh.ts 가 이 좌표의 선을 따라가며 회로가 식과 같은지 본다: 끝점이 다른 선에 닿으면 이어진 것, 그냥 지나가면 안 이어진 것.

/** g = 묶음 차례(같은 색으로 그림), -1 = 같이 쓰는 선 */
export type Wire = { p: number[]; g: number }
export type Pin = [x: number, y: number]
export type GateBox = { k: "AND" | "OR" | "NOT"; x: number; y: number; h: number; ins: Pin[]; out: Pin; g: number }
export type Mark = { x: number; y: number; g: number }
export type Logic = { x0: number; h: number; inputs: { name: string; at: Pin }[]; wires: Wire[]; gates: GateBox[]; dots: Pin[]; labels: Mark[]; out: Pin }
export type Contact = { name: string; nc: boolean; x1: number; x2: number; y: number; g: number }
export type Ladder = { x0: number; h: number; left: Wire; right: Wire; wires: Wire[]; contacts: Contact[]; marks: Mark[]; dots: Pin[]; coil: { x1: number; x2: number; y: number } }

const lits = (prime: string, vars: string[]) => vars.flatMap((name, i) => (prime[i] === "-" ? [] : [{ name, on: prime[i] === "1" }]))
/** 폭 360 그림의 가운데에 오도록 왼쪽 끝을 정한다 */
const center = (w: number) => (w - 360) / 2

export function logicOf(groups: Group[], vars: string[]): Logic {
  const rows = groups.map((g) => lits(g.prime, vars))
  const wires: Wire[] = [], gates: GateBox[] = [], dots: Pin[] = [], labels: Mark[] = [], inputs: Logic["inputs"] = []
  // 세로줄: 변수마다 그대로 쓰는 줄과 NOT 을 거친 줄. 쓰는 것만 세운다.
  const rail = new Map<string, { x: number; top: number; taps: number[] }>()
  let x = 16
  for (const name of vars) {
    const uses = (on: boolean) => rows.some((r) => r.some((l) => l.name === name && l.on === on))
    const pos = uses(true), neg = uses(false)
    if (!pos && !neg) continue
    inputs.push({ name, at: [x, 22] })
    if (pos) { rail.set(name + 1, { x, top: 22, taps: [] }); if (neg) { wires.push({ p: [x, 32, x + 22, 32, x + 22, 42], g: -1 }); dots.push([x, 32]); x += 22 } }
    else wires.push({ p: [x, 22, x, 42], g: -1 })
    if (neg) { gates.push({ k: "NOT", x, y: 42, h: 20, ins: [[x, 42]], out: [x, 69], g: -1 }); rail.set(name + 0, { x, top: 69, taps: [] }) }
    x += 24
  }
  const ax = x + 4, ox = ax + 101, n = rows.length
  // 줄마다 AND. 글자가 하나면 게이트 없이 선만.
  let y = 78
  const ends = rows.map((r, g) => {
    const h = r.length > 1 ? Math.max(30, r.length * 11) : 10
    const cy = y + 20 + h / 2
    labels.push({ x: ax + 16, y: y + 13, g })
    y += 28 + h
    const ins = r.map((l, i): Pin => [ax, r.length > 1 ? cy + (i - (r.length - 1) / 2) * 11 : cy])
    r.forEach((l, i) => { const t = rail.get(l.name + Number(l.on))!; t.taps.push(ins[i][1]); wires.push({ p: [t.x, ins[i][1], ...ins[i]], g: -1 }) })
    if (r.length === 1) return ins[0]
    const out: Pin = [ax + 36, cy]
    gates.push({ k: "AND", x: ax, y: cy, h, ins, out, g })
    return out
  })
  for (const t of rail.values()) { const end = Math.max(...t.taps); wires.push({ p: [t.x, t.top, t.x, end], g: -1 }); for (const q of t.taps) if (q !== end) dots.push([t.x, q]) }
  // OR 로 모은다. 위쪽 줄은 바깥일수록 오른쪽에서, 아래쪽 줄도 바깥일수록 오른쪽에서 꺾어 서로 만나지 않는다.
  let out: Pin = [ox + 44, ends[0][1]]
  if (n === 1) wires.push({ p: [...ends[0], ...out], g: 0 })
  else {
    const h = Math.max(32, n * 9 + 10), cy = (ends[0][1] + ends[n - 1][1]) / 2
    const ins = ends.map((_, i): Pin => { const q = (i - (n - 1) / 2) * 9, s = (q / (h / 2) + 1) / 2; return [ox + 18 * s * (1 - s), cy + q] })
    ends.forEach((e, i) => {
      const bend = ox - 8 - 7 * (e[1] < ins[i][1] ? i : n - 1 - i)
      wires.push({ p: e[1] === ins[i][1] ? [...e, ...ins[i]] : [...e, bend, e[1], bend, ins[i][1], ...ins[i]], g: i })
    })
    gates.push({ k: "OR", x: ox, y: cy, h, ins, out: [ox + 36, cy], g: -1 })
    out = [ox + 44, cy]
    wires.push({ p: [ox + 36, cy, ...out], g: -1 })
  }
  return { x0: center(ox + 66), h: y + 4, inputs, wires, gates, dots, labels, out }
}

export function ladderOf(groups: Group[], vars: string[]): Ladder {
  const rows = groups.map((g) => lits(g.prime, vars)), n = rows.length
  const X = 14, W = 52, first = X + 32, join = first + Math.max(...rows.map((r) => r.length)) * W + 8, right = join + 84, yOf = (i: number) => 40 + i * 54
  const wires: Wire[] = [], contacts: Contact[] = [], marks: Mark[] = [], dots: Pin[] = []
  rows.forEach((r, g) => {
    const y = yOf(g)
    let from = X
    marks.push({ x: X + 20, y, g })
    r.forEach((l, i) => {
      const c = first + W * (i + 0.5)
      wires.push({ p: [from, y, c - 6, y], g })
      contacts.push({ name: l.name, nc: !l.on, x1: c - 6, x2: c + 6, y, g })
      from = c + 6
    })
    wires.push({ p: [from, y, join, y], g })
  })
  if (n > 1) { wires.push({ p: [join, yOf(0), join, yOf(n - 1)], g: -1 }); for (let i = 0; i < n - 1; i++) dots.push([join, yOf(i)]) }
  const coil = { x1: join + 26, x2: join + 54, y: yOf(0) }, h = yOf(n - 1) + 28
  wires.push({ p: [join, yOf(0), coil.x1, yOf(0)], g: -1 }, { p: [coil.x2, yOf(0), right, yOf(0)], g: -1 })
  return { x0: center(right + X), h, left: { p: [X, 10, X, h - 6], g: -1 }, right: { p: [right, 10, right, h - 6], g: -1 }, wires, contacts, marks, dots, coil }
}
