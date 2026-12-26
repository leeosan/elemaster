// 눌러 보는 래더(PLC 기본개념, 2026-12-26)의 계산. 글로 적은 래더를 읽어 한 스캔씩 돌린다. 그림은 src/app/plc/LadderLab.tsx.
//  - 한 줄 = "조건 -> 출력". 조건: 빈칸 = 직렬 · ( a | b ) = 병렬 · P0 = a접점 · /P0 = b접점 · ^P0 = 양변환(P) · ~P0 = 음변환(N) · [< T0 10] = 비교 · [<=3 1 D0 4] = 세 값 비교(1 ≤ D0 ≤ 4) · D0.4 = D0 에 든 수의 4번 비트.
//  - 출력: P40 = 코일 · SET P40 · RST C0 · TON T0 30 · CTU C0 3 · MOV 0 D0 …. 계산 명령 이름 끝에 P 를 붙이면 조건이 켜지는 순간 한 번만.
//  - LS ELECTRIC XGK/XGB 명령의 동작을 따른다(XGK 초급 교육자료·XGK/XGB 명령어집): 타이머는 0.1초 단위, TMR 은 RST 로만 지워짐,
//    TMON 은 도는 동안 입력 무시, TRTG 는 다시 켜질 때마다 처음부터, CTR 은 설정값 다음 펄스에 0, DIV 는 몫 D · 나머지 D+1, MUL 은 D · D+1. MAX·MIN·SUM 은 첫 칸, 결과, 개수.
//  - 번호: P·M 의 끝 한 자리는 16진 비트, 앞은 워드(P40 = 워드 4 의 0번 비트). 계산 명령에 쓴 P0004 는 그 워드 전체.
export const DT = 10 // 한 스캔(ms)

export type Cell = { t: "cell"; id: number; kind: "a" | "b" | "up" | "down"; dev: string } | { t: "cell"; id: number; kind: "cmp"; op: string; of: string[] }
export type Net = Cell | { t: "and"; of: Net[] } | { t: "or"; of: Net[] }
export type Out = { id: number; op: string; args: string[] }
export type Rung = { net: Net; outs: Out[] }
/** 누름: [입력, 켜는 초, 끄는 초] */
export type Press = [dev: string, from: number, to: number]
/** 눌러 보는 예 하나: 래더와, 처음에 보일 누름 순서 */
export type Lab = {
  lines: string[]
  /** 번호 → 이름. 버튼·램프(PB_A, PL_A …)는 IO 에 있어 적지 않아도 된다. 비교는 "< T0 10" 처럼 식으로 적는다. */
  name?: Record<string, string>
  /** 타임차트 줄. "#T0" = 켜짐·꺼짐 대신 현재값 */
  watch: string[]
  demo: Press[]
  /** 차트 길이(초)와 처음에 멈춰 보일 순간 */
  sec: number
  at: number
  /** 숫자로 보일 것(D0, C0 …) */
  show?: string[]
}
/** 시뮬레이터·실기 안내와 같은 자리 */
export const IO: Record<string, string> = {
  P0: "PB_A", P1: "PB_B", P2: "PB_C", P3: "SS_A", P4: "SS_B", P5: "SS_C",
  P40: "PL_A", P41: "PL_B", P42: "PL_C", P43: "PL_D", P44: "PL_E", F93: "1초 클록", F99: "늘 켜짐",
}

const KIND = { "/": "b", "^": "up", "~": "down" } as const

