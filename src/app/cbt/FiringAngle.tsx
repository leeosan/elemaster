"use client"
import { useId, useRef, useState, type PointerEvent } from "react"
import { A, AMP, BLUE, INK, L, PAPER, RED, SOFT, T, path } from "@/app/components/draw"
import { average, firingCase, maxAlpha, output, type Circuit, type FiringCase } from "@/lib/firing"

// 만져 보는 해설 (2026-12-27 사용자 "샘플진행"): 해설 아래에서 점호각을 밀면 출력 파형과 평균전압이 함께 변한다.
//  - 붙는 문제와 조건은 lib/firing.ts 의 표. 표에 없는 문제에는 아무것도 그리지 않는다.
//  - 답을 본 뒤에만 그린다(부르는 쪽이 조건). 처음에는 그 문제의 조건으로 맞춰 놓는다.
//  - 파형 위를 옆으로 밀어도 되고 아래 막대를 밀어도 된다. 파형 위에서 위아래로 쓸면 화면이 그대로 넘어간다(touch-action pan-y).

const CIRCUITS: [Circuit, string, string][] = [["half", "반파", "저항 부하"], ["full", "전파", "저항 부하"], ["fullL", "전파", "L이 큰 부하"]]
const X0 = 20, XW = 320, Y0 = 112, AMPL = 78, H = 214
// 막대의 손잡이는 손가락으로 잡기 좋게 28px (크롬·사파리는 -webkit-, 파이어폭스는 -moz-)
const TRACK = "[&::-webkit-slider-runnable-track]:h-2 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-gray-300 [&::-moz-range-track]:h-2 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-gray-300"
const THUMB = "[&::-webkit-slider-thumb]:-mt-2.5 [&::-webkit-slider-thumb]:size-7 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-rust [&::-moz-range-thumb]:size-7 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-rust"
const px = (deg: number) => X0 + (deg / 360) * XW
const py = (v: number) => Y0 - v * AMPL

/** 출력 파형과 축 사이. sign 1 = 축 위, -1 = 축 아래 */
const area = (c: Circuit, alpha: number, sign: 1 | -1) =>
  `M${px(0)} ${Y0}` + Array.from({ length: 361 }, (_, d) => `L${px(d).toFixed(1)} ${py(sign * Math.max(0, sign * output(c, alpha, d))).toFixed(1)}`).join("") + `L${px(360)} ${Y0}Z`

export default function FiringAngle({ questionId }: { questionId: number }) {
  const q = firingCase(questionId)
  return q ? <Figure key={questionId} q={q} /> : null
}

