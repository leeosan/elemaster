// 그림에서 읽은 표 → 주소 배정 → LS PLC 명령 (LOAD·AND·OR·OUT·TON·CTU·RST·END). 2026-12-25 "이미지 → PLC"
//  - 명령은 실기 시뮬레이터 ⑦ 의 내장 PLC 가 받는 것만 쓴다. 블록 명령(AND LOAD·OR LOAD)이 없어, 묶음이 둘 이상이면 하나는 보조 비트에 먼저 담는다.
//  - 주소: 스위치·센서 = P0000~, 출력 = P0040~(시뮬레이터·XBC 와 같음), 보조 릴레이 = M. 비트 주소 = 워드 10진 세 자리 + 비트 16진 한 자리.
import { cleanName, contactsOf, isName, LogicError, parseLogic, type Contact, type Logic } from "./logic"

/** 코일 한 줄. coils = 나란히 이어진 코일들(공통선은 "@1"), x·y = 보낸 그림에서 코일이 있는 자리(px). */
export type Rung = { coils: string[]; logic: string; x: number | null; y: number | null }
export type Timer = { name: string; seconds: number; guess?: boolean }   // guess = 그림에 시간이 없어 임시로 둔 값
export type Counter = { name: string; count: number; reset: string }
export type Kind = "sequence" | "ladder" | "condition" | "other"
export type Reading = { kind: Kind; title: string; rungs: Rung[]; timers: Timer[]; counters: Counter[]; unsure: { coil: string; note: string }[] }

export type Use = "input" | "output" | "inner" | "timer" | "counter" | "common"
/** 기구 하나. bit = 타이머 순시접점 자리(쓰는 회로에서만). */
export type Device = { name: string; use: Use; addr: string; bit?: string }
export type Op = "LOAD" | "AND" | "OR" | "OUT" | "TON" | "CTU" | "RST" | "END"
export type Line = { op: Op; not?: boolean; addr?: string; n?: number; note?: string }
export type Mode = "short" | "relay"   // short = 윗줄부터 차례로, relay = 접점을 스캔 끝에 한꺼번에(릴레이처럼)
export type Program = { lines: Line[]; devices: Map<string, Device>; rungs: Map<number, Logic>; errors: { rung: number; text: string }[] }

export const DEFAULT_SECONDS = 3
export const lineText = (l: Line) => [l.op, l.not && "NOT", l.addr, l.n].filter((x) => x !== undefined && x !== false).join(" ")

const bitAddr = (area: string, word: number, i: number) => area + String(word + (i >> 4)).padStart(3, "0") + (i & 15).toString(16).toUpperCase()
const natural = (a: string, b: string) => a.localeCompare(b, "ko", { numeric: true })
const INPUT_ORDER = [/^PB/, /^SS|^COS|^SW/, /^LS/, /^(?!EOCR|EOL|OL|OCR|THR)/]
const OUTPUT_ORDER = [/^MC/, /^(?!BZ|BUZ)/]
const rank = (order: RegExp[], n: string) => { const i = order.findIndex((r) => r.test(n)); return i < 0 ? order.length : i }
const INNER = /^(K|R|X|M|S|CR|MR|RY|AR)\d*$/

export const isTimer = (n: string, r: Reading) => /^T\d*$/.test(n) || r.timers.some((t) => t.name === n)
export const isCounter = (n: string, r: Reading) => r.counters.some((c) => c.name === n)

/** 이름마다 자리를 정한다. own = 화면에서 고친 주소(이름 → 주소). */
function assign(r: Reading, logics: Map<number, Logic>, own: Record<string, string>): Map<string, Device> {
  const coils = [...new Set(r.rungs.flatMap((x) => x.coils))]
  const contacts = [...logics.values(), ...r.counters.flatMap((c) => { try { return [parseLogic(c.reset)] } catch { return [] } })].flatMap(contactsOf)
  const inputs = [...new Set(contacts.map((c) => c.name))].filter((n) => !coils.includes(n) && n[0] !== "@")
  const useOf = (n: string): Use =>
    n[0] === "@" ? "common" : isCounter(n, r) ? "counter" : isTimer(n, r) ? "timer" : /^M/i.test(own[n] ?? "") ? "inner" : /^P/i.test(own[n] ?? "") ? "output" : INNER.test(n) ? "inner" : "output"
  const out = new Map<string, Device>()
  const taken = new Set(Object.values(own))
  const next = (area: string, word: number) => { for (let i = 0; ; i++) { const a = bitAddr(area, word, i); if (!taken.has(a)) { taken.add(a); return a } } }
  const byNumber = (n: string, area: string, word: number) => {
    const d = /(\d{1,2})$/.exec(n)?.[1]
    const a = d === undefined ? null : area === "M" ? "M" + String(word + Number(d.padStart(2, "0")[0])).padStart(3, "0") + d.slice(-1) : area + d.padStart(4, "0")
    if (a && !taken.has(a)) { taken.add(a); return a }
    if (area === "M") return next("M", word)
    for (let i = 0; ; i++) { const t = area + String(i).padStart(4, "0"); if (!taken.has(t)) { taken.add(t); return t } }
  }
  const put = (names: string[], use: Use, addr: (n: string) => string) => { for (const n of names) out.set(n, { name: n, use, addr: own[n] ?? addr(n) }) }
  const pick = (u: Use) => coils.filter((n) => useOf(n) === u).sort(natural)
  put(inputs.sort((a, b) => rank(INPUT_ORDER, a) - rank(INPUT_ORDER, b) || natural(a, b)), "input", () => next("P", 0))
  put(pick("output").sort((a, b) => rank(OUTPUT_ORDER, a) - rank(OUTPUT_ORDER, b) || natural(a, b)), "output", () => next("P", 4))
  put(pick("inner"), "inner", (n) => byNumber(n, "M", 0))
  put(pick("timer"), "timer", (n) => byNumber(n, "T", 0))
  put(pick("counter"), "counter", (n) => byNumber(n, "C", 0))
  put(pick("common"), "common", (n) => byNumber(n, "M", 20))
  for (const n of pick("timer")) if (contacts.some((c) => c.name === n && !c.timed)) out.get(n)!.bit = byNumber(n, "M", 10)
  return out
}