export function parse(lines: string[]): Rung[] {
  let id = 0
  return lines.map((line) => {
    const [cond, out] = line.split("->")
    const tk = cond.match(/\[[^\]]*\]|[()|]|[^\s()|[\]]+/g) ?? []
    let i = 0
    const or = (): Net => {
      const of = [and()]
      while (tk[i] === "|") { i++; of.push(and()) }
      return of.length === 1 ? of[0] : { t: "or", of }
    }
    const and = (): Net => {
      const of: Net[] = []
      while (i < tk.length && tk[i] !== "|" && tk[i] !== ")") {
        const s = tk[i++]
        if (s === "(") { of.push(or()); i++ }
        else if (s[0] === "[") { const [op, ...v] = s.slice(1, -1).trim().split(/\s+/); of.push({ t: "cell", id: id++, kind: "cmp", op, of: v }) }
        else { const k = KIND[s[0] as keyof typeof KIND]; of.push({ t: "cell", id: id++, kind: k ?? "a", dev: k ? s.slice(1) : s }) }
      }
      return of.length === 1 ? of[0] : { t: "and", of }
    }
    const net = or()
    const outs = out.split(";").map((o) => { const a = o.trim().split(/\s+/); return a.length === 1 ? { id: id++, op: "OUT", args: a } : { id: id++, op: a[0], args: a.slice(1) } })
    return { net, outs }
  })
}

/** 화면에 그릴 한 순간. live = 조건이 이어진 접점, hot = 그 접점 오른쪽까지 이어짐, run = 출력까지 이어진 줄 */
export type Snap = { t: number; live: boolean[]; hot: boolean[]; run: boolean[]; bit: Record<string, boolean>; num: Record<string, number> }

type Tc = { q: boolean; v: number; go: boolean; pv: number }
const COUNT = new Set(["CTU", "CTD", "CTR", "CTUD"]), TIMER = new Set(["TON", "TOFF", "TMR", "TMON", "TRTG"])
const CMP: Record<string, (a: number, b: number) => boolean> = {
  "=": (a, b) => a === b, "<>": (a, b) => a !== b, ">": (a, b) => a > b, "<": (a, b) => a < b, ">=": (a, b) => a >= b, "<=": (a, b) => a <= b,
}
/** 워드 하나는 부호 있는 16비트: −32768 ~ 32767 */
const signed = (n: number) => ((n & 0xffff) ^ 0x8000) - 0x8000
/** P40 → P4.0 (워드 4 의 0번 비트) */
const bitKey = (d: string) => `${d[0]}${Number(d.slice(1, -1) || 0)}.${d.slice(-1)}`

export class Plc {
  t = 0
  live: boolean[] = []
  hot: boolean[] = []
  run: boolean[] = []
  private on = new Set<string>()
  private d = new Map<string, number>()
  private tc = new Map<string, Tc>()
  private was: boolean[] = []
  private rungs: Rung[]

  constructor(rungs: Rung[]) { this.rungs = rungs }

  bit(dev: string): boolean {
    if (dev === "F99") return true
    if (dev === "F93") return this.t % 1000 < 500
    if (dev[0] === "T" || dev[0] === "C") return this.tc.get(dev)?.q ?? false
    if (dev[0] === "D") { const [d, b] = dev.split("."); return ((this.num(d) >> parseInt(b, 16)) & 1) === 1 }
    return this.on.has(bitKey(dev))
  }

  num(s: string): number {
    if (/^-?\d+$/.test(s)) return Number(s)
    if (s[0] === "T") return Math.floor((this.tc.get(s)?.v ?? 0) / 100)
    if (s[0] === "C") return this.tc.get(s)?.v ?? 0
    if (s[0] === "D") return this.d.get(s) ?? 0
    let n = 0
    for (let i = 0; i < 16; i++) if (this.on.has(`${s[0]}${Number(s.slice(1))}.${i.toString(16).toUpperCase()}`)) n |= 1 << i
    return signed(n)
  }

  /** 입력을 읽고 → 위에서 아래로 한 번 계산. 끝나면 시각이 DT 만큼 간다. */
  scan(inputs: ReadonlySet<string>) {
    for (const k of [...this.on]) if (k.startsWith("P0.")) this.on.delete(k)
    for (const d of inputs) this.on.add(bitKey(d))
    this.rungs.forEach((r, i) => {
      const c = this.flow(r.net, true)
      this.run[i] = c
      for (const o of r.outs) this.exec(o, c)
    })
    this.t += DT
  }

