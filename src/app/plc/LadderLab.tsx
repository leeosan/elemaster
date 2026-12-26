"use client"
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react"
import { DT, IO, Plc, describe, note, parse, play, pressed, type Lab, type Net, type Out, type Rung, type Snap, type Track } from "@/lib/ladder"
import { AMP, BLUE, INK, L, LINE, PAPER, RUST, SOFT, T } from "@/app/components/draw"

// 눌러 보는 래더(2026-12-26): 래더 그림 + 버튼·램프 + 타임차트. 계산은 lib/ladder.ts, 내용은 lib/plc-basics.ts.
//  - 처음에는 정해 둔 누름(lab.demo)대로 미리 계산한 차트와, 그 가운데 한 순간(at)의 래더를 보인다(서버에서 그려져 글처럼 바로 보임).
//  - "예시 보기" = 그 차트를 시간대로 따라간다. 차트를 누르거나 아래 막대를 끌면 그 순간으로 간다.
//  - 버튼을 직접 누르면 보이는 순간에서 이어서 돈다(스위치는 그대로, 예시가 누르고 있던 버튼에서는 손을 뗀 것으로 친다).
//  - 이어진 길은 색과 굵기로 함께 나타낸다. 아무 일도 없으면 저절로 멈춘다(다시 누르면 이어서).
const HOT = "#CFE0EE"
const LX = 22, RX = 354, CW = 60, RH = 64
const cmpW = (s: string) => Math.max(74, s.length * 7.4 + 22)
const cmpText = (n: { op: string; of: string[] }) => [n.op, ...n.of].join(" ")
const outText = (o: Out) => [o.op, ...o.args].join(" ")
const isCoil = (o: Out) => o.op === "OUT" || o.op === "SET" || o.op === "RST"
const outW = (o: Out) => (isCoil(o) ? 58 : outText(o).length * 7.4 + 26)
const size = (n: Net): { w: number; h: number } => {
  if (n.t === "cell") return { w: n.kind === "cmp" ? cmpW(cmpText(n)) : CW, h: 1 }
  const s = n.of.map(size), sum = (k: "w" | "h") => s.reduce((a, x) => a + x[k], 0), max = (k: "w" | "h") => Math.max(...s.map((x) => x[k]))
  return n.t === "and" ? { w: sum("w"), h: max("h") } : { w: max("w"), h: sum("h") }
}
/** 한 줄이 그림 폭(360)에 들어가는지 보는 시험용 */
export const rungWidth = (r: Rung) => size(r.net).w + Math.max(...r.outs.map(outW)) - (RX - LX)

const cells = (n: Net): string[] => (n.t === "cell" ? (n.kind === "cmp" ? n.of : [n.dev]) : n.of.flatMap(cells))
const natural = (a: string, b: string) => parseInt(a.slice(1), 16) - parseInt(b.slice(1), 16)
/** 래더에 나온 입력·램프·숫자 칸 */
function partsOf(rungs: Rung[]) {
  const all = new Set(rungs.flatMap((r) => [...cells(r.net), ...r.outs.flatMap((o) => o.args)]))
  if (all.has("P0004")) for (const d of ["P40", "P41", "P42", "P43", "P44"]) all.add(d)
  const of = (re: RegExp) => [...all].filter((d) => re.test(d)).sort(natural)
  return { keys: of(/^P[0-9A-F]$/), lamps: of(/^P4[0-9A-F]$/), nums: of(/^[TCD]\d+$/) }
}

