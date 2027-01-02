"use client"
import { Fragment, useState, type ReactNode } from "react"
import { GRAY_LABELS, cellToMinterm, getGroupRects, mintermToCell, reasonOf, shownGroups, wrapOf, type CellValue, type Group, type KMapConfig, type Kept, type simplify } from "@/lib/karnaugh"
import { ladderOf, logicOf } from "@/lib/karnaugh-circuit"
import { Dot, INK, L, LINE, PAPER, SOFT, T } from "@/app/components/draw"

// 결과가 나온 까닭(2027-01-02): 묶은 그림과 식의 항을 같은 색·번호로 잇고, 누른 묶음의 이유 한 줄, 논리 회로, 래더를 보인다.
// 계산은 lib/karnaugh.ts, 회로 자리는 lib/karnaugh-circuit.ts. 그림은 모두 그 좌표대로만 그린다(점검 스크립트가 같은 좌표를 본다).
const CARD = "bg-white p-3 sm:p-4 rounded-xl shadow-sm border border-gray-200"
const PURPLE = "#7B3FB5"
const EXAMPLE: Record<number, CellValue[]> = {
  2: [0, 1, 1, 1],
  3: [1, 0, 1, 0, 1, 1, 1, 0],
  4: [1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, "X", 0, "X"],
}

/** 글자마다 윗줄을 따로 긋는다. 이어 그으면 ab 전체의 부정으로 읽힌다 */
const Term = ({ kept }: { kept: Kept[] }) =>
  kept.length ? <span className="font-mono">{kept.map((k) => <span key={k.name} className="mx-[1.5px] inline-block leading-none" style={k.on ? undefined : { borderTop: "2px solid" }}>{k.name}{!k.on && <span className="sr-only"> 부정</span>}</span>)}</span> : <span className="font-mono">1</span>
const SvgTerm = ({ kept }: { kept: Kept[] }) => <>{kept.map((k, i) => <tspan key={k.name} dx={i ? 3 : 0} textDecoration={k.on ? undefined : "overline"}>{k.name}</tspan>)}</>
const Num = ({ x, y, n, c }: { x: number; y: number; n: number; c: string }) => <g><circle cx={x} cy={y} r={9.5} fill={c} /><T x={x} y={y + 4.7} s={13} b c="#FFFFFF">{n}</T></g>
const names = (v: string[]) => v.map((n, i) => <Fragment key={n}>{i > 0 && ", "}<b className="font-mono">{n}</b></Fragment>)

type Pick = (prime: string | null) => void
type Shown = { groups: Group[]; kept: Kept[][]; sel: number }
const dim = (sel: number, g: number) => (sel < 0 || g === sel || g < 0 ? 1 : 0.18)

