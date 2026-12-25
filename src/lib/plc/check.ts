// 동작 시험 (2026-12-25 "이미지 → PLC")
//  - runExam: 공개문제 1~10번의 단계 시험. 시뮬레이터의 채점 자료(exam-steps.json: 조작 → 켜질 것·꺼질 것)를 만든 프로그램에 그대로 해 본다.
//  - inspect: 어떤 회로에나 하는 점검. 이상한 모양(코일 없는 접점, 한쪽만 막힌 접촉기 …)을 찾고, 스위치를 이리저리 눌러 보며 안 켜지는 코일, 같이 켜지면 안 되는 짝, 멎지 않는 회로를 찾는다.
//  - compare: 같은 그림을 두 번 읽은 표에서 뜻이 다른 코일을 찾는다(적는 차례가 달라도 뜻이 같으면 같은 것).
//  - sameMoves: 간단히 만든 프로그램이 릴레이 회로와 다르게 움직이는 때가 있는지 찾는다.
import { contactsOf, evalLogic, formatLogic, group, parseLogic, type Contact, type Logic } from "./logic"
import { DEFAULT_SECONDS, type Device, type Program, type Reading } from "./program"
import { Plc } from "./runtime"

export type Step = { id: string; title: string; text: string; do: Record<string, string | boolean | number>[]; on: string[]; off: string[] }
export type StepResult = { id: string; title: string; text: string; count: number; wrong: { name: string; want: boolean; missing: boolean }[] }

const SETTLE_MS = 100, MARGIN_MS = 200, TICK_MS = 10
const byHand = /^(EOCR|SS|LS|SEN|PB)/   // 사람이 움직이는 것은 견주지 않는다

export function runExam(p: Program, r: Reading, steps: Step[]): StepResult[] {
  const plc = new Plc(p.lines)
  const go = (ms: number) => { for (let t = 0; t < ms; t += TICK_MS) { plc.scan(); plc.advance(TICK_MS) } plc.scan() }
  const input = (name: string, on: boolean) => { const d = p.devices.get(name); if (d?.use === "input") plc.set(d.addr, on) }
  const secondsOf = (name: string) => r.timers.find((t) => t.name === name)?.seconds ?? DEFAULT_SECONDS
  return steps.map((s) => {
    for (const act of s.do) for (const [k, v] of Object.entries(act)) {
      const name = String(v)
      if (k === "wait") { go((typeof v === "number" ? v : secondsOf(name) * 1000) + MARGIN_MS); continue }
      if (k === "on" || k === "off") input(name, k === "on")
      if (k === "trip" || k === "reset") input("EOCR", k === "trip")
      if (k === "press") { input(name, true); go(SETTLE_MS); input(name, false) }
      go(SETTLE_MS)
    }
    const wrong: StepResult["wrong"] = []
    let count = 0
    for (const want of [true, false]) for (const full of want ? s.on : s.off) {
      if (byHand.test(full)) continue
      const [name, timed] = full.split(":")
      count++
      const d = p.devices.get(name)
      const got = !!d && isOn(plc, d, timed === "timed")
      if (!d || got !== want) wrong.push({ name: timed === "timed" ? `${name} 한시` : name, want, missing: !d })
    }
    return { id: s.id, title: s.title, text: s.text, count, wrong }
  })
}

/** 코일이 켜져 있는가. 타이머는 순시(세는 중)와 한시(다 셈)를 나눈다. */
export function isOn(plc: Plc, d: Device, timed = false): boolean {
  return d.use === "timer" && !timed ? !!plc.timer(d.addr)?.on : plc.get(d.addr)
}

/** 코일 이름이 가장 잘 맞는 공개문제 번호. 이름이 모자라면 null. */
export function guessExam(r: Reading, exams: Record<string, Step[]>, run: (steps: Step[]) => StepResult[]): string | null {
  const coils = new Set(r.rungs.flatMap((x) => x.coils))
  let best: { no: string; score: number } | null = null
  for (const [no, steps] of Object.entries(exams)) {
    const names = new Set(steps.flatMap((s) => [...s.on, ...s.off]).filter((n) => !byHand.test(n)).map((n) => n.split(":")[0]))
    if ([...names].filter((n) => coils.has(n)).length < names.size - 2) continue
    const res = run(steps), all = res.reduce((n, x) => n + x.count, 0), bad = res.reduce((n, x) => n + x.wrong.length, 0)
    const score = 1 - bad / all
    if (score > 0.6 && (!best || score > best.score)) best = { no, score }
  }
  return best?.no ?? null
}

/** bad = 움직임이 이상함, look = 잘못 읽었을 때 잘 나오는 모양(그림이 원래 그럴 수도 있어, 그 줄을 그림과 견줬으면 화면에서 뺀다). */
export type Finding = { level: "bad" | "look"; coils: string[]; text: string }