export default function LadderLab({ lab }: { lab: Lab }) {
  const [rungs] = useState(() => parse(lab.lines))
  const [{ keys, lamps, nums }] = useState(() => partsOf(rungs))
  const [chart] = useState(() => play(rungs, lab.demo, lab.watch, lab.sec * 1000).tracks)
  const still = (ms: number): View => ({ live: false, snap: play(rungs, lab.demo, [], ms).p.snap(lamps, nums), tracks: chart, held: pressed(lab.demo, ms) })
  const [view, setView] = useState<View>(() => still(lab.at * 1000))
  const [run, setRun] = useState(false)
  // 돌고 있는 것. live = 직접 누르는 중, 아니면 예시를 따라가는 중
  const now = useRef<{ live: boolean; p: Plc; held: ReadonlySet<string>; tracks: Track[] } | null>(null)
  const { live, snap, tracks, held } = view
  const name = (d: string) => lab.name?.[d] ?? IO[d] ?? ""

  useEffect(() => {
    if (!run) return
    let id = 0, last = performance.now(), due = 0
    const tick = (at: number) => {
      const n = now.current
      if (!n) return
      due += Math.min(100, at - last)
      last = at
      for (; due >= DT; due -= DT) {
        const ms = n.p.t
        if (!n.live && ms > lab.sec * 1000) break
        if (!n.live) n.held = pressed(lab.demo, ms)
        n.p.scan(n.held)
        if (n.live) note(n.tracks, lab.watch, n.p, ms)
      }
      setView({ live: n.live, snap: n.p.snap(lamps, nums), tracks: n.tracks, held: n.held })
      const quiet = n.live && n.held.size === 0 && n.p.t - Math.max(0, ...n.tracks.map((k) => k[k.length - 1]?.[0] ?? 0)) > lab.sec * 1000
      if (quiet || (!n.live && n.p.t > lab.sec * 1000)) setRun(false)
      else id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [run, lab, lamps, nums])

  const start = () => { now.current = { live: false, p: new Plc(rungs), held: new Set(), tracks: chart }; setRun(true) }
  const seek = (ms: number) => { setRun(false); now.current = null; setView(still(Math.max(0, Math.min(lab.sec * 1000, ms)))) }
  const direct = (p: Plc, tracks: Track[], keep: ReadonlySet<string>) => {
    const at = p.t
    p.scan(keep)
    note(tracks, lab.watch, p, at)
    now.current = { live: true, p, held: keep, tracks }
    setRun(true)
    return now.current
  }
  const hold = (d: string, on: boolean) => {
    const sw = (x: string) => name(x).startsWith("SS")
    if (!now.current?.live) {
      if (!on && !sw(d)) return
      const was = play(rungs, lab.demo, lab.watch, snap.t - DT)
      now.current = direct(was.p, was.tracks, new Set([...held].filter(sw)))
    }
    const next = new Set(now.current.held)
    if (on) next.add(d); else next.delete(d)
    now.current.held = next
    setView((v) => ({ ...v, held: next }))
    setRun(true)
  }
  const seconds = (snap.t / 1000).toFixed(1)

  return (
    <div className="-mx-4 mt-4 border-y border-line bg-white px-1.5 py-3 sm:mx-0 sm:rounded sm:border sm:p-4">
      <LadderSvg rungs={rungs} snap={snap} name={name} />
      <div className="mt-2 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-t border-line px-2.5 pt-3 sm:px-0">
        <div className="flex flex-wrap gap-2" role="group" aria-label="입력">
          {keys.map((d) => <Key key={d} dev={d} name={name(d)} on={held.has(d)} hold={(on) => hold(d, on)} />)}
        </div>
        <ul className="flex flex-wrap gap-3" aria-label="출력">
          {lamps.map((d) => (
            <li key={d} className="w-10 text-center text-[13px] leading-tight">
              <span aria-hidden className="mx-auto mb-1 block h-8 w-8 rounded-full border-2" style={snap.bit[d] ? { background: AMP, borderColor: RUST, boxShadow: "0 0 10px 2px #F0A04B99" } : { background: "#EEE4D2", borderColor: "#9A8870" }} />
              {name(d)}<span className="sr-only">{snap.bit[d] ? " 켜짐" : " 꺼짐"}</span>
            </li>
          ))}
          {lab.show?.map((d) => (
            <li key={d} className="min-w-10 text-center text-[13px] leading-tight">
              <span className="mx-auto mb-1 flex h-8 min-w-10 items-center justify-center rounded border border-line bg-board px-1.5 text-[16px] font-bold tabular">{snap.num[d]}</span>
              {name(d) || d}
            </li>
          ))}
        </ul>
      </div>
      <div className="mx-auto max-w-[640px]">
        <Chart lab={lab} tracks={tracks} t={snap.t} live={live} name={name} seek={live ? undefined : seek} />
        {!live && <input type="range" min={0} max={lab.sec * 1000} step={100} value={Math.min(snap.t, lab.sec * 1000)} onChange={(e) => seek(Number(e.target.value))}
          aria-label="예시의 시각" aria-valuetext={`${seconds}초`} className="block h-8 accent-rust" style={{ marginLeft: `calc(${(PX / 360) * 100}% - 8px)`, width: `calc(${((PE - PX) / 360) * 100}% + 16px)` }} />}
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-2 px-2.5 sm:px-0">
        {!live && <button type="button" onClick={() => (run ? setRun(false) : start())} className="min-h-11 rounded bg-wood px-4 text-[15px] font-semibold text-onwood hover:brightness-125">{run ? "멈춤" : "예시 보기"}</button>}
        {live && <button type="button" onClick={() => direct(new Plc(rungs), lab.watch.map(() => []), new Set())} className={PLAIN}>처음부터</button>}
        {live && <button type="button" onClick={() => { setRun(false); now.current = null; setView(still(lab.at * 1000)) }} className={PLAIN}>예시로 돌아가기</button>}
        <p className="text-[14px] leading-snug text-muted">{live ? <>직접 누르는 중 <span className="tabular">{seconds}초</span></> : "버튼을 직접 눌러 볼 수도 있습니다."}</p>
      </div>
    </div>
  )
}
const PLAIN = "min-h-11 rounded border border-wood px-4 text-[15px] font-semibold hover:bg-board"
type View = { live: boolean; snap: Snap; tracks: Track[]; held: ReadonlySet<string> }

/** 누름 버튼(누르는 동안만)과 셀렉터 스위치(SS_, 켜 두는 것) */
function Key({ dev, name, on, hold }: { dev: string; name: string; on: boolean; hold: (on: boolean) => void }) {
  const look = `min-h-12 min-w-14 rounded border-2 px-2 py-1 text-[14px] font-bold leading-tight select-none ${on ? "border-wood bg-wood text-onwood" : "border-wood bg-paper"}`
  const label = <>{name}<span className="block text-[12px] font-normal">{dev}</span></>
  if (name.startsWith("SS")) return <button type="button" role="switch" aria-checked={on} onClick={() => hold(!on)} className={look}>{label}</button>
  const key = (e: KeyboardEvent, down: boolean) => { if (e.key !== " " && e.key !== "Enter") return; e.preventDefault(); if (!e.repeat) hold(down) }
  return (
    <button type="button" aria-pressed={on} className={`${look} touch-none`} onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e: PointerEvent<HTMLButtonElement>) => { e.currentTarget.setPointerCapture(e.pointerId); hold(true) }} onPointerUp={() => hold(false)} onPointerCancel={() => hold(false)}
      onKeyDown={(e) => key(e, true)} onKeyUp={(e) => key(e, false)} onBlur={() => { if (on) hold(false) }}
      // 화면 읽기 도구는 누름·뗌 대신 click 만 보낸다: 잠깐 누른 것으로 친다
      onClick={(e) => { if (e.detail === 0 && e.nativeEvent.isTrusted && !on) { hold(true); setTimeout(() => hold(false), 400) } }}>{label}</button>
  )
}

