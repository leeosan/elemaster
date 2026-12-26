import type { ReactNode } from "react"
import { AMP, BLUE, INK, LINE, PAPER, SOFT } from "@/app/components/draw"

// PLC 기출문제 한 과제 (2026-12-26 사용자: "Plc회차에 출제 문제는 없다 … 올리자 1과제 2과제 1일차 2일차 3일차"): 하는 일, 동작 조건, 타임차트나 순서도.
//  - 글과 차트 값은 DB plc_questions 에 있다(저장소에는 넣지 않는다). 읽는 곳은 load.ts.
//  - 차트의 위치는 모두 칸으로 센다. n = 칸 수, u = 한 칸의 초, v = 동작이 시작되거나 멈추는 순간(세로 점선), z = 맨 위 구간 이름 "0.75-8.1 예 1".
//    r = 줄. "PB_A 1-1.75:2회↓ 12-12.5!" 는 이름, 그리고 막대마다 처음-끝, 글(: 뒤), 먹지 않은 누름(!). "2회↓" 는 막대 자리에 가는 막대 둘을 그린다.
//    램프 막대에는 켜진 시간을 적는다. 끝이 : 이면 적지 않고(도중에 멈춘 것), 이름 뒤에 * 가 있으면 그 줄은 모두 적지 않는다.
//  - 순서도: w = 스위치 상태, s = 덧붙임, p = 갈래들. 글의 첫 자로 칸을 가른다: ? 누름, ! 램프, ~ 기다림, ^ 돌아가는 곳.
export type Chart = { n: number; u: number; r: string[]; v?: number[]; z?: string[] }
export type Flow = { w: string; s?: string; p: string[][] }[]
export type Question = { day: number; task: number; goal: string; conds: string[]; chart: Chart | null; flow: Flow | null; says: string[]; note: string }

/** PB_A 같은 단자 이름은 굵게, 줄이 나뉘지 않게 */
const Names = ({ text }: { text: string }) => <>{text.split(/((?:PB|PL|SS)_[A-E])/).map((s, i) => (i % 2 ? <b key={i} className="whitespace-nowrap font-semibold">{s}</b> : s))}</>

/** 과제가 도는 스위치 상태. 63~65회(0)는 문제마다 달라 조건에 적었다 */
const WHEN = ["", "SS_A만 켠 동안 동작합니다.", "SS_B만 켠 동안 동작합니다."]

export default function Problem({ q, types }: { q: Question; types: string[] }) {
  const id = `d${q.day}-${q.task}`, name = q.task ? `${q.task}과제` : "문제"
  return (
    <section aria-labelledby={id} className="mt-4 overflow-hidden rounded border border-line bg-paper">
      <h3 id={id} className="flex scroll-mt-20 flex-wrap items-baseline gap-x-3 bg-wood px-3 py-2.5 text-onwood sm:px-4"><span className="text-[18px] font-bold">{name}</span>{types.length > 0 && <span className="text-[15px]">{types.join(", ")}</span>}</h3>
      <div className="px-3 py-4 text-[16px] leading-[1.7] sm:px-4">
        <p className="text-[17px] font-semibold leading-snug">{q.goal}</p>
        {WHEN[q.task] && <p className="mt-1.5 text-[15px] text-muted"><Names text={WHEN[q.task]} /></p>}
        {q.conds.length === 1 ? <p className="mt-2"><Names text={q.conds[0]} /></p> : q.conds.length > 1 && <ol className="mt-3 list-decimal space-y-1.5 pl-6 marker:font-semibold marker:text-rust">{q.conds.map((t) => <li key={t}><Names text={t} /></li>)}</ol>}
        {q.note && <p className="mt-3 border-l-4 border-amp pl-3 text-[15px] text-muted"><Names text={q.note} /></p>}
        {q.flow && <FlowView flow={q.flow} />}
        {q.chart && <ChartView c={q.chart} label={`${name} 타임차트`} />}
        {q.says.length > 0 && (
          <details className="mt-1">
            <summary className="flex min-h-11 w-fit cursor-pointer items-center text-[15px] font-semibold text-rust underline underline-offset-2">차트를 글로 보기</summary>
            <ul className="space-y-1 text-[15px] leading-relaxed">{q.says.map((t) => <li key={t}><Names text={t} /></li>)}</ul>
          </details>
        )}
      </div>
    </section>
  )
}