export function buildProgram(r: Reading, own: Record<string, string> = {}, mode: Mode = "short"): Program {
  const rungs = new Map<number, Logic>(), errors: Program["errors"] = []
  const seen = new Map<string, number>()
  r.rungs.forEach((x, i) => {
    const fail = (text: string) => errors.push({ rung: i, text })
    if (x.coils.length === 0) fail("코일 이름이 없습니다")
    for (const c of x.coils) {
      if (!isName(c)) fail(`코일 이름 '${c}' 을(를) 쓸 수 없습니다`)
      else if (seen.has(c)) fail(`${c} 코일이 두 번 나옵니다(${seen.get(c)! + 1}번 줄)`)
      else seen.set(c, i)
    }
    try {
      const n = parseLogic(x.logic)
      for (const c of contactsOf(n)) {
        if (c.timed && !isTimer(c.name, r)) fail(`${c.name} 은(는) 타이머가 아니라 한시접점이 없습니다`)
        if (c.name[0] === "@" && !r.rungs.some((y) => y.coils[0] === c.name)) fail(`공통선 ${c.name} 줄이 없습니다`)
      }
      rungs.set(i, n)
    } catch (e) { if (e instanceof LogicError) fail(e.message); else throw e }
  })
  const resets = new Map<string, Logic>()
  for (const c of r.counters) {
    try { if (c.reset.trim()) resets.set(c.name, parseLogic(c.reset)) }
    catch (e) { if (e instanceof LogicError) errors.push({ rung: -1, text: `${c.name} 되돌림: ${e.message}` }); else throw e }
  }
  const commons = new Map(r.rungs.flatMap((x, i) => (x.coils[0]?.[0] === "@" && rungs.has(i) ? [[x.coils[0], rungs.get(i)!] as const] : [])))
  const loops = (name: string, trail: string[]): boolean => trail.includes(name) || contactsOf(commons.get(name) ?? { k: "s", kids: [] }).some((c) => c.name[0] === "@" && loops(c.name, [...trail, name]))
  r.rungs.forEach((x, i) => { if (commons.has(x.coils[0]) && loops(x.coils[0], [])) errors.push({ rung: i, text: `공통선 ${x.coils[0]} 이(가) 돌고 돌아 자기 자신으로 이어집니다` }) })
  const devices = assign(r, rungs, own)
  const byAddr = new Map<string, string>()
  for (const d of devices.values()) {
    const same = byAddr.get(d.addr)
    if (same) errors.push({ rung: -1, text: `${same} 와(과) ${d.name} 의 주소가 ${d.addr} 로 같습니다` })
    byAddr.set(d.addr, d.name)
  }
  const lines: Line[] = []
  const done: Program = { lines, devices, rungs, errors }
  if (errors.length) return done

  // 공통선: 한 번만 쓰이거나 접점 하나뿐이면 그 자리에 바로 풀어 쓴다
  const uses = new Map<string, number>()
  for (const n of [...rungs.values(), ...resets.values()]) for (const c of contactsOf(n)) uses.set(c.name, (uses.get(c.name) ?? 0) + 1)
  const inline = (n: Logic): Logic => {
    if (n.k !== "c") return { k: n.k, kids: n.kids.map(inline).flatMap((x) => (x.k === n.k ? x.kids : [x])) }
    const body = n.nc ? undefined : commons.get(n.name)
    return body && (uses.get(n.name) === 1 || body.k === "c") ? inline(body) : n
  }

  let helpers = 0, shadows = 0
  type Term = { addr: string; nc: boolean; note?: string }
  const term = (c: Contact): Term => {
    const d = devices.get(c.name)!
    return { addr: c.timed || !d.bit ? d.addr : d.bit, nc: c.nc, note: c.name[0] === "@" ? `공통선 ${c.name.slice(1)}` : c.name + (d.use === "timer" ? (c.timed ? " 한시" : " 순시") : "") }
  }
  const emit = (n: Logic) => {
    if (n.k === "c") { const t = term(n); lines.push({ op: "LOAD", not: t.nc, addr: t.addr, note: t.note }); return }
    if (n.kids.length === 0) { lines.push({ op: "LOAD", not: true, addr: "M0999", note: "늘 켜짐(쓰지 않는 비트의 b접점)" }); return }
    const main = Math.max(0, n.kids.findIndex((x) => x.k !== "c"))
    const terms = n.kids.map((x, i): Term | null => {
      if (i === main) return null
      if (x.k === "c") return term(x)
      emit(x)
      const addr = bitAddr("M", 30, helpers++)
      lines.push({ op: "OUT", addr, note: "묶음 보조" })
      return { addr, nc: false, note: "묶음 보조" }
    })
    emit(n.kids[main])
    for (const t of terms) if (t) lines.push({ op: n.k === "s" ? "AND" : "OR", not: t.nc, addr: t.addr, note: t.note })
  }
  // 공통선은 쓰는 줄보다 먼저
  const made = new Set<string>()
  const needCommon = (n: Logic) => {
    for (const c of contactsOf(n)) {
      if (c.name[0] !== "@" || made.has(c.name)) continue
      made.add(c.name)
      const body = inline(commons.get(c.name)!)
      needCommon(body)
      emit(body)
      lines.push({ op: "OUT", addr: devices.get(c.name)!.addr, note: `공통선 ${c.name.slice(1)}` })
    }
  }
  const drive = (coils: string[]) => {
    for (const c of coils) {
      const d = devices.get(c)!
      if (d.use === "timer") {
        if (d.bit) lines.push({ op: "OUT", addr: d.bit, note: c + " 순시" })
        lines.push({ op: "TON", addr: d.addr, n: Math.round((r.timers.find((t) => t.name === c)?.seconds ?? DEFAULT_SECONDS) * 10), note: c })
      } else if (d.use === "counter") {
        const k = r.counters.find((x) => x.name === c)!
        lines.push({ op: "CTU", addr: d.addr, n: k.count, note: c })
        const back = resets.get(c)
        if (back) { const n = inline(back); needCommon(n); emit(n); lines.push({ op: "RST", addr: d.addr, note: c + " 되돌림" }) }
      } else lines.push({ op: "OUT", addr: d.addr, note: c })
    }
  }

  // 릴레이처럼: 모든 코일을 먼저 계산해 두었다가 스캔 끝에 한꺼번에 켜고 끈다.
  // 서로 막는 짝(인터록)은 조건이 같은 순간에 맞으면 둘 다 켜질 수 있어, 뒤엣것은 앞엣것이 방금 켜졌는지 한 번 더 본다.
  const mustBeOff = (n: Logic): string[] =>
    n.k !== "c" ? (n.k === "s" ? n.kids.flatMap(mustBeOff) : []) : n.name[0] === "@" ? (n.nc ? [] : mustBeOff(commons.get(n.name)!)) : n.nc && !n.timed ? [n.name] : []
  const tail: { from: string; coils: string[]; blockers: string[] }[] = []
  r.rungs.forEach((x, i) => {
    if (x.coils[0][0] === "@") return
    const n = inline(rungs.get(i)!)
    needCommon(n)
    emit(n)
    if (mode === "short") { drive(x.coils); return }
    const from = bitAddr("M", 40, shadows++)
    lines.push({ op: "OUT", addr: from, note: x.coils.join("·") + " 미리 계산" })
    tail.push({ from, coils: x.coils, blockers: mustBeOff(n) })
  })
  tail.forEach((t, i) => {
    lines.push({ op: "LOAD", addr: t.from, note: t.coils.join("·") + " 미리 계산" })
    for (const before of tail.slice(0, i)) if (before.blockers.some((b) => t.coils.includes(b)))
      for (const c of before.coils) if (t.blockers.includes(c)) { const k = term({ k: "c", name: c, nc: true, timed: false }); lines.push({ op: "AND", not: true, addr: k.addr, note: `${c} 이(가) 먼저 켜졌으면 막음` }) }
    drive(t.coils)
  })
  lines.push({ op: "END" })
  return done
}

/** 화면에서 고친 주소를 "P0003" 꼴로. 못 쓰면 까닭을 돌려준다. */
export function checkAddr(use: Use, text: string): { addr: string } | { error: string } {
  const t = cleanName(text)
  const m = /^([PMTC])(\d{0,4}?)([0-9A-F])$/.exec(t)
  const areas = use === "timer" ? "T" : use === "counter" ? "C" : use === "common" ? "M" : use === "input" ? "PM" : "PM"
  if (!m || !areas.includes(m[1])) return { error: `${areas.split("").join("·")} 주소로 적으세요 (예: ${use === "input" ? "P0003" : use === "timer" ? "T0001" : use === "counter" ? "C0001" : "P0041"})` }
  if ((m[1] === "T" || m[1] === "C") && !/\d/.test(m[3])) return { error: "번호는 숫자로 적으세요" }
  return { addr: m[1] + m[2].padStart(3, "0").slice(-3) + m[3] }
}