function Figure({ q }: { q: FiringCase }) {
  const [circuit, setCircuit] = useState(q.circuit)
  const [picked, setPicked] = useState(q.alpha)
  const drag = useRef<{ x: number; on: boolean } | null>(null)
  const id = useId()

  const max = maxAlpha(circuit), alpha = Math.min(picked, max)
  const peak = q.peak ? q.volt : q.volt * Math.SQRT2
  const volts = (ratio: number) => (peak * ratio).toFixed(q.peak ? 2 : 1)   // 최댓값으로 묻는 문제(64회 6번)는 보기가 소수 둘째 자리까지다
  const avg = average(circuit, alpha), ed = volts(avg)
  const percent = Math.round((avg / average(circuit, 0)) * 100)
  const home = circuit === q.circuit && alpha === q.alpha

  const slide = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const deg = ((((e.clientX - box.left) / box.width) * 360 - X0) / XW) * 360
    setPicked(Math.round(Math.min(max, Math.max(0, deg))))
  }
  const down = (e: PointerEvent<SVGSVGElement>) => { if (e.isPrimary && e.button === 0) drag.current = { x: e.clientX, on: false } }
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current
    if (!d) return
    if (!d.on && Math.abs(e.clientX - d.x) > 3) { d.on = true; e.currentTarget.setPointerCapture(e.pointerId) }
    if (d.on) slide(e)
  }
  const up = (e: PointerEvent<SVGSVGElement>) => { if (drag.current) slide(e); drag.current = null }
  const drop = () => { drag.current = null }

  const E = q.peak ? "Vm" : "√2·E", volt = q.peak ? `${q.volt}` : `√2×${q.volt}`
  const [rule, sum] = circuit === "half" ? [`Ed = (${E}/2π) × (1 + cosα)`, `(${volt}/2π) × (1+cos${alpha}°)`]
    : circuit === "full" ? [`Ed = (${E}/π) × (1 + cosα)`, `(${volt}/π) × (1+cos${alpha}°)`]
    : [`Ed = (2${q.peak ? "Vm" : "√2·E"}/π) × cosα`, `(2${q.peak ? "×" : ""}${volt}/π) × cos${alpha}°`]
  const say = circuit === "fullL"
    ? alpha === 0 ? "α가 0°이면 다이오드 정류와 같습니다. 조금씩 밀어 보세요."
      : alpha === 90 ? "주황과 빨강의 넓이가 같아져 평균전압이 0이 됩니다."
      : "L이 전류를 이어 주어 전압이 음(−)이 된 뒤에도 켜져 있습니다. 빨간 넓이만큼 평균전압이 깎입니다."
    : alpha === 0 ? "α가 0°이면 다이오드 정류와 같습니다. 조금씩 밀어 보세요."
      : alpha === 180 ? "켜져 있는 구간이 없어 평균전압이 0입니다."
      : `α부터 180°까지만 켜져 있습니다. 주황 넓이를 ${circuit === "half" ? "한 주기" : "반 주기"}에 고르게 편 높이가 평균전압입니다.`

  const lineX = px(alpha), avgY = py(avg)
  return (
    <section aria-labelledby={id} className="mb-4 rounded border border-line bg-paper p-3 text-[15px] leading-relaxed text-ink sm:p-4">
      <h3 id={id} className="font-bold">만져 보는 해설: 점호각과 평균전압</h3>
      <p className="text-[14px] text-muted">파형이나 아래 막대를 옆으로 밀어 보세요.</p>

      <div role="group" aria-label="회로" className="mt-3 grid grid-cols-3 gap-2">
        {CIRCUITS.map(([c, name, load]) => (
          <button key={c} type="button" aria-pressed={c === circuit} onClick={() => setCircuit(c)}
            className={`min-h-12 rounded border px-1 py-1 leading-tight ${c === circuit ? "border-wood bg-wood text-onwood" : "border-line bg-paper hover:border-wood"}`}>
            <b className="block">{name}</b><span className="text-[13px]">{load}</span>
          </button>
        ))}
      </div>

      <svg viewBox={`0 0 360 ${H}`} role="img" aria-label={`점호각 ${alpha}도일 때의 출력 파형. 평균전압 ${ed}볼트`}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={drop} onPointerLeave={() => { if (!drag.current?.on) drop() }}
        className="mx-auto mt-3 block h-auto w-full max-w-[520px] cursor-ew-resize touch-pan-y select-none">
        <path d={area(circuit, alpha, 1)} fill={AMP} fillOpacity={0.55} />
        {circuit === "fullL" && <path d={area(circuit, alpha, -1)} fill={RED} fillOpacity={0.45} />}
        <path d={path((d) => [px(d), py(Math.sin((d * Math.PI) / 180))], 0, 360)} fill="none" stroke={SOFT} strokeWidth={1.5} strokeDasharray="3 4" />
        <path d={path((d) => [px(d), py(output(circuit, alpha, d))], 0, 360, 720)} fill="none" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        <A p={[X0, Y0, 356, Y0]} c={SOFT} w={1.5} />
        <L p={[X0, avgY, X0 + XW, avgY]} c={BLUE} w={2.5} d />
        <g stroke={PAPER} strokeWidth={5} strokeLinejoin="round" paintOrder="stroke"><T x={X0 + XW} y={avgY - 8} a="end" c={BLUE} b>평균 {ed}V</T></g>
        <L p={[lineX, 26, lineX, Y0 + AMPL]} c={RED} w={2} />
        <T x={Math.max(34, lineX)} y={18} c={RED} s={15} b>α = {alpha}°</T>
        {[0, 180, 360].map((d) => <T key={d} x={px(d)} y={H - 6} c={SOFT} s={13}>{d}°</T>)}
      </svg>

      <input type="range" min={0} max={max} step={1} value={alpha} onChange={(e) => setPicked(Number(e.target.value))}
        aria-label="점호각" aria-valuetext={`${alpha}도, 평균전압 ${ed}볼트`}
        className={`mt-1 block h-11 w-full cursor-pointer appearance-none bg-transparent touch-pan-y ${TRACK} ${THUMB}`} />

      <div className="mt-1 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <p className="tabular"><span className="text-muted">평균전압</span> <b className="text-[26px] leading-none">{ed}V</b> <span className="text-[14px] text-muted">0°일 때의 {percent}%</span></p>
        <button type="button" disabled={home} onClick={() => { setCircuit(q.circuit); setPicked(q.alpha) }}
          className="min-h-11 rounded border border-wood px-3 font-semibold hover:bg-board disabled:border-line disabled:text-muted">
          {q.sample ? "처음 값으로" : `이 문제 조건 (${q.volt}V, ${q.alpha}°)`}
        </button>
      </div>
      <p className="mt-2 rounded bg-board/60 px-3 py-2 tabular"><b>{rule}</b><br />= {sum} = {ed}V</p>
      {q.note && <p className="mt-2">{q.note}</p>}
      <p className="mt-2 min-h-[4.9em] sm:min-h-[3.3em]">{say}</p>
      {q.sample && <p className="mt-1 text-[14px] text-muted">식을 묻는 문제라 전압은 {q.volt}V로 예를 들었습니다.</p>}
    </section>
  )
}