/** 어떤 회로에나 하는 점검. */
export function inspect(p: Program, r: Reading): { findings: Finding[]; moves: number } {
  const findings: Finding[] = []
  const add = (level: Finding["level"], coils: string[], text: string) => findings.push({ level, coils, text })
  const logicOf = new Map<string, Logic>()
  r.rungs.forEach((x, i) => x.coils.forEach((c) => logicOf.set(c, p.rungs.get(i)!)))
  const contacts = new Map<string, Contact[]>()
  for (const n of p.rungs.values()) for (const c of contactsOf(n)) contacts.set(c.name, [...(contacts.get(c.name) ?? []), c])
  const inputs = [...p.devices.values()].filter((d) => d.use === "input")
  for (const d of inputs) if (/^(K|MC|T|CR|MR|RY)\d*$/.test(d.name)) add("bad", [d.name], `${d.name} 접점은 있는데 ${d.name} 코일이 없습니다`)
  for (const d of p.devices.values()) if ((d.use === "timer" || d.use === "inner") && !contacts.has(d.name)) add("look", [d.name], `${d.name} 의 접점이 한 번도 쓰이지 않습니다`)

  // 서로 b접점으로 막은 짝(인터록)
  const coils = [...p.devices.values()].filter((d) => d.use !== "input" && d.use !== "common")
  const blocks = (a: string, b: string) => contactsOf(logicOf.get(a) ?? { k: "s", kids: [] }).some((c) => c.name === b && c.nc && !c.timed)
  // 번호를 잘못 읽으면 잘 나오는 모양: 접촉기끼리 한쪽만 막힘, 한 자리에 같은 접점이 두 번
  const contactors = coils.filter((d) => /^MC/.test(d.name))
  for (const a of contactors) for (const b of contactors)
    if (a !== b && blocks(a.name, b.name) && !blocks(b.name, a.name)) add("look", [b.name, a.name], `${a.name} 줄에는 ${b.name} 의 b접점이 있는데 ${b.name} 줄에는 ${a.name} 의 b접점이 없습니다`)
  r.rungs.forEach((x, i) => { for (const c of new Set(twice(p.rungs.get(i)!).map((y) => y.name))) add("look", [x.coils[0]], `${x.coils.join("·").replace("@", "공통선 ")} 줄에 ${c} 접점이 같은 자리에 두 번 있습니다`) })
  const pairs = coils.flatMap((a, i) => coils.slice(i + 1).filter((b) => blocks(a.name, b.name) && blocks(b.name, a.name)).map((b) => [a, b] as const))

  // 이리저리 눌러 보기: 늘 같은 차례가 나오게 정해 둔 난수
  let seed = 7
  const rnd = (n: number) => { seed = (seed * 48271) % 2147483647; return seed % n }
  const lit = new Set<string>(), both = new Set<string>(), shaky = new Set<string>()
  let moves = 0
  const plcs = () => new Plc(p.lines)
  let plc = plcs()
  const look = () => {
    if (!plc.settle()) {
      const seen = new Map<string, boolean>()
      for (let i = 0; i < 4; i++) { plc.scan(); for (const d of coils) { const v = isOn(plc, d); if (seen.has(d.name) && seen.get(d.name) !== v) shaky.add(d.name); seen.set(d.name, v) } }
    }
    for (const d of coils) if (isOn(plc, d)) lit.add(d.name)
    for (const [a, b] of pairs) if (isOn(plc, a) && isOn(plc, b)) both.add(`${a.name}·${b.name}`)
  }
  look()
  for (let i = 0; inputs.length && i < 3000; i++) {
    moves++
    if (i % 60 === 59) { plc = plcs(); look(); continue }
    if (rnd(4) === 0) { const left = plc.nextTimer(); if (left) { plc.advance(left); look(); continue } }
    const d = inputs[rnd(inputs.length)]
    if (/^PB/.test(d.name)) { plc.set(d.addr, true); look(); plc.set(d.addr, false) } else plc.set(d.addr, !plc.get(d.addr))
    look()
  }
  for (const d of coils) if (!lit.has(d.name)) add("bad", [d.name], `${d.name} 이(가) 어떻게 눌러도 켜지지 않습니다`)
  for (const x of both) add("bad", x.split("·"), `${x} 가 같이 켜집니다. 서로 막는 접점을 다시 보세요`)
  for (const x of shaky) add("bad", [x], `${x} 이(가) 켜졌다 꺼졌다를 되풀이할 때가 있습니다`)
  return { findings, moves }
}