const Wire = ({ p, on }: { p: number[]; on: boolean }) => <L p={p} c={on ? BLUE : INK} w={on ? 3.6 : 1.5} />

/** 줄마다 시작 높이, 맨 끝은 그 아래 */
const topsOf = (rungs: Rung[]) => rungs.reduce((a, r) => [...a, a[a.length - 1] + Math.max(size(r.net).h, r.outs.length) * RH], [26])
/** 래더 그림. 이어진 길은 굵은 파란 선, 이어진 접점은 하늘색. */
export function LadderSvg({ rungs, snap, name }: { rungs: Rung[]; snap: Snap; name: (d: string) => string }) {
  const tops = topsOf(rungs), end = tops[rungs.length] - 31
  return (
    <svg viewBox={`0 0 360 ${end + 4}`} role="img" aria-label={`래더. ${describe(rungs, name)}`} className="mx-auto block h-auto w-full max-w-[480px]">
      <L p={[LX, 4, LX, end]} c={BLUE} w={3.6} /><L p={[RX, 4, RX, end]} w={1.5} />
      {rungs.map((r, i) => <RungView key={i} r={r} no={i + 1} y={tops[i]} snap={snap} name={name} on={snap.run[i] ?? false} />)}
    </svg>
  )
}

function RungView({ r, no, y, snap, name, on }: { r: Rung; no: number; y: number; snap: Snap; name: (d: string) => string; on: boolean }) {
  const out: ReactNode[] = []
  let k = 0
  const put = (n: ReactNode) => { out.push(<g key={k++}>{n}</g>) }
  /** (x, y) 에서 폭 w 로 그리고, 오른쪽 끝까지 이어졌는지를 돌려준다 */
  const draw = (n: Net, x: number, at: number, w: number, from: boolean): boolean => {
    if (n.t === "cell") {
      const own = size(n).w, live = snap.live[n.id] ?? false, hot = snap.hot[n.id] ?? false
      put(<Contact n={n} x={x} y={at} w={own} live={live} from={from} hot={hot} name={name} />)
      if (w > own) put(<Wire p={[x + own, at, x + w, at]} on={hot} />)
      return hot
    }
    if (n.t === "and") {
      let p = from, cx = x
      for (const c of n.of) { const s = size(c).w; p = draw(c, cx, at, s, p); cx += s }
      if (x + w > cx) put(<Wire p={[cx, at, x + w, at]} on={p} />)
      return p
    }
    let row = at, lastY = at
    const hot = n.of.map((c) => { lastY = row; const h = draw(c, x, row, w, from); row += size(c).h * RH; return h })
    const any = hot.some(Boolean)
    put(<><Wire p={[x, at, x, lastY]} on={from} /><Wire p={[x + w, at, x + w, lastY]} on={any} /></>)
    return any
  }
  const w = size(r.net).w, ow = Math.max(...r.outs.map(outW))
  draw(r.net, LX, y, w, true)
  if (r.outs.length > 1) put(<Wire p={[RX - ow, y, RX - ow, y + (r.outs.length - 1) * RH]} on={on} />)
  put(<Wire p={[LX + w, y, RX - ow, y]} on={on} />)
  return (
    <g>
      <T x={9} y={y + 5} c={SOFT} s={13}>{no}</T>
      {out}
      {r.outs.map((o, i) => <OutView key={o.id} o={o} x={RX - ow} w={ow} y={y + i * RH} snap={snap} on={on} name={name} />)}
    </g>
  )
}

