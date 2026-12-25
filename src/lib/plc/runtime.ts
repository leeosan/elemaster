// 작은 PLC: 명령을 위에서 아래로 한 번씩(스캔) 계산한다. 규칙은 실기 시뮬레이터 ⑦ 의 내장 PLC(Core PlcMemory)와 같다.
import type { Line } from "./program"

export class Plc {
  private bits = new Map<string, boolean>()
  private timers = new Map<string, { on: boolean; ms: number; preset: number }>()
  private counters = new Map<string, { was: boolean; n: number; preset: number }>()
  constructor(private lines: Line[]) {}

  get(a: string): boolean {
    if (a[0] === "T") { const t = this.timers.get(a); return !!t && t.on && t.ms >= t.preset }
    if (a[0] === "C") { const c = this.counters.get(a); return !!c && c.n >= c.preset }
    return this.bits.get(a) ?? false
  }
  set(a: string, v: boolean) { this.bits.set(a, v) }
  timer(a: string) { return this.timers.get(a) }
  counter(a: string) { return this.counters.get(a) }

  scan() {
    let acc = false
    for (const l of this.lines) {
      const a = l.addr!
      switch (l.op) {
        case "LOAD": acc = this.get(a) !== !!l.not; break
        case "AND": acc = acc && this.get(a) !== !!l.not; break
        case "OR": acc = acc || this.get(a) !== !!l.not; break
        case "OUT": this.bits.set(a, acc); break
        case "RST":
          if (!acc) break
          if (a[0] === "C") { const c = this.counters.get(a); if (c) c.n = 0 }
          else if (a[0] === "T") { const t = this.timers.get(a); if (t) t.ms = 0 }
          else this.bits.set(a, false)
          break
        case "TON": {
          let t = this.timers.get(a)
          if (!t) this.timers.set(a, (t = { on: false, ms: 0, preset: 0 }))
          t.preset = (l.n ?? 0) * 100
          if (!acc) t.ms = 0
          t.on = acc
          break
        }
        case "CTU": {
          let c = this.counters.get(a)
          if (!c) this.counters.set(a, (c = { was: false, n: 0, preset: 0 }))
          c.preset = l.n ?? 0
          if (acc && !c.was) c.n++
          c.was = acc
          break
        }
        case "END": return
      }
    }
  }

  /** 켜진 타이머만 흐른다. */
  advance(ms: number) { for (const t of this.timers.values()) if (t.on && t.ms < t.preset) t.ms = Math.min(t.preset, t.ms + ms) }

  /** 가장 먼저 끝나는 타이머까지 남은 시간 (없으면 0). */
  nextTimer(): number {
    let left = 0
    for (const t of this.timers.values()) if (t.on && t.ms < t.preset && (!left || t.preset - t.ms < left)) left = t.preset - t.ms
    return left
  }

  /** 화면에 그릴 때 쓰는 그 순간의 사본. */
  copy(): Plc {
    const c = new Plc(this.lines)
    c.bits = new Map(this.bits)
    for (const [a, t] of this.timers) c.timers.set(a, { ...t })
    for (const [a, n] of this.counters) c.counters.set(a, { ...n })
    return c
  }

  /** 스캔 사이에 달라진 것이 있는지 견줄 글. 시간은 step(ms) 단위로 본다. */
  state(step = 1): string {
    let s = ""
    for (const [a, v] of this.bits) if (v) s += a + ","
    for (const [a, t] of this.timers) s += a + (t.on ? Math.floor(t.ms / step) : "-") + ","
    for (const [a, c] of this.counters) s += a + c.n + ","
    return s
  }

  /** 멎을 때까지 스캔한다. 끝내 멎지 않으면 false(켜졌다 꺼졌다 함). */
  settle(max = 40): boolean {
    let before = this.state()
    for (let i = 0; i < max; i++) { this.scan(); const now = this.state(); if (now === before) return true; before = now }
    return false
  }
}
