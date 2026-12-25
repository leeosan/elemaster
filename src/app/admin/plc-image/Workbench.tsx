"use client"
import { useMemo, useState } from "react"
import { compare, guessExam, inspect, runExam, sameMoves, type Finding, type Step } from "@/lib/plc/check"
import { buildProgram, checkAddr, isCounter, isTimer, lineText, type Device, type Program, type Reading, type Use } from "@/lib/plc/program"
import type { Row, Work } from "./picture"
import PictureView from "./PictureView"
import Play from "./Play"
import RungCard from "./RungCard"
import { BTN, Card, Choice, INPUT } from "./ui"

type Props = { work: Work; steps: Record<string, Step[]>; onChange: (w: Work) => void; again: React.ReactNode }

/** 읽은 표를 고치고, 주소·프로그램·시험까지 보는 자리. 고칠 때마다 아래가 모두 다시 계산된다. */
export default function Workbench({ work, steps, onChange, again }: Props) {
  const [now, setNow] = useState<number | null>(null)
  const { rows, timers, counters, own, mode, second } = work
  const put = (x: Partial<Work>) => onChange({ ...work, ...x })
  const reading: Reading = useMemo(() => ({ kind: work.kind, title: work.title, rungs: rows, timers, counters, unsure: work.unsure }), [work.kind, work.title, work.unsure, rows, timers, counters])
  const program = useMemo(() => buildProgram(reading, own, mode), [reading, own, mode])
  const diff = useMemo(() => (second ? compare(reading, second) : []), [reading, second])

  const isCommon = (r: Row) => r.coils[0]?.[0] === "@"
  const noOf = new Map(rows.filter((r) => !isCommon(r)).map((r, i) => [r.id, i + 1]))
  const setRow = (next: Row) => put({ rows: rows.map((r) => (r.id === next.id ? next : r)), ...timersFor(rows.map((r) => (r.id === next.id ? next : r)), work) })
  const addRow = (coil: string, logic: string) => {
    const row: Row = { id: Math.max(0, ...rows.map((r) => r.id)) + 1, coils: [coil], logic, x: null, y: null, ok: false }
    put({ rows: [...rows, row], ...timersFor([...rows, row], work) }); setNow(row.id)
  }
  const go = (id: number) => { setNow(id); document.getElementById(`rung-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }) }
  const goCoil = (coil: string) => { const r = rows.find((x) => x.coils.includes(coil)); if (r) go(r.id) }
  const left = rows.filter((r) => !r.ok).length
  const extra = diff.filter((d) => d.mine === null)
  const loose = work.unsure.filter((u) => !rows.some((r) => r.coils.includes(u.coil)))
  const general = program.errors.filter((e) => e.rung < 0)

  return (
    <div className="space-y-4">
      <Card title={work.kind === "condition" ? "AI가 만든 회로" : "그림과 견주기"} side={<span className={"text-sm font-semibold " + (left ? "text-gray-600" : "text-green-700")}>{left ? `${rows.length}줄 가운데 ${rows.length - left}줄 확인` : `${rows.length}줄 모두 확인`}</span>}>
        {work.kind === "condition" && <p className="text-sm text-gray-700 mb-3">회로가 아니라 동작을 설명한 그림이라, AI가 설명대로 움직이는 회로를 만들었습니다. 아래 동작 시험과 눌러 보기로 확인하세요.</p>}
        {work.pic && (
          <div className="sticky top-14 z-20 bg-white pb-3 -mx-1 px-1">
            <PictureView pic={work.pic} rows={rows.filter((r) => !isCommon(r)).map((row) => ({ row, no: noOf.get(row.id)! }))} now={now} tall={work.kind === "sequence"} onPick={go} />
          </div>
        )}
        <p className="text-sm text-gray-600 my-3">줄을 누르면 그림에서 그 자리가 크게 보입니다. 다른 접점은 눌러서 고치고, 맞으면 [그림과 같음]에 표시하세요.</p>
        {loose.map((u) => <p key={u.note} className="text-sm text-red-700 mb-2">AI가 확신하지 못한 곳: {u.coil && <b>{u.coil} </b>}{u.note}</p>)}
        {second && diff.length === 0 && <p id="two-readings" className="text-sm text-green-700 mb-2 scroll-mt-[calc(40vh+5.5rem)]">두 번 읽은 결과가 모두 같습니다.</p>}
        {second && diff.length > 0 && <p id="two-readings" className="text-sm text-red-700 mb-2 scroll-mt-[calc(40vh+5.5rem)]">두 번 읽은 결과가 다른 코일: {diff.map((d) => <button key={d.coil} type="button" className="font-bold underline mx-1" onClick={() => goCoil(d.coil)}>{d.coil}</button>)}</p>}
        <div className="space-y-3">
          {rows.map((row, i) => (
            <RungCard key={row.id} row={row} no={noOf.get(row.id) ?? null} here={row.id === now} devices={program.devices}
              problems={program.errors.filter((e) => e.rung === i).map((e) => e.text)}
              notes={work.unsure.filter((u) => row.coils.includes(u.coil)).map((u) => u.note)}
              other={diff.find((d) => d.mine !== null && row.coils.includes(d.coil))?.other}
              isTimer={(n) => isTimer(n, reading)}
              onHere={() => setNow(row.id)} onChange={setRow} onRemove={() => put({ rows: rows.filter((r) => r.id !== row.id) })} />
          ))}
        </div>
        {extra.map((d) => (
          <p key={d.coil} className="mt-3 text-sm text-red-700 flex flex-wrap items-center gap-2">
            두 번째로 읽은 것에만 있는 코일: <b>{d.coil}</b> = <span className="font-mono">{d.other || "접점 없음"}</span>
            <button type="button" className={BTN} onClick={() => addRow(d.coil, d.other ?? "")}>줄 더하기</button>
          </p>
        ))}
        <div className="mt-3 space-y-3">
          <button type="button" className={BTN} onClick={() => addRow(freeName(rows), "PB1")}>빠진 줄 더하기</button>
          {again}
        </div>
      </Card>

      <Addresses program={program} reading={reading} work={work} put={put} />
      {general.map((e) => <p key={e.text} className="text-sm text-red-700 bg-red-50 border border-red-300 rounded-lg px-4 py-3">{e.text}</p>)}
      {program.errors.length > 0
        ? <p className="text-sm text-red-700 bg-red-50 border border-red-300 rounded-lg px-4 py-3">위에 붉게 표시한 곳을 고치면 PLC 프로그램과 동작 시험이 나옵니다.</p>
        : <>
          <ProgramText program={program} reading={reading} work={work} left={left} put={put} />
          <Tests program={program} reading={reading} steps={steps} goCoil={goCoil} compared={(coil) => !!rows.find((r) => r.coils.includes(coil))?.ok} />
          <Card title="눌러 보기"><Play key={program.lines.map(lineText).join()} program={program} reading={reading} /></Card>
        </>}
    </div>
  )
}

const freeName = (rows: Row[]) => { for (let i = 1; ; i++) if (!rows.some((r) => r.coils.includes(`새코일${i}`))) return `새코일${i}` }

/** 줄을 고쳐 새 타이머가 생기면 시간 칸도 생기게. */
function timersFor(rows: Row[], w: Work): Partial<Work> {
  const add = [...new Set(rows.flatMap((r) => r.coils))].filter((c) => /^T\d*$/.test(c) && !w.timers.some((t) => t.name === c))
  return add.length ? { timers: [...w.timers, ...add.map((name) => ({ name, seconds: 3, guess: true }))] } : {}
}

const GROUPS: [Use, string][] = [["input", "입력"], ["output", "출력"], ["inner", "보조 릴레이"], ["timer", "타이머"], ["counter", "카운터"], ["common", "공통선"]]

function Addresses({ program, reading, work, put }: { program: Program; reading: Reading; work: Work; put: (x: Partial<Work>) => void }) {
  const all = [...program.devices.values()], count = (u: Use) => all.filter((d) => d.use === u).length
  const setOwn = (name: string, addr: string | null) => { const own = { ...work.own }; if (addr) own[name] = addr; else delete own[name]; put({ own }) }
  const setTimer = (name: string, seconds: number) => put({ timers: work.timers.some((t) => t.name === name) ? work.timers.map((t) => (t.name === name ? { name, seconds } : t)) : [...work.timers, { name, seconds }] })
  return (
    <Card title="주소와 시간" side={Object.keys(work.own).length > 0 && <button type="button" className={BTN} onClick={() => put({ own: {} })}>주소 처음대로</button>}>
      <div className="space-y-3">
        {GROUPS.map(([use, name]) => count(use) > 0 && (
          <div key={use} className="flex flex-wrap items-start gap-x-3 gap-y-2">
            <h3 className="w-24 pt-1.5 text-sm font-bold text-gray-700">{name} {count(use)}</h3>
            <div className="flex-1 min-w-60 flex flex-wrap gap-2">
              {all.filter((d) => d.use === use).map((d) => (
                <div key={d.name} className="flex items-center gap-1.5 rounded-lg bg-gray-50 border border-gray-200 pl-2.5 pr-1.5 py-1">
                  <span className="text-sm font-bold text-gray-800">{use === "common" ? `공통 ${d.name.slice(1)}` : d.name}</span>
                  <AddressInput key={d.addr} device={d} changed={d.name in work.own} onSet={(a) => setOwn(d.name, a)} />
                  {use === "timer" && isTimer(d.name, reading) && <TimerInput name={d.name} seconds={reading.timers.find((t) => t.name === d.name)?.seconds ?? 3} guess={reading.timers.find((t) => t.name === d.name)?.guess} onSet={(s) => setTimer(d.name, s)} />}
                  {use === "counter" && isCounter(d.name, reading) && <CounterInput work={work} name={d.name} put={put} />}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {work.timers.some((t) => t.guess && program.devices.has(t.name)) && <p className="mt-3 text-sm text-red-700">그림에 시간이 적혀 있지 않은 타이머는 3초로 두었습니다. 맞는 시간으로 고치세요.</p>}
      {(count("input") > 12 || count("output") > 8) && <p className="mt-3 text-sm text-red-700">XBC-DR20S는 입력 12점(P0000~P000B), 출력 8점(P0040~P0047)입니다. 이 회로는 {[count("input") > 12 && `입력 ${count("input")}점`, count("output") > 8 && `출력 ${count("output")}점`].filter(Boolean).join(", ")}이라 증설 모듈이 있거나 줄여야 합니다.</p>}
    </Card>
  )
}

function AddressInput({ device, changed, onSet }: { device: Device; changed: boolean; onSet: (addr: string | null) => void }) {
  const [text, setText] = useState(device.addr)
  const [bad, setBad] = useState<string | null>(null)
  const done = () => {
    if (text === device.addr) return
    if (!text.trim()) { setText(device.addr); setBad(null); onSet(null); return }
    const r = checkAddr(device.use, text)
    if ("error" in r) setBad(r.error)
    else { setText(r.addr); setBad(null); onSet(r.addr) }
  }
  return (
    <span className="relative">
      <input value={text} aria-label={`${device.name} 주소`} aria-invalid={!!bad} title={bad ?? undefined} onChange={(e) => setText(e.target.value)} onBlur={done} onKeyDown={(e) => { if (e.key === "Enter") done() }}
        className={`${INPUT} w-[4.6rem] px-1.5 py-1 font-mono uppercase ${bad ? "border-red-500" : changed ? "border-blue-500" : ""}`} />
      {bad && <span role="alert" className="absolute left-0 top-full z-10 mt-1 w-56 rounded bg-red-700 text-white text-xs px-2 py-1">{bad}</span>}
    </span>
  )
}

function TimerInput({ name, seconds, guess, onSet }: { name: string; seconds: number; guess?: boolean; onSet: (s: number) => void }) {
  return (
    <label className="flex items-center gap-1 text-sm">
      <input type="number" min={0.1} max={3000} step={0.1} defaultValue={seconds} aria-label={`${name} 시간(초)`} className={`${INPUT} w-20 px-1.5 py-1 ${guess ? "border-red-500" : ""}`}
        onChange={(e) => { const s = Number(e.target.value); if (s >= 0.1 && s <= 3000) onSet(Math.round(s * 10) / 10) }} />초
    </label>
  )
}

function CounterInput({ work, name, put }: { work: Work; name: string; put: (x: Partial<Work>) => void }) {
  const c = work.counters.find((x) => x.name === name)!
  const set = (x: Partial<typeof c>) => put({ counters: work.counters.map((y) => (y.name === name ? { ...y, ...x } : y)) })
  return (
    <span className="flex items-center gap-1 text-sm">
      <input type="number" min={1} max={9999} value={c.count} aria-label={`${name} 횟수`} className={`${INPUT} w-16 px-1.5 py-1`} onChange={(e) => set({ count: Math.min(9999, Math.max(1, Math.round(Number(e.target.value)) || 1)) })} />회, 되돌림
      <input value={c.reset} aria-label={`${name} 되돌림 접점`} className={`${INPUT} w-24 px-1.5 py-1 font-mono`} onChange={(e) => set({ reset: e.target.value.toUpperCase() })} />
    </span>
  )
}

function ProgramText({ program, reading, work, left, put }: { program: Program; reading: Reading; work: Work; left: number; put: (x: Partial<Work>) => void }) {
  const [copied, setCopied] = useState<{ of: Program; ok: boolean } | null>(null)
  const differ = useMemo(() => !sameMoves(buildProgram(reading, work.own, "short"), buildProgram(reading, work.own, "relay")), [reading, work.own])
  const text = (notes: boolean) => program.lines.map((l) => (notes && l.note ? `${lineText(l).padEnd(16)}; ${l.note}` : lineText(l))).join("\r\n")
  const copy = async (notes: boolean) => { try { await navigator.clipboard.writeText(text(notes)); setCopied({ of: program, ok: true }) } catch { setCopied({ of: program, ok: false }) } }
  return (
    <Card title="PLC 프로그램" side={<Choice label="만드는 방식" value={work.mode} options={[["short", "간단히"], ["relay", "릴레이처럼"]]} onChange={(mode) => put({ mode })} />}>
      <p className="text-sm text-gray-600 mb-2">
        {work.mode === "short" ? "윗줄부터 차례로 계산하는 보통 방식입니다." : "모든 코일을 먼저 계산한 뒤 한꺼번에 켜고 끕니다. 줄은 늘지만 릴레이 회로와 같은 순서로 움직입니다."}
        {differ && (work.mode === "short" ? <b className="text-red-700"> 이 회로는 이 방식으로 만들면 릴레이 회로와 다르게 움직이는 때가 있습니다. [릴레이처럼]을 고르세요.</b> : " 이 회로에는 이 방식이 필요합니다.")}
      </p>
      {left > 0 && <p className="text-sm text-red-700 mb-2">그림과 견주지 않은 줄이 {left}개 있습니다. PLC에 넣기 전에 모두 확인하세요.</p>}
      <pre className="max-h-96 overflow-auto rounded-lg bg-gray-100 border border-gray-200 p-3 text-sm leading-6 font-mono">{text(true)}</pre>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" className={BTN} onClick={() => copy(false)}>명령만 복사</button>
        <button type="button" className={BTN} onClick={() => copy(true)}>설명까지 복사</button>
        <span className="text-sm text-gray-600" role="status">{copied?.of !== program ? `명령 ${program.lines.length}줄` : copied.ok ? "복사했습니다" : "복사하지 못했습니다. 글을 끌어서 복사하세요"}</span>
      </div>
      <p className="mt-2 text-xs text-gray-500">타이머 값은 0.1초 단위입니다(30 = 3초). XG5000에 그대로 붙여 넣을 수 있는지는 확인하지 못했으니, 지금은 보고 옮겨 적으세요.</p>
    </Card>
  )
}

function Findings({ items, goCoil }: { items: Finding[]; goCoil: (c: string) => void }) {
  if (!items.length) return null
  return <ul className="mt-2 space-y-1 text-sm">{items.map((f) => <li key={f.text}><button type="button" className="text-left underline text-red-700" onClick={() => goCoil(f.coils[0])}>{f.text}</button></li>)}</ul>
}

function Tests({ program, reading, steps, goCoil, compared }: { program: Program; reading: Reading; steps: Record<string, Step[]>; goCoil: (c: string) => void; compared: (coil: string) => boolean }) {
  const [pick, setPick] = useState("auto")
  const guess = useMemo(() => guessExam(reading, steps, (s) => runExam(program, reading, s)), [program, reading, steps])
  const no = pick === "auto" ? guess : pick === "none" ? null : pick
  const results = useMemo(() => (no ? runExam(program, reading, steps[no]) : null), [program, reading, steps, no])
  const { findings, moves } = useMemo(() => inspect(program, reading), [program, reading])
  const bad = findings.filter((f) => f.level === "bad"), look = findings.filter((f) => f.level === "look" && !f.coils.every(compared))
  const wrong = results?.filter((r) => r.wrong.length > 0) ?? []
  return (
    <Card title="동작 시험" side={
      <select value={pick} onChange={(e) => setPick(e.target.value)} aria-label="동작 시험 고르기" className={INPUT}>
        <option value="auto">공개문제 자동 찾기{guess ? ` (${guess}번)` : ""}</option>
        {Object.keys(steps).map((n) => <option key={n} value={n}>공개문제 {n}번</option>)}
        <option value="none">공개문제 아님</option>
      </select>}>
      {results && (
        <div className="mb-4">
          <h3 className={"font-bold " + (wrong.length ? "text-red-700" : "text-green-700")}>
            공개문제 {no}번: {results.length}단계 {results.reduce((n, r) => n + r.count, 0)}곳 {wrong.length ? `가운데 ${wrong.reduce((n, r) => n + r.wrong.length, 0)}곳이 다름` : "모두 맞음"}
          </h3>
          {wrong.length > 0 && (
            <ul className="mt-2 space-y-2">
              {wrong.map((r) => (
                <li key={r.id} className="text-sm border-l-4 border-red-400 pl-3">
                  <b>{r.title}</b>
                  <div className="flex flex-wrap gap-x-3">{r.wrong.map((w) => <button key={w.name} type="button" className="underline text-red-700" onClick={() => goCoil(w.name.split(" ")[0])}>{w.name} {w.missing ? "코일이 없음" : w.want ? "켜져야 하는데 꺼짐" : "꺼져야 하는데 켜짐"}</button>)}</div>
                </li>
              ))}
            </ul>
          )}
          <details className="mt-2 text-sm">
            <summary className="cursor-pointer text-gray-600">단계 모두 보기</summary>
            <ol className="mt-2 space-y-1">{results.map((r) => <li key={r.id}><span className={r.wrong.length ? "text-red-700 font-bold" : "text-green-700 font-bold"}>{r.wrong.length ? "다름" : "맞음"}</span> {r.title} <span className="text-gray-500">{r.text}</span></li>)}</ol>
          </details>
        </div>
      )}
      {!results && pick === "auto" && <p className="text-sm text-gray-600 mb-3">공개문제 1~10번과 맞는 회로가 아니라, 어떤 회로에나 하는 점검만 했습니다.</p>}
      <h3 className={"font-bold " + (bad.length ? "text-red-700" : "text-green-700")}>스위치를 {moves.toLocaleString()}번 눌러 본 점검: {bad.length ? `이상한 움직임 ${bad.length}개` : "이상 없음"}</h3>
      <Findings items={bad} goCoil={goCoil} />
      {look.length > 0 && <h3 className="mt-4 font-bold text-red-700">그림과 다시 견줄 곳 {look.length}개</h3>}
      <Findings items={look} goCoil={goCoil} />
      <p className="mt-3 text-xs text-gray-500">{results ? "접점을 일부러 틀리게 바꿔 재 보니 이 시험은 100개 가운데 98개를 잡았습니다." : "공개문제가 아닌 회로에서는 이 점검이 틀린 접점의 절반도 잡지 못합니다."} 통과해도 그림과 한 줄씩 견주세요.</p>
    </Card>
  )
}