function Contact({ n, x, y, w, live, from, hot, name }: { n: Extract<Net, { t: "cell" }>; x: number; y: number; w: number; live: boolean; from: boolean; hot: boolean; name: (d: string) => string }) {
  const c = live ? BLUE : INK
  if (n.kind === "cmp") {
    const s = cmpText(n), under = name(s)
    return (
      <g>
        <Wire p={[x, y, x + 6, y]} on={from} /><Wire p={[x + w - 6, y, x + w, y]} on={hot} />
        <rect x={x + 6} y={y - 13} width={w - 12} height={26} rx={4} fill={live ? HOT : PAPER} stroke={c} strokeWidth={live ? 2.4 : 1.6} />
        <T x={x + w / 2} y={y + 5} s={13} b>{s}</T>{under && <T x={x + w / 2} y={y + 27} s={12.5} c={SOFT}>{under}</T>}
      </g>
    )
  }
  const m = x + w / 2, g = n.kind === "a" || n.kind === "b" ? 6 : 9
  return (
    <g>
      <Wire p={[x, y, m - g, y]} on={from} /><Wire p={[m + g, y, x + w, y]} on={hot} />
      {live && <rect x={m - g} y={y - 11} width={2 * g} height={22} fill={HOT} />}
      <L p={[m - g, y - 11, m - g, y + 11]} c={c} w={live ? 3 : 2} /><L p={[m + g, y - 11, m + g, y + 11]} c={c} w={live ? 3 : 2} />
      {n.kind === "b" && <L p={[m - 10, y + 12, m + 10, y - 12]} c={c} w={live ? 2.4 : 1.8} />}
      {(n.kind === "up" || n.kind === "down") && <T x={m} y={y + 5} s={13} b>{n.kind === "up" ? "P" : "N"}</T>}
      <T x={m} y={y - 16} s={13} b>{n.dev}</T><T x={m} y={y + 26} s={12.5} c={SOFT}>{name(n.dev)}</T>
    </g>
  )
}