export default function Explain({ values, config, result, onExample }: { values: CellValue[]; config: KMapConfig; result: ReturnType<typeof simplify>; onExample: (v: CellValue[]) => void }) {
  const [picked, pick] = useState<string | null>(null)
  const groups = shownGroups(result, config)
  const kept = groups.map((g) => reasonOf(g.cells, config).kept)
  const sel = groups.findIndex((g) => g.prime === picked)
  const shown = { groups, kept, sel }
  const same = result.expr === "0" || result.expr === "1"

  if (groups.length === 0) return (
    <section className={CARD}>
      <h2 className="text-base font-bold text-ink">왜 이렇게 묶일까</h2>
      <p className="mt-2 text-sm leading-relaxed text-gray-700">위 표에 1을 넣으면 묶은 그림, 식이 나온 이유, 논리 회로와 래더가 여기에 나옵니다.</p>
      <button type="button" onClick={() => onExample(EXAMPLE[config.size])} className="mt-3 min-h-11 rounded-lg bg-wood px-4 text-[15px] font-semibold text-onwood hover:brightness-125">{config.size}변수 예시 넣어 보기</button>
    </section>
  )

  return (
    <>
      <section className={CARD}>
        <h2 className="text-base font-bold text-ink">왜 이렇게 묶일까</h2>
        <div className="mt-3 grid gap-4 lg:grid-cols-2 lg:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-2 text-xl font-bold text-ink" role="group" aria-label="식의 항. 누르면 이유가 나옵니다">
              <span className="mr-1 font-mono">F =</span>
              {groups.map((g, i) => (
                <Fragment key={g.prime}>
                  {i > 0 && <span className="font-mono">+</span>}
                  <button type="button" aria-pressed={i === sel} onClick={() => pick(i === sel ? null : g.prime)}
                    className="flex min-h-11 items-center gap-1.5 rounded-lg border-2 px-2" style={{ borderColor: g.color, color: g.color, background: i === sel ? `${g.color}26` : PAPER }}>
                    <span aria-hidden className="flex h-5 w-5 items-center justify-center rounded-full text-[13px] leading-none text-[#fff]" style={{ background: g.color }}>{i + 1}</span>
                    <Term kept={kept[i]} />
                  </button>
                </Fragment>
              ))}
            </div>
            <div aria-live="polite" className="mt-3 min-h-[7.5rem] border-t border-line pt-3 text-[15px] leading-relaxed text-ink">
              {sel < 0 ? <p>항이나 그림 속 묶음을 누르면 어떤 글자가 사라지고 남는지 나옵니다.</p> : <Reason g={groups[sel]} n={sel + 1} values={values} config={config} />}
            </div>
            <p className="text-[13px] leading-relaxed text-gray-500">윗줄이 있는 글자는 부정입니다. 위 결과의 <span className="font-mono">a&apos;</span>와 같은 뜻입니다.{result.ties > 1 && " 이 표는 묶는 방법이 더 있어, 똑같이 짧은 다른 식도 정답입니다."}</p>
          </div>
          <MapFigure values={values} config={config} {...shown} pick={pick} />
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className={CARD}>
          <h2 className="text-base font-bold text-ink">논리 회로</h2>
          {same ? <Always gate /> : <LogicFigure config={config} {...shown} />}
        </section>
        <section className={CARD}>
          <h2 className="text-base font-bold text-ink">래더</h2>
          {same ? <Always /> : <LadderFigure config={config} {...shown} />}
        </section>
      </div>
    </>
  )
}

const Always = ({ gate }: { gate?: boolean }) => <p className="mt-2 text-sm leading-relaxed text-gray-700">{gate ? "F는 늘 1입니다. 입력이 무엇이든 켜지므로 게이트가 필요 없습니다." : "F는 늘 1입니다. 접점 없이 코일을 바로 이으면 됩니다."}</p>

function Reason({ g, n, values, config }: { g: Group; n: number; values: CellValue[]; config: KMapConfig }) {
  const { gone, kept } = reasonOf(g.cells, config), wrap = wrapOf(g.cells, config), xs = g.cells.filter((m) => values[m] === "X").length
  return (
    <>
      <p>
        <b style={{ color: g.color }}>{n}번 묶음({g.cells.length}칸)</b>:{" "}
        {gone.length > 0 ? <>{names(gone)}는 0과 1이 다 들어 있어 사라집니다. </> : <>한 칸뿐이라 사라지는 글자가 없습니다. </>}
        {kept.length > 0
          ? <>{kept.map((k, i) => <Fragment key={k.name}>{i > 0 && ", "}<b className="font-mono">{k.name}</b>는 늘 {k.on ? 1 : 0}</Fragment>)}이라 <b style={{ color: g.color }}><Term kept={kept} /></b>만 남습니다.</>
          : <>남는 글자가 없어 F는 늘 1입니다.</>}
      </p>
      {(wrap.row || wrap.col) && <p className="mt-1 text-gray-700">{wrap.row && wrap.col ? "맵은 위아래와 양옆이 모두 이어져 있어 네 귀퉁이가 한 묶음입니다." : wrap.col ? "맵의 왼쪽 끝과 오른쪽 끝은 이웃이라 한 묶음입니다." : "맵의 맨 윗줄과 맨 아랫줄은 이웃이라 한 묶음입니다."}</p>}
      {xs > 0 && <p className="mt-1 text-gray-700">X {xs}칸은 1로 보고 함께 묶어 식을 줄였습니다.</p>}
    </>
  )
}

