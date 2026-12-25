"use client"
import { useEffect, useRef, useState } from "react"
import { isOn } from "@/lib/plc/check"
import { evalLogic, type Contact } from "@/lib/plc/logic"
import type { Device, Program, Reading } from "@/lib/plc/program"
import { Plc } from "@/lib/plc/runtime"
import Ladder from "./Ladder"
import { BTN } from "./ui"

/** 만든 프로그램을 이 화면에서 바로 돌려 본다. 프로그램이 바뀌면 부모가 key 를 바꿔 새로 시작한다. */
export default function Play({ program, reading }: { program: Program; reading: Reading }) {
  const plc = useRef<Plc | null>(null)                         // 돌고 있는 것
  const [view, setView] = useState(() => new Plc(program.lines))   // 화면에 그리는 그 순간의 사본
  const [held, setHeld] = useState<Set<string>>(new Set())

  useEffect(() => {
    plc.current = new Plc(program.lines)
    let last = performance.now(), before = "", id = 0
    const tick = (now: number) => {
      const p = plc.current!
      p.scan(); p.advance(Math.min(500, now - last)); p.scan()
      last = now
      const state = p.state(100)
      if (state !== before) { before = state; setView(p.copy()) }
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [program])

  const inputs = [...program.devices.values()].filter((d) => d.use === "input")
  const press = (d: Device, on: boolean) => {
    plc.current?.set(d.addr, on)
    setHeld((h) => { const n = new Set(h); if (on) n.add(d.name); else n.delete(d.name); return n })
  }
  // 공통선은 다른 줄에 풀려 들어가 주소가 없을 수 있으므로 식으로 다시 계산한다
  const closed = (c: Contact): boolean => {
    const d = program.devices.get(c.name)
    if (c.name[0] === "@") { const n = program.rungs.get(reading.rungs.findIndex((r) => r.coils[0] === c.name)); return !!n && evalLogic(n, closed) !== c.nc }
    return !!d && (d.use === "input" ? view.get(d.addr) : isOn(view, d, c.timed)) !== c.nc
  }
  const lit = (name: string) => closed({ k: "c", name, nc: false, timed: false })
  const look = (on: boolean) => "px-3 py-2 rounded-lg text-sm font-bold border " + (on ? "bg-amp border-rust text-ink" : "bg-white border-gray-300 text-gray-700")

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-2">
        {inputs.map((d) => /^PB/.test(d.name) ? (
          <button key={d.name} type="button" aria-pressed={held.has(d.name)} className={look(held.has(d.name)) + " select-none touch-none"}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); press(d, true) }} onPointerUp={() => press(d, false)} onPointerCancel={() => press(d, false)}
            onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); press(d, true) } }} onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") press(d, false) }}
            onBlur={() => { if (held.has(d.name)) press(d, false) }}>{d.name}</button>
        ) : (
          <label key={d.name} className={look(held.has(d.name)) + " cursor-pointer flex items-center gap-2"}><input type="checkbox" checked={held.has(d.name)} onChange={(e) => press(d, e.target.checked)} />{d.name}</label>
        ))}
        <button type="button" className={BTN} onClick={() => { plc.current = new Plc(program.lines); setHeld(new Set()) }}>처음 상태로</button>
      </div>
      <p className="text-sm text-gray-600 mb-3">PB 는 누르는 동안만 켜지고 나머지는 켜 두는 스위치입니다. 붉은 선이 전기가 흐르는 길입니다.</p>
      <div className="grid gap-x-6 gap-y-2 lg:grid-cols-2">
        {reading.rungs.map((r, i) => {
          const n = program.rungs.get(i)
          return n && <div key={i} className="min-w-0"><Ladder logic={n} coils={r.coils.map((c) => ({ name: c, addr: note(program.devices.get(c), view), lit: lit(c) }))} addrOf={(c) => addrOf(program, c)} closed={closed} /></div>
        })}
      </div>
    </div>
  )
}

const addrOf = (p: Program, c: Contact) => { const d = p.devices.get(c.name); return d ? (c.timed || !d.bit ? d.addr : d.bit) : "" }

/** 코일 밑에 적는 것: 타이머는 지난 시간, 카운터는 센 횟수. */
function note(d: Device | undefined, plc: Plc): string {
  const t = d?.use === "timer" ? plc.timer(d.addr) : undefined, c = d?.use === "counter" ? plc.counter(d.addr) : undefined
  return t?.on ? `${(t.ms / 1000).toFixed(1)}/${(t.preset / 1000).toFixed(1)}초` : c ? `${c.n}/${c.preset}회` : (d?.addr ?? "")
}