function OutView({ o, x, w, y, snap, on, name }: { o: Out; x: number; w: number; y: number; snap: Snap; on: boolean; name: (d: string) => string }) {
  // 이름을 붙일 번호: 타이머·카운터는 첫 칸, 계산은 결과가 들어가는 칸(MAX·MIN·SUM 은 가운데, 나머지는 끝)
  const m = x + w / 2, dev = /^(T|C(?!MOV))/.test(o.op) || isCoil(o) ? o.args[0] : /^(MAX|MIN|SUM)/.test(o.op) ? o.args[1] : o.args[o.args.length - 1]
  if (!isCoil(o)) {
    const tc = /^[TC]/.test(dev), under = [name(dev), tc ? `현재 ${snap.num[dev] ?? 0}` : ""].filter(Boolean).join(" · ")
    return (
      <g>
        <Wire p={[x, y, x + 6, y]} on={on} /><Wire p={[x + w - 6, y, x + w, y]} on={on} />
        <rect x={x + 6} y={y - 13} width={w - 12} height={26} rx={2} fill={on ? HOT : PAPER} stroke={on ? BLUE : INK} strokeWidth={on ? 2.4 : 1.6} />
        <T x={m} y={y + 5} s={13} b>{outText(o)}</T><T x={RX - 6} y={y + 27} a="end" s={12.5} c={SOFT}>{under}</T>
      </g>
    )
  }
  // 코일 색: 코일 줄(OUT)은 이 줄이 이어졌는지, SET·RST 도 이 줄이 이어진 동안만
  const lamp = o.op === "OUT" && /^P4/.test(dev)
  return (
    <g>
      <Wire p={[x, y, m - 13, y]} on={on} /><Wire p={[m + 13, y, x + w, y]} on={on} />
      {on && <circle cx={m} cy={y} r={11.5} fill={lamp ? AMP : HOT} />}
      <path d={`M${m - 7} ${y - 12}Q${m - 18} ${y} ${m - 7} ${y + 12}M${m + 7} ${y - 12}Q${m + 18} ${y} ${m + 7} ${y + 12}`} fill="none" stroke={on ? BLUE : INK} strokeWidth={on ? 3 : 2} />
      {o.op !== "OUT" && <T x={m} y={y + 5} s={13} b>{o.op === "SET" ? "S" : "R"}</T>}
      <T x={m} y={y - 16} s={13} b>{dev}</T><T x={m} y={y + 26} s={12.5} c={SOFT}>{name(dev)}</T>
    </g>
  )
}