/** 직렬 한 줄이나 병렬 한 묶음 안에 거듭 나온 접점. */
const twice = (n: Logic): Contact[] => (n.k === "c" ? [] : [
  ...n.kids.filter((x, i): x is Contact => x.k === "c" && n.kids.slice(0, i).some((y) => y.k === "c" && y.name === x.name && y.timed === x.timed)),
  ...n.kids.flatMap(twice),
])

/** 간단히 만든 프로그램이 릴레이처럼 만든 것과 똑같이 움직이는가. 같은 차례로 눌러 보며 코일을 견준다. */
export function sameMoves(a: Program, b: Program): boolean {
  let seed = 5
  const rnd = (n: number) => { seed = (seed * 48271) % 2147483647; return seed % n }
  const coils = [...a.devices.values()].filter((d) => d.use !== "input" && d.use !== "common")
  const inputs = [...a.devices.values()].filter((d) => d.use === "input")
  let two = [new Plc(a.lines), new Plc(b.lines)]
  const step = (act: (p: Plc) => void) => {
    const calm = two.map((p) => { act(p); return p.settle() })
    return calm.includes(false) || coils.every((d) => isOn(two[0], d) === isOn(two[1], d) && isOn(two[0], d, true) === isOn(two[1], d, true))
  }
  for (let i = 0; inputs.length && i < 3000; i++) {
    if (i % 60 === 0) two = [new Plc(a.lines), new Plc(b.lines)]
    const left = rnd(4) === 0 ? Math.max(...two.map((p) => p.nextTimer())) : 0
    if (left) { if (!step((p) => p.advance(left))) return false; continue }
    const d = inputs[rnd(inputs.length)]
    if (!step((p) => p.set(d.addr, !p.get(d.addr)))) return false
    if (/^PB/.test(d.name) && !step((p) => p.set(d.addr, false))) return false
  }
  return true
}

export type Difference = { coil: string; mine: string | null; other: string | null }

/** 같은 그림을 두 번 읽은 표를 견준다: 뜻이 다른 코일마다 두 식. 저쪽(b)의 식은 이쪽(a)의 공통선 이름으로 바꿔 준다. */
export function compare(a: Reading, b: Reading): Difference[] {
  const A = opened(a), B = opened(b)
  const mine = [...A.full].filter(([c]) => c[0] === "@")
  const inMyWords = (n: Logic): Logic => {
    if (n.k !== "c") return group(n.k, n.kids.map(inMyWords))
    if (n.name[0] !== "@") return n
    const body = B.full.get(n.name), same = body && mine.find(([, x]) => means(x, body))
    if (same) return { ...n, name: same[0] }
    return body && !n.nc ? inMyWords(B.own.get(n.name)!) : n
  }
  const coils = [...new Set([...A.full.keys(), ...B.full.keys()])].filter((c) => c[0] !== "@")
  return coils.flatMap((coil) => {
    const x = A.full.get(coil), y = B.full.get(coil)
    if (x && y && means(x, y)) return []
    return [{ coil, mine: x ? formatLogic(A.own.get(coil)!) : null, other: y ? formatLogic(inMyWords(B.own.get(coil)!)) : null }]
  })
}

/** 코일마다 적힌 식(own)과 공통선을 모두 풀어 쓴 식(full). 읽을 수 없는 줄은 뺀다. */
function opened(r: Reading) {
  const own = new Map<string, Logic>()
  for (const x of r.rungs) for (const c of x.coils) { try { own.set(c, parseLogic(x.logic)) } catch { /* 고치는 중인 줄 */ } }
  const open = (n: Logic, trail: string[]): Logic => {
    if (n.k !== "c") return { k: n.k, kids: n.kids.map((x) => open(x, trail)) }
    const body = n.name[0] === "@" && !n.nc && !trail.includes(n.name) ? own.get(n.name) : undefined
    return body ? open(body, [...trail, n.name]) : n
  }
  return { own, full: new Map([...own].map(([c, n]) => [c, open(n, [c])] as const)) }
}

/** 접점을 이리저리 열고 닫아도 두 식의 답이 늘 같은가. */
function means(x: Logic, y: Logic): boolean {
  const key = (c: Contact) => c.name + (c.timed ? ".t" : "")
  const names = [...new Set([...contactsOf(x), ...contactsOf(y)].map(key))], all = names.length <= 12
  let seed = 11
  for (let v = 0; v < (all ? 1 << names.length : 4096); v++) {
    const on = new Set(names.filter((_, i) => { if (all) return v & (1 << i); seed = (seed * 48271) % 2147483647; return seed % 2 }))
    const at = (n: Logic) => evalLogic(n, (c) => on.has(key(c)) !== c.nc)
    if (at(x) !== at(y)) return false
  }
  return true
}