  private flow(n: Net, from: boolean): boolean {
    if (n.t === "and") return n.of.reduce((p, x) => this.flow(x, p), from)
    if (n.t === "or") return n.of.map((x) => this.flow(x, from)).some(Boolean)
    let c: boolean
    if (n.kind === "cmp") { const v = n.of.map((s) => this.num(s)), ok = CMP[n.op.replace("3", "")]; c = v.slice(1).every((x, i) => ok(v[i], x)) }
    else {
      const b = this.bit(n.dev), w = this.was[n.id] ?? false
      this.was[n.id] = b
      c = n.kind === "a" ? b : n.kind === "b" ? !b : n.kind === "up" ? b && !w : !b && w
    }
    this.live[n.id] = c
    this.hot[n.id] = c && from
    return c && from
  }

  private put(dev: string, v: boolean) { if (v) this.on.add(bitKey(dev)); else this.on.delete(bitKey(dev)) }

  private store(s: string, v: number) {
    const n = v & 0xffff
    if (s[0] === "D") { this.d.set(s, signed(n)); return }
    for (let i = 0; i < 16; i++) {
      const k = `${s[0]}${Number(s.slice(1))}.${i.toString(16).toUpperCase()}`
      if (n & (1 << i)) this.on.add(k); else this.on.delete(k)
    }
  }

  private exec({ id, op, args: a }: Out, c: boolean) {
    const edge = c && !this.was[id]
    this.was[id] = c
    if (op === "OUT") return this.put(a[0], c)
    if (op === "SET") { if (c) this.put(a[0], true); return }
    if (op === "FF") { if (edge) this.put(a[0], !this.bit(a[0])); return }
    if (op === "RST") {
      if (!c) return
      const x = this.tc.get(a[0])
      if (x) { x.v = x.go && a[0][0] === "C" ? x.pv : 0; x.q = false; if (a[0][0] === "T") x.go = false } else this.put(a[0], false)
      return
    }
    if (TIMER.has(op)) return this.timer(op, a[0], this.num(a[1]) * 100, c, edge)
    if (COUNT.has(op)) return this.count(op, a, c, edge)
    const once = op.length > 2 && op.endsWith("P")
    if (!(once ? edge : c)) return
    const [x, y, z] = a, n = (s: string) => this.num(s), next = (s: string, k = 1) => s[0] + (Number(s.slice(1)) + k)
    const span = () => Array.from({ length: n(z) }, (_, i) => n(next(x, i)))
    switch (once ? op.slice(0, -1) : op) {
      case "MOV": return this.store(y, n(x))
      case "INC": return this.store(x, n(x) + 1)
      case "DEC": return this.store(x, n(x) - 1)
      case "ADD": return this.store(z, n(x) + n(y))
      case "SUB": return this.store(z, n(x) - n(y))
      case "MUL": { const r = n(x) * n(y); this.store(z, r); return this.store(next(z), Math.floor(r / 65536)) }
      case "DIV": { const p = n(x), q = n(y); if (!q) return; this.store(z, Math.trunc(p / q)); return this.store(next(z), p % q) }
      case "WOR": return this.store(z, n(x) | n(y))
      case "WAND": return this.store(z, n(x) & n(y))
      case "WXOR": return this.store(z, n(x) ^ n(y))
      case "CMOV": return this.store(y, ~n(x))
      case "ABS": return this.store(x, Math.abs(n(x)))
      case "MAX": return this.store(y, Math.max(...span()))
      case "MIN": return this.store(y, Math.min(...span()))
      case "SUM": return this.store(y, span().reduce((a, v) => a + v, 0))
      default: throw new Error(`모르는 명령 ${op}`)
    }
  }

  private cell(dev: string): Tc {
    let x = this.tc.get(dev)
    if (!x) this.tc.set(dev, x = { q: false, v: 0, go: false, pv: 0 })
    return x
  }

  // go = 앞 스캔부터 시간이 가고 있었나(켜진 스캔은 0 에서 시작)
  private timer(op: string, dev: string, pv: number, c: boolean, edge: boolean) {
    const x = this.cell(dev)
    if (op === "TON" || op === "TMR") {
      if (x.go) x.v = Math.min(pv, x.v + DT)
      if (!c && op === "TON") x.v = 0
      x.go = c
      x.q = op === "TON" ? c && x.v >= pv : x.v >= pv
      return
    }
    const start = op === "TOFF" ? c : edge && (op === "TRTG" || !x.q)
    if (start) { x.v = pv; x.q = true; x.go = op !== "TOFF"; if (op === "TOFF") return; return }
    if (!x.q) return
    if (x.go) x.v = Math.max(0, x.v - DT)
    x.go = true
    if (x.v === 0) { x.q = false; x.go = false }
  }