// ── 타임차트: 폭 360 가운데 PX~PE 가 시간
const PX = 96, PE = 350, ROW = 30
function Chart({ lab, tracks, t, live, name, seek }: { lab: Lab; tracks: Track[]; t: number; live: boolean; name: (d: string) => string; seek?: (ms: number) => void }) {
  const span = lab.sec * 1000, from = live ? Math.max(0, t - span * 0.92) : 0, bottom = 12 + lab.watch.length * ROW
  const X = (ms: number) => PX + (Math.max(0, Math.min(span, ms - from)) / span) * (PE - PX)
  const every = lab.sec > 9 ? 2 : 1, first = Math.ceil(from / 1000 / every) * every
  const ticks = Array.from({ length: Math.floor(lab.sec / every) + 1 }, (_, i) => first + i * every).filter((s) => s * 1000 <= from + span)
  const to = live ? t : span
  const go = (e: PointerEvent<SVGSVGElement>) => { const b = e.currentTarget.getBoundingClientRect(); seek?.(((((e.clientX - b.left) / b.width) * 360 - PX) / (PE - PX)) * span) }
  return (
    <svg viewBox={`0 0 360 ${bottom + 24}`} role="img" aria-label={`타임차트: ${lab.watch.map((w) => name(w) || name(w.slice(1)) || w).join(", ")}`} onPointerDown={go} onPointerMove={(e) => { if (e.buttons) go(e) }}
      className="mt-3 block h-auto w-full touch-pan-y select-none">
      {ticks.map((s) => <g key={s}><L p={[X(s * 1000), 6, X(s * 1000), bottom]} c={LINE} w={1} /><T x={X(s * 1000)} y={bottom + 17} s={12.5} c={SOFT}>{s}</T></g>)}
      <T x={PX - 10} y={bottom + 17} a="end" s={12.5} c={SOFT}>초</T>
      {lab.watch.map((w, i) => <Row key={w} w={w} track={tracks[i]} top={12 + i * ROW} X={X} from={from} to={to} name={name} />)}
      <L p={[X(t), 4, X(t), bottom]} c={RUST} w={1.8} />
      <polygon points={`${X(t) - 5},0 ${X(t) + 5},0 ${X(t)},7`} fill={RUST} />
    </svg>
  )
}

function Row({ w, track, top, X, from, to, name }: { w: string; track: Track; top: number; X: (ms: number) => number; from: number; to: number; name: (d: string) => string }) {
  const value = w[0] === "#", dev = value ? w.slice(1) : w, base = top + 23, high = top + 6
  const seg = track.map(([a, v], i): [number, number, number] => [a, track[i + 1]?.[0] ?? to, v]).filter(([a, b]) => b > from && a <= to)
  const c = value || !/^P/.test(dev) ? BLUE : /^P4/.test(dev) ? RUST : INK, label = name(w) || name(dev)
  let body: ReactNode
  if (value && dev[0] === "T") {
    const max = Math.max(1, ...track.map((k) => k[1]))
    body = <L p={seg.flatMap(([a, b, v]) => { const y = base - (v / max) * 17; return [X(Math.max(a, from)), y, X(b), y] })} c={c} w={1.8} />
  } else if (value) {
    body = seg.map(([a, b, v]) => { const x1 = X(Math.max(a, from)), x2 = X(b); return <g key={a}><rect x={x1} y={high} width={Math.max(0, x2 - x1)} height={17} fill={v ? HOT : PAPER} stroke={c} strokeWidth={1.2} />{x2 - x1 > String(v).length * 7 + 3 && <T x={(x1 + x2) / 2} y={base - 4} s={13} b>{v}</T>}</g> })
  } else {
    body = <>{seg.map(([a, b, v]) => { if (!v) return null; const x1 = X(Math.max(a, from)); return <rect key={a} x={x1} y={high} width={Math.max(1.6, X(b) - x1)} height={17} fill={/^P4/.test(dev) ? AMP : HOT} /> })}
      <L p={seg.flatMap(([a, b, v]) => { const y = v ? high : base; return [X(Math.max(a, from)), y, X(b), y] })} c={c} w={1.8} /></>
  }
  return <g><T x={4} y={top + 20} a="start" s={13} b>{dev}</T><T x={4 + dev.length * 8 + (dev[0] === "M" ? 9 : 5)} y={top + 20} a="start" s={12.5} c={SOFT}>{label}</T>{body}</g>
}