const Frame = ({ x0 = 0, h, alt, note, children }: { x0?: number; h: number; alt: string; note: ReactNode; children: ReactNode }) => (
  <figure className="mt-2">
    <svg viewBox={`${x0} 0 360 ${h}`} role="img" aria-label={alt} className="mx-auto block h-auto w-full max-w-[460px]">{children}</svg>
    <figcaption className="mt-2 text-center text-[13px] leading-relaxed text-gray-500 text-balance">{note}</figcaption>
  </figure>
)

const S = 64, HX = 50, HY = 44
function MapFigure({ values, config, groups, sel, pick }: Shown & { values: CellValue[]; config: KMapConfig; pick: Pick }) {
  const rows = 1 << config.rowBits, cols = 1 << config.colBits, W = cols * S, H = rows * S
  const head = (bits: number) => (bits === 2 ? GRAY_LABELS : ["0", "1"])
  const used = new Set(groups.flatMap((g) => g.cells))
  // 같은 칸을 덮는 묶음끼리는 안쪽으로 한 겹씩 들여 그린다
  const level: number[] = []
  groups.forEach((g, i) => { const busy = groups.slice(0, i).flatMap((o, j) => (o.cells.some((m) => g.cells.includes(m)) ? [level[j]] : [])); let k = 0; while (busy.includes(k)) k++; level.push(k) })
  const order = groups.map((_, i) => i).sort((a, b) => Number(a === sel) - Number(b === sel))
  const tap = (m: number) => {
    const on = groups.map((g, i) => (g.cells.includes(m) ? i : -1)).filter((i) => i >= 0)
    if (!on.length) return pick(null)
    const next = on[on.indexOf(sel) + 1]
    pick(next === undefined ? null : groups[next].prime)
  }
  const wraps = groups.some((g) => { const w = wrapOf(g.cells, config); return w.row || w.col }), hasX = values.includes("X")
  return (
    <Frame x0={(HX + W + 10 - 360) / 2} h={HY + H + 14} alt={`묶은 카르노맵. ${groups.map((g, i) => `${i + 1}번 묶음 ${g.term}, ${g.cells.join("·")}번 칸`).join(". ")}`}
      note={<>{wraps && "터진 쪽은 맞은편 끝과 이어진 묶음입니다. "}{hasX && "X 아래의 →1, →0은 그 칸을 무엇으로 보았는지입니다. "}{!wraps && !hasX && "칸 왼쪽 위의 작은 숫자는 진리표의 줄 번호입니다."}</>}>
      <L p={[HX - 34, 10, HX, HY]} c={LINE} w={1.5} />
      <T x={HX - 6} y={18} b s={15}>{config.colLabel}</T><T x={HX - 30} y={40} b s={15}>{config.rowLabel}</T>
      {head(config.colBits).map((t, i) => <T key={t} x={HX + S * (i + 0.5)} y={34} s={15} b c={SOFT}>{t}</T>)}
      {head(config.rowBits).map((t, i) => <T key={t} x={HX - 14} y={HY + S * (i + 0.5) + 5} s={15} b c={SOFT}>{t}</T>)}
      {values.map((_, m) => { const { row, col } = mintermToCell(m, config); return <rect key={m} x={HX + col * S} y={HY + row * S} width={S} height={S} fill={PAPER} stroke={LINE} strokeWidth={1.2} /> })}
      {order.map((i) => (
        <g key={groups[i].prime} opacity={dim(sel, i)}>
          {getGroupRects(groups[i].cells, config).map((r, k, all) => {
            const mate = (a: "row" | "col") => all.some((o) => o[a] !== r[a]), q = 5 + level[i] * 5
            const open = { l: mate("col") && r.col === 0, r: mate("col") && r.col > 0, t: mate("row") && r.row === 0, b: mate("row") && r.row > 0 }
            const x1 = HX + r.col * S + (open.l ? -7 : q), x2 = HX + (r.col + r.colSpan) * S - (open.r ? -7 : q), y1 = HY + r.row * S + (open.t ? -7 : q), y2 = HY + (r.row + r.rowSpan) * S - (open.b ? -7 : q)
            return <g key={k}><path d={outline(x1, y1, x2, y2, open, true)} fill={groups[i].color} opacity={i === sel ? 0.24 : 0.1} /><path d={outline(x1, y1, x2, y2, open)} fill="none" stroke={groups[i].color} strokeWidth={i === sel ? 4 : 3} strokeLinecap="round" /></g>
          })}
        </g>
      ))}
      {values.map((v, m) => {
        const { row, col } = mintermToCell(m, config), x = HX + col * S, y = HY + row * S
        return <g key={m}><text x={x + 20} y={y + 24} fontSize={11} fill={SOFT} textAnchor="middle" stroke={PAPER} strokeWidth={3} paintOrder="stroke">{m}</text>
          <T x={x + S / 2} y={y + (v === "X" ? 42 : 45)} s={20} b={v !== 0} c={v === 1 ? INK : v === "X" ? PURPLE : "#9A8870"}>{v}</T>{v === "X" && <T x={x + S / 2} y={y + 56} s={13} b c={PURPLE}>{used.has(m) ? "→1" : "→0"}</T>}</g>
      })}
      {groups.map((g, i) => {
        // 번호는 그 묶음만 덮는 칸에 붙인다(가장 짧은 식에는 늘 있다)
        const m = g.cells.find((c) => values[c] === 1 && groups.every((o) => o === g || !o.cells.includes(c))) ?? g.cells[0], { row, col } = mintermToCell(m, config)
        return <g key={g.prime} opacity={dim(sel, i)}><Num x={HX + col * S + 47} y={HY + row * S + 47} n={i + 1} c={g.color} /></g>
      })}
      {Array.from({ length: rows * cols }, (_, i) => <rect key={i} x={HX + (i % cols) * S} y={HY + Math.floor(i / cols) * S} width={S} height={S} fill="transparent" className="cursor-pointer" onClick={() => tap(cellToMinterm(Math.floor(i / cols), i % cols, config))} />)}
    </Frame>
  )
}