// ── 타임차트: 줄 이름은 HTML, 오른쪽은 가로만 늘어나는 SVG(x 는 %, y 는 px)라 어느 폭에서나 글자 크기가 같다
const ROW = 22, BAR = 14, GAP = 8, TOP = 24
const FILL: Record<string, string> = { SS: SOFT, PB: BLUE, PL: AMP }
const span = (s: string) => s.split("-").map(parseFloat)
const rowOf = (line: string) => {
  const [name, ...bars] = line.split(" "), kind = name.slice(0, 2)
  return { k: name.slice(0, 4), kind, bars: bars.map((s) => { const [at, text] = s.split(":"), [a, b] = span(at); return { a, b, off: s.endsWith("!"), text: name.endsWith("*") ? "" : text } }) }
}
const sec = (n: number) => `${Math.round(n * 100) / 100}초`
/** 막대 안에 글자가 들어가는지: 좁은 휴대폰에서도 들어가면 "", 넓은 화면에서만 들어가면 휴대폰에서 숨김, 안 들어가면 null */
const fits = (share: number, text: string) => { const w = text.length * 7 + 9; return share * 215 >= w ? "" : share * 560 >= w ? "max-sm:hidden" : null }

function ChartView({ c, label }: { c: Chart; label: string }) {
  const x = (n: number) => `${Math.round((n / c.n) * 1e5) / 1e3}%`, rows = c.r.map(rowOf), tops: number[] = []
  rows.forEach((r, i) => tops.push(i === 0 ? TOP : tops[i - 1] + ROW + (r.kind === rows[i - 1].kind ? 0 : GAP)))
  const h = tops[tops.length - 1] + ROW + 2, bars: ReactNode[] = [], texts: ReactNode[] = []
  for (const s of c.z ?? []) {
    const cut = s.indexOf(" "), [a, b] = span(s.slice(0, cut))
    bars.push(<line key={s} x1={x(a)} x2={x(b)} y1={TOP - 6} y2={TOP - 6} stroke={INK} strokeWidth={1.5} />)
    texts.push(<text key={s} x={x((a + b) / 2)} y={12} textAnchor="middle" fontWeight={700}>{s.slice(cut + 1)}</text>)
  }
  rows.forEach((r, i) => r.bars.forEach(({ a, b, off, text }) => {
    const y = tops[i] + ROW - 3 - BAR, key = `${r.k}${a}`
    if (r.kind === "PL") {
      const t = text ?? sec((b - a) * c.u), cls = t ? fits((b - a) / c.n, t) : null
      bars.push(<rect key={key} x={x(a)} width={x(b - a)} y={y} height={BAR} fill={AMP} />)
      if (cls !== null) texts.push(<text key={key} x={x((a + b) / 2)} y={y + 11} textAnchor="middle" className={cls} stroke="none">{t}</text>)
      return
    }
    const m = Math.min(6, Number(text?.match(/^\d+(?=회)/)?.[0] ?? 1)), w = (b - a) / (2 * m - 1)
    for (let j = 0; j < m; j++) bars.push(<rect key={key + j} x={x(a + 2 * w * j)} width={x(w)} y={y} height={BAR} {...(off ? { fill: PAPER, stroke: BLUE, strokeDasharray: "2 2" } : { fill: FILL[r.kind] })} />)
    if (text) texts.push(<text key={key} x={x(b)} dx={2} y={y + 11}>{text}</text>)
  }))
  return (
    <figure className="mt-4">
      <div className="flex">
        <div aria-hidden className="relative w-11 shrink-0 text-[13px] font-semibold tabular" style={{ height: h }}>
          {rows.map((r, i) => <span key={r.k} className="absolute left-0 leading-[22px]" style={{ top: tops[i] }}>{r.k}</span>)}
        </div>
        <svg role="img" aria-label={`${label}. 내용은 아래 차트를 글로 보기에 있습니다.`} width="100%" height={h} className="block min-w-0 flex-1 overflow-visible">
          {Array.from({ length: c.n + 1 }, (_, i) => <line key={i} x1={x(i)} x2={x(i)} y1={TOP - 2} y2={h} stroke={LINE} strokeWidth={0.6} />)}
          {tops.map((t) => <line key={t} x1="0" x2="100%" y1={t + ROW - 3} y2={t + ROW - 3} stroke={SOFT} strokeWidth={0.8} />)}
          {bars}
          {(c.v ?? []).map((a) => <line key={a} x1={x(a)} x2={x(a)} y1={TOP - 2} y2={h} stroke={INK} strokeWidth={0.9} strokeDasharray="2 3" />)}
          {/* 글자는 맨 위에. 바탕색 테두리를 둘러 세로 점선이 글자를 지나가지 않게 한다 */}
          <g fontSize={12} fontWeight={600} fill={INK} stroke={PAPER} strokeWidth={3} strokeLinejoin="round" paintOrder="stroke">{texts}</g>
        </svg>
      </div>
      <figcaption className="mt-1.5 text-[14px] text-muted"><b className="font-semibold text-ink">한 칸은 {sec(c.u)}</b>{c.r.some((s) => s.includes("!")) && <span className="ml-3">점선 막대는 먹지 않은 누름</span>}</figcaption>
    </figure>
  )
}