  // CTD 는 설정값에서 내려온다(go = 내려 세기). 리셋하면 설정값으로 돌아간다.
  private count(op: string, a: string[], c: boolean, edge: boolean) {
    const x = this.cell(a[0])
    if (op === "CTD") {
      x.pv = this.num(a[1])
      if (!x.go) { x.go = true; x.v = x.pv }
      if (edge && x.v > 0) x.v--
      x.q = x.v === 0
      return
    }
    if (op === "CTUD") {
      const up = this.bit(a[1]), dn = this.bit(a[2]), ku = `${a[0]}u`, kd = `${a[0]}d`
      if (c) { if (up && !this.on.has(ku)) x.v++; if (dn && !this.on.has(kd) && x.v > 0) x.v-- }
      if (up) this.on.add(ku); else this.on.delete(ku)
      if (dn) this.on.add(kd); else this.on.delete(kd)
      x.q = x.v >= this.num(a[3])
      return
    }
    const pv = this.num(a[1])
    if (edge) x.v = op === "CTR" && x.v >= pv ? 0 : x.v + 1
    x.q = x.v >= pv
  }

  snap(bits: string[], nums: string[]): Snap {
    return {
      t: this.t, live: [...this.live], hot: [...this.hot], run: [...this.run],
      bit: Object.fromEntries(bits.map((d) => [d, this.bit(d)])), num: Object.fromEntries(nums.map((d) => [d, this.num(d)])),
    }
  }
}

export const pressed = (demo: Press[], ms: number) => new Set(demo.filter(([, a, b]) => ms >= a * 1000 && ms < b * 1000).map(([d]) => d))

/** 타임차트 한 줄: 값이 바뀐 [시각(ms), 값]. "#T0" 처럼 적으면 켜짐·꺼짐 대신 현재값. */
export type Track = [number, number][]
export const read = (p: Plc, w: string) => (w[0] === "#" ? p.num(w.slice(1)) : Number(p.bit(w)))
export function note(tracks: Track[], watch: string[], p: Plc, at: number) {
  watch.forEach((w, i) => { const v = read(p, w), k = tracks[i]; if (!k.length || k[k.length - 1][1] !== v) k.push([at, v]) })
}

/** 정해 둔 누름대로 처음부터 to(ms)까지 돌린다 */
export function play(rungs: Rung[], demo: Press[], watch: string[], to: number) {
  const p = new Plc(rungs), tracks: Track[] = watch.map(() => [])
  for (let ms = 0; ms <= to; ms += DT) { p.scan(pressed(demo, ms)); note(tracks, watch, p, ms) }
  return { p, tracks }
}

/** 화면을 읽어 주는 도구와 검색에 쓰는 말: "1번 줄: PB_A(P0) 켜짐, PB_B(P1) 꺼짐이면 PL_A(P40)" */
export function describe(rungs: Rung[], name: (d: string) => string): string {
  const say = (d: string) => (name(d) ? `${name(d)}(${d})` : d)
  const STATE = { a: "켜짐", b: "꺼짐", up: "켜지는 순간", down: "꺼지는 순간" }
  const net = (n: Net): string => n.t === "cell" ? (n.kind === "cmp" ? n.of.join(` ${n.op.replace("3", "")} `) : `${say(n.dev)} ${STATE[n.kind]}`)
    : n.t === "and" ? n.of.map((x) => (x.t === "or" ? `(${net(x)})` : net(x))).join(", ") : n.of.map(net).join(" 또는 ")
  const out = (o: Out) => (o.op === "OUT" ? say(o.args[0]) : [o.op, ...o.args].join(" "))
  return rungs.map((r, i) => `${i + 1}번 줄: ${net(r.net)}이면 ${r.outs.map(out).join(", ")}`).join(". ")
}