/** 둥근 네모. 이어진 쪽(open)은 선을 긋지 않는다. fill = 안을 칠할 닫힌 꼴 */
function outline(x1: number, y1: number, x2: number, y2: number, o: { l: boolean; r: boolean; t: boolean; b: boolean }, fill = false) {
  const R = 13, c = (a: boolean, b: boolean) => (a || b ? 0 : R)
  const tl = c(o.t, o.l), tr = c(o.t, o.r), br = c(o.b, o.r), bl = c(o.b, o.l)
  const side = (hide: boolean, to: string, end: string, r: number, ex: number, ey: number) => (hide && !fill ? `M${end}` : to) + (r ? `A${R} ${R} 0 0 1 ${ex} ${ey}` : "")
  return `M${x1 + tl} ${y1}` + side(o.t, `H${x2 - tr}`, `${x2 - tr} ${y1}`, tr, x2, y1 + tr) + side(o.r, `V${y2 - br}`, `${x2} ${y2 - br}`, br, x2 - br, y2)
    + side(o.b, `H${x1 + bl}`, `${x1 + bl} ${y2}`, bl, x1, y2 - bl) + side(o.l, `V${y1 + tl}`, `${x1} ${y1 + tl}`, tl, x1 + tl, y1)
}

function LogicFigure({ config, groups, kept, sel }: Shown & { config: KMapConfig }) {
  const c = logicOf(groups, config.vars), col = (g: number) => (g < 0 ? INK : groups[g].color)
  return (
    <Frame x0={c.x0} h={c.h} alt={`논리 회로. F = ${groups.map((g) => g.term).join(" + ")}`} note={[kept.some((k) => k.length > 1) && "한 묶음이 AND 하나입니다.", kept.some((k) => k.length === 1) && "글자가 하나뿐인 묶음은 AND 없이 바로 잇습니다.", groups.length > 1 ? "묶음끼리는 OR로 더합니다." : "묶음이 하나라 OR가 없습니다."].filter(Boolean).join(" ")}>
      {c.wires.map((w, i) => <g key={i} opacity={dim(sel, w.g)}><L p={w.p} c={col(w.g)} w={w.g < 0 ? 1.8 : 2.4} /></g>)}
      {c.dots.map(([x, y]) => <Dot key={`${x} ${y}`} x={x} y={y} r={3.2} />)}
      {c.gates.map((g, i) => {
        const t = g.y - g.h / 2, b = g.y + g.h / 2
        const d = g.k === "AND" ? `M${g.x} ${t}h18A18 ${g.h / 2} 0 0 1 ${g.x + 18} ${b}h-18Z` : g.k === "OR" ? `M${g.x} ${t}Q${g.x + 22} ${t} ${g.x + 36} ${g.y}Q${g.x + 22} ${b} ${g.x} ${b}Q${g.x + 9} ${g.y} ${g.x} ${t}Z` : `M${g.x - 10} ${g.y}h20L${g.x} ${g.y + 19}Z`
        return <g key={i} opacity={dim(sel, g.g)}><path d={d} fill="#FBF1E6" stroke={col(g.g)} strokeWidth={2} strokeLinejoin="round" />{g.k === "NOT" && <circle cx={g.x} cy={g.y + 23} r={4} fill="#FBF1E6" stroke={INK} strokeWidth={2} />}</g>
      })}
      {c.labels.map((m) => <g key={m.g} opacity={dim(sel, m.g)}><Num x={m.x - 8} y={m.y - 5} n={m.g + 1} c={col(m.g)} /><T x={m.x + 5} y={m.y} a="start" b s={15} c={col(m.g)}><SvgTerm kept={kept[m.g]} /></T></g>)}
      {c.inputs.map((i) => <T key={i.name} x={i.at[0]} y={15} b s={16}>{i.name}</T>)}
      <T x={c.out[0] + 9} y={c.out[1] + 5} b s={16}>F</T>
    </Frame>
  )
}