// ── 순서도: 스위치 상태마다 칸 하나, 갈래마다 위에서 아래로
const STEP: Record<string, string> = { "?": "border-2 border-[#1F5C8B]", "!": "border-2 border-amp bg-[#FBE7CF]", "~": "border-2 border-dashed border-muted", "^": "text-muted" }
const READ: Record<string, string> = { "?": "버튼: ", "!": "램프: ", "~": "기다림: ", "^": "돌아감: " }

function FlowView({ flow }: { flow: Flow }) {
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      {flow.map((f) => (
        <section key={f.w} aria-label={f.w} className={`rounded border border-line bg-white ${f.p.length > 1 ? "sm:col-span-2" : ""}`}>
          <p className="border-b border-line px-3 py-2 text-[15px] font-semibold">{f.w}</p>
          {f.s && <p className="px-3 pt-2 text-[15px] leading-snug text-muted"><Names text={f.s} /></p>}
          <div className={`grid gap-4 p-3 text-[15px] leading-snug ${f.p.length > 2 ? "sm:grid-cols-3" : f.p.length > 1 ? "grid-cols-2" : ""}`}>
            {f.p.map((p, j) => (
              <ol key={j}>
                {p.map((s, i) => (
                  <li key={i}>
                    {i > 0 && <span aria-hidden className="ml-5 block h-3 w-0.5 bg-muted" />}
                    <span className={`inline-block rounded px-2.5 py-1.5 ${STEP[s[0]]}`}><span className="sr-only">{READ[s[0]]}</span>{s[0] === "^" && <span aria-hidden>↺ </span>}<Names text={s.slice(1)} /></span>
                  </li>
                ))}
              </ol>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

/** 문제들 위에 한 번: 차트와 순서도 보는 법, 되살린 문제라는 것 */
export function Guide({ round, chart, flow }: { round: number; chart: boolean; flow: boolean }) {
  return (
    <section aria-label="문제 보는 법" className="mt-4 rounded border border-line bg-paper px-4 py-3 text-[15px] leading-relaxed">
      <ul className="list-disc space-y-1 pl-5">
        {round > 65 && <li><Names text="SS_A만 켜면 1과제, SS_B만 켜면 2과제입니다. 둘 다 켜거나 둘 다 끄면 모두 꺼지고 누른 횟수도 지워집니다." /></li>}
        {chart && <li>↑는 버튼을 누르는 순간, ↓는 눌렀다 떼는 순간입니다. 세로 점선은 동작이 시작되거나 멈추는 때입니다.</li>}
        {flow && <li>스위치가 적힌 상태일 때 그 갈래가 돕니다. 파란 테두리는 버튼, 주황 칸은 램프, 점선 칸은 기다리는 시간이고 ↺는 돌아가는 곳입니다.</li>}
        <li>큐넷이 공개한 문제가 아닙니다. 응시한 분들이 되살린 것을 여러 풀이 영상에서 견주어 다시 적어, 실제 시험과 숫자나 조건이 다를 수 있습니다.{chart && " 버튼이 먹는 순간(↑·↓)과 켜지는 시간은 영상마다 다른 것이 많습니다."}</li>
      </ul>
      {chart && (
        <p aria-hidden className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {[["스위치", SOFT], ["버튼", BLUE], ["램프", AMP]].map(([t, c]) => <span key={t} className="inline-flex items-center gap-1.5"><i className="h-3.5 w-5" style={{ background: c }} />{t}</span>)}
        </p>
      )}
    </section>
  )
}
