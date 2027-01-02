// 카르노맵 점검: 2·3·4변수의 모든 진리표(4 + 16 + 65,536 꼴)와 X 가 든 표(2·3변수는 모두, 4변수는 표본)에서
// 식·묶음·이유·논리 회로·래더가 진리표와 같은지, 식이 가장 짧은지 본다. 회로는 화면에 그리는 선을 그대로 따라가며 계산한다.
// 쓰는 법: npx tsx scripts/check-karnaugh.ts (약 1분). 나누어 동시에 돌리기: … check-karnaugh.ts 1/4, 2/4, 3/4, 4/4
import { CONFIGS, getGroupRects, cellToMinterm, primeMinterms, reasonOf, shownGroups, simplify, wrapOf, type CellValue } from "../src/lib/karnaugh"
import { ladderOf, logicOf, type Pin, type Wire } from "../src/lib/karnaugh-circuit"

const fail = (what: string, v: CellValue[]): never => { throw new Error(`${what}: ${v.join("")}`) }

/** 식 글자를 그대로 읽어 계산한다 */
const evalExpr = (e: string, vars: string[], m: number) => {
  const bit = (c: string) => (m >> (vars.length - 1 - vars.indexOf(c))) & 1
  return e === "0" ? 0 : e === "1" ? 1 : Number(e.split(" + ").some((t) => [...t.matchAll(/([a-d])('?)/g)].every((x) => bit(x[1]) === (x[2] ? 0 : 1))))
}

/** 가장 짧은 식의 값(항 수 × 100 + 글자 수)을 계산 코드와 따로 구한다: 0 에서 시작해 항을 하나씩 더해 모든 함수에 이르는 최단 거리 */
function shortest(n: number) {
  const cubes: [number, number][] = []
  for (let c = 0; c < 3 ** n; c++) {
    const p = Array.from({ length: n }, (_, i) => "01-"[Math.floor(c / 3 ** i) % 3]).join("")
    let mask = 0
    for (let m = 0; m < 1 << n; m++) if ([...p].every((k, i) => k === "-" || Number(k) === ((m >> (n - 1 - i)) & 1))) mask |= 1 << m
    cubes.push([mask, 100 + p.replace(/-/g, "").length])
  }
  const dist = new Map<number, number>([[0, 0]]), at: number[][] = [[0]]
  for (let d = 0; d < at.length; d++) for (const f of at[d] ?? []) if (dist.get(f) === d) for (const [m, c] of cubes) {
    const g = f | m
    if (d + c < (dist.get(g) ?? Infinity)) { dist.set(g, d + c); (at[d + c] ??= []).push(g) }
  }
  return dist
}

// ── 선 따라가기
const on = ([x, y]: Pin, p: number[]) => {
  for (let i = 0; i + 3 < p.length; i += 2) if (x >= Math.min(p[i], p[i + 2]) - 0.01 && x <= Math.max(p[i], p[i + 2]) + 0.01 && y >= Math.min(p[i + 1], p[i + 3]) - 0.01 && y <= Math.max(p[i + 1], p[i + 3]) + 0.01) return true
  return false
}
function nets(wires: Wire[]) {
  const up = wires.map((_, i) => i), find = (i: number): number => (up[i] === i ? i : (up[i] = find(up[i])))
  const ends = wires.map(({ p }): Pin[] => [[p[0], p[1]], [p[p.length - 2], p[p.length - 1]]])
  for (const { p } of wires) for (let i = 0; i + 3 < p.length; i += 2) if (p[i] !== p[i + 2] && p[i + 1] !== p[i + 3]) throw new Error("비스듬한 선")
  wires.forEach((a, i) => wires.forEach((b, j) => { if (i !== j && ends[i].some((e) => on(e, b.p))) up[find(i)] = find(j) }))
  // 서로 다른 선이 같은 줄에서 겹치면 이어진 것처럼 보인다
  const segs = wires.flatMap(({ p }, i) => Array.from({ length: p.length / 2 - 1 }, (_, k) => ({ i, a: p.slice(k * 2, k * 2 + 4) })))
  for (const s of segs) for (const t of segs) if (find(s.i) !== find(t.i)) for (const [u, v] of [[0, 1], [1, 0]])
    if (s.a[u] === s.a[u + 2] && t.a[u] === t.a[u + 2] && Math.abs(s.a[u] - t.a[u]) < 3 && Math.min(Math.max(s.a[v], s.a[v + 2]), Math.max(t.a[v], t.a[v + 2])) - Math.max(Math.min(s.a[v], s.a[v + 2]), Math.min(t.a[v], t.a[v + 2])) > 0.01) throw new Error("다른 선끼리 겹침")
  return (q: Pin) => { const i = wires.findIndex((w) => on(q, [w.p[0], w.p[1], w.p[0], w.p[1]]) || on(q, [...w.p.slice(-2), ...w.p.slice(-2)])); if (i < 0) throw new Error(`끊긴 자리 ${q}`); return find(i) }
}

const seen = new Map<string, number>()
let wide = 0, tall = 0
/** 같은 묶음으로 그린 회로는 한 번만 따라간다. 결과 = 입력마다 켜짐을 비트로 */
function circuits(groups: ReturnType<typeof shownGroups>, vars: string[], v: CellValue[]) {
  const key = vars.length + groups.map((g) => g.prime).join()
  if (seen.has(key)) return seen.get(key)!
  const bit = (name: string, m: number) => ((m >> (vars.length - 1 - vars.indexOf(name))) & 1) === 1
  const c = logicOf(groups, vars), net = nets(c.wires), l = ladderOf(groups, vars)
  const gates = c.gates.map((g) => ({ k: g.k, ins: g.ins.map(net), out: net(g.out) })), ins = c.inputs.map((i) => ({ name: i.name, n: net(i.at) })), out = net(c.out)
  const ladder = [l.left, l.right, ...l.wires], ln = nets(ladder)
  const cs = l.contacts.map((k) => ({ ...k, a: ln([k.x1, k.y]), b: ln([k.x2, k.y]) })), hot = ln([l.left.p[0], l.left.p[1]]), a = ln([l.coil.x1, l.coil.y])
  if (ln([l.coil.x2, l.coil.y]) !== ln([l.right.p[0], l.right.p[1]])) fail("코일이 오른쪽 모선에 안 닿음", v)
  // 세 갈래로 만나는 곳에는 점이 있고, 점은 이어진 곳에만 있어야 한다
  for (const { wires, dots } of [c, l]) {
    for (const d of dots) if (wires.filter((w) => on(d, w.p)).length < 2) fail("떠 있는 점", v)
    for (const w of wires) for (const e of [w.p.slice(0, 2), w.p.slice(-2)] as Pin[]) {
      const mid = wires.some((o) => o !== w && on(e, o.p) && ![o.p.slice(0, 2), o.p.slice(-2)].some((q) => q[0] === e[0] && q[1] === e[1]))
      if (mid && !dots.some((d) => d[0] === e[0] && d[1] === e[1])) fail("점이 빠진 이음", v)
    }
  }
  const xs = [...c.wires, ...ladder].flatMap((w, i) => w.p.filter((_, k) => k % 2 === 0).map((x) => x - (i < c.wires.length ? c.x0 : l.x0)))
  if (Math.min(...xs) < 6 || Math.max(...xs) > 354 || c.out[0] + 15 - c.x0 > 360) fail("그림 폭을 넘음", v)
  wide = Math.max(wide, ...xs); tall = Math.max(tall, c.h, l.h)
  let r = 0
  for (let m = 0; m < 1 << vars.length; m++) {
    const val = new Map(ins.map((i) => [i.n, bit(i.name, m)]))
    for (const k of ["NOT", "AND", "OR"]) for (const g of gates) if (g.k === k) {
      const q = g.ins.map((i) => { if (!val.has(i)) fail("값이 없는 게이트 입력", v); return val.get(i)! })
      if (val.has(g.out)) fail("출력끼리 이어짐", v)
      val.set(g.out, k === "NOT" ? !q[0] : k === "AND" ? q.every(Boolean) : q.some(Boolean))
    }
    const live = new Set([hot])
    for (let more = true; more;) { more = false; for (const k of cs) if (bit(k.name, m) !== k.nc && live.has(k.a) !== live.has(k.b)) { live.add(k.a); live.add(k.b); more = true } }
    if (val.get(out) !== live.has(a)) fail("논리 회로와 래더가 다름", v)
    if (val.get(out)) r |= 1 << m
  }
  seen.set(key, r)
  return r
}

let ties = 0
function check(v: CellValue[], best: Map<number, number>) {
  const config = CONFIGS[Math.log2(v.length)], r = simplify(v, config), groups = shownGroups(r, config)
  let got = 0
  v.forEach((w, m) => { const e = evalExpr(r.expr, config.vars, m); if (w !== "X" && e !== w) fail(`식 ${r.expr} 이 ${m}번에서 다름`, v); got |= e << m })
  if (r.ties > 1) ties++
  // 묶음: 0 을 안 덮고 1 을 모두 덮으며, 그린 사각형이 칸과 같고, 이유가 식의 항과 같다
  const cells = new Set(groups.flatMap((g) => g.cells))
  v.forEach((w, m) => { if ((w === 0 && cells.has(m)) || (w === 1 && !cells.has(m))) fail("묶음이 1 과 다름", v) })
  for (const g of groups) {
    const rects = getGroupRects(g.cells, config), drawn = rects.flatMap((q) => Array.from({ length: q.rowSpan * q.colSpan }, (_, i) => cellToMinterm(q.row + Math.floor(i / q.colSpan), q.col + (i % q.colSpan), config)))
    if (drawn.length !== g.cells.length || [...drawn].sort().join() !== [...g.cells].sort().join()) fail("그린 묶음이 다름", v)
    const w = wrapOf(g.cells, config)
    if (rects.length !== (w.row ? 2 : 1) * (w.col ? 2 : 1)) fail("양 끝 묶음", v)
    const { kept, gone } = reasonOf(g.cells, config)
    if ((kept.map((k) => k.name + (k.on ? "" : "'")).join("") || "1") !== g.term || g.cells.length !== 1 << gone.length || primeMinterms(g.prime).length !== g.cells.length) fail("이유가 항과 다름", v)
    // 번호를 붙일, 이 묶음에만 든 1 칸이 있어야 한다
    if (!g.cells.some((m) => v[m] === 1 && groups.every((o) => o === g || !o.cells.includes(m))) && r.expr !== "1") fail("혼자 덮는 칸이 없음", v)
  }
  if (r.expr !== "0" && r.expr !== "1" && circuits(groups, config.vars, v) !== got) fail("회로가 식과 다름", v)
  // 가장 짧은가: X 를 어떻게 정하든 이보다 짧은 식이 없어야 한다
  let one = 0
  const xs: number[] = []
  v.forEach((w, m) => { if (w === 1) one |= 1 << m; else if (w === "X") xs.push(m) })
  let min = Infinity
  for (let k = 0; k < 1 << xs.length; k++) min = Math.min(min, best.get(xs.reduce((a, m, i) => ((k >> i) & 1 ? a | (1 << m) : a), one))!)
  const cost = one === 0 ? 0 : groups.length * 100 + groups.reduce((a, g) => a + g.prime.replace(/-/g, "").length, 0)
  if (cost !== min) fail(`더 짧은 식이 있음(${cost} > ${min}) ${r.expr}`, v)
}

const [part, parts] = (process.argv[2] ?? "1/1").split("/").map(Number)
const mine = (i: number) => i % parts === part - 1
for (const n of [2, 3, 4]) {
  const size = 1 << n, best = shortest(n)
  if (best.size !== 2 ** size) throw new Error("빠진 함수")
  for (let f = 0; f < 2 ** size; f++) if (mine(f)) check(Array.from({ length: size }, (_, m) => ((f >> m) & 1) as 0 | 1), best)
  console.log(`${n}변수: 진리표 ${2 ** size}개 모두 맞음`)
  let x = 0
  if (n < 4) for (let c = 0; c < 3 ** size; c++, x++) if (mine(c)) check(Array.from({ length: size }, (_, m) => ([0, 1, "X"] as const)[Math.floor(c / 3 ** m) % 3]), best)
  else { let s = 7; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647; for (; x < 20000; x++) { const p = 0.1 + rnd() * 0.4; const v = Array.from({ length: size }, (): CellValue => (rnd() < p ? "X" : rnd() < 0.5 ? 1 : 0)); if (mine(x)) check(v, best) } }
  console.log(`${n}변수: X 가 든 표 ${x}개${n < 4 ? "(모든 경우)" : "(표본)"} 맞음`)
}
if (parts > 1) console.log(`위 수 가운데 ${part}/${parts} 몫만 확인`)
console.log(`서로 다른 회로 ${seen.size}개를 선을 따라가며 확인. 가장 긴 그림 높이 ${tall}, 답이 여럿인 표 ${ties}개`)