function LadderFigure({ config, groups, sel }: Shown & { config: KMapConfig }) {
  const l = ladderOf(groups, config.vars), col = (g: number) => (g < 0 ? INK : groups[g].color), { coil } = l
  return (
    <Frame x0={l.x0} h={l.h} alt={`래더. ${groups.map((g, i) => `${i + 1}째 줄 ${g.term}`).join(", ")} 이 병렬로 코일 F에 이어진다`} note={`한 줄 안은 직렬(곱)${groups.length > 1 ? ", 줄끼리는 병렬(합)" : ""}입니다. 빗금 친 것은 b접점으로, 입력이 0일 때 이어집니다.`}>
      {[l.left, l.right].map((w, i) => <L key={i} p={w.p} w={3.5} />)}
      {l.wires.map((w, i) => <g key={i} opacity={dim(sel, w.g)}><L p={w.p} c={col(w.g)} w={w.g < 0 ? 1.8 : 2.4} /></g>)}
      {l.contacts.map((k, i) => (
        <g key={i} opacity={dim(sel, k.g)}><L p={[k.x1, k.y - 11, k.x1, k.y + 11]} c={col(k.g)} w={2.6} /><L p={[k.x2, k.y - 11, k.x2, k.y + 11]} c={col(k.g)} w={2.6} />{k.nc && <L p={[k.x1 - 4, k.y + 10, k.x2 + 4, k.y - 10]} c={col(k.g)} w={2.2} />}<T x={(k.x1 + k.x2) / 2} y={k.y - 16} b s={15}>{k.name}</T></g>
      ))}
      {l.marks.map((m) => <g key={m.g} opacity={dim(sel, m.g)}><Num x={m.x} y={m.y} n={m.g + 1} c={col(m.g)} /></g>)}
      {l.dots.map(([x, y]) => <Dot key={y} x={x} y={y} r={3.2} />)}
      <circle cx={(coil.x1 + coil.x2) / 2} cy={coil.y} r={14} fill="#FBF1E6" stroke={INK} strokeWidth={2} /><T x={(coil.x1 + coil.x2) / 2} y={coil.y + 5} b s={15}>F</T>
    </Frame>
  )
}
