import type { ReactNode } from "react"
import Rich from "./Rich"
import { FIGURES } from "./figures"
import { ASKED } from "./figures/asked"
import { gates, ladder, type Drawn } from "./figures/auto"

// 필답 문제 글과 답을 그린다. 글은 DB pildap_questions 에 있고(저장소에는 넣지 않는다), 한 줄이 한 덩어리다.
//  "1) …"      작은 물음               "> …"   풀이 과정(이어진 줄끼리 한 묶음)
//  "답 …"      마지막 답               "※ …"   작은 안내
//  "| a | b |" 표(첫 줄이 머리글)       그 밖    보통 줄
//  "@truth A B | Y | 0 1 1 1"  진리표(입력은 00 01 10 11 차례)
//  "@gates …" "@ladder …"      식에서 그리는 그림(figures/auto)
//  "@이름 | 글 | 글"            미리 그려 둔 그림(figures/asked), 뒤의 글은 그림 속 값
//  "@주제.0"                    그 주제의 첫째 그림(figures/index)을 다시 씀
const Fig = ({ h, alt, note, children }: { h: number; alt: string; note?: string; children: ReactNode }) => (
  <figure className="my-3">
    <svg viewBox={`0 0 360 ${h}`} role="img" aria-label={alt} className="block w-full max-w-[440px] mx-auto h-auto">{children}</svg>
    {note && <figcaption className="mt-1 text-[14px] text-muted text-center text-balance"><Rich text={note} /></figcaption>}
  </figure>
)
const Grid = ({ head, rows, split }: { head: string[]; rows: string[][]; split?: number }) => (
  <div className="my-3 overflow-x-auto">
    <table className={`border-collapse text-[15px] leading-snug tabular ${split ? "mx-auto text-center" : "w-full"}`}>
      <thead><tr className="bg-board">{head.map((c, i) => <th key={i} className={`border border-line px-2 py-1.5 font-semibold sm:px-3 ${split ? "min-w-10" : "text-left"} ${split === i ? "border-l-2 border-l-wood" : ""}`}><Rich text={c} /></th>)}</tr></thead>
      <tbody>{rows.map((r, j) => <tr key={j}>{r.map((c, i) => <td key={i} className={`border border-line px-2 py-1.5 align-top sm:px-3 ${split === i ? "border-l-2 border-l-wood" : ""}`}><Rich text={c} /></td>)}</tr>)}</tbody>
    </table>
  </div>
)
const cells = (s: string) => s.replace(/^\||\|$/g, "").split("|").map((c) => c.trim())

function At({ line }: { line: string }) {
  const [, name, rest] = line.match(/^@(\S+)\s*(.*)$/)!
  if (name === "truth") {
    const [ins, outs, vals] = cells(rest).map((c) => c.split(/\s+/))
    return <Grid head={[...ins, ...outs]} split={ins.length} rows={vals.map((v, i) => [...i.toString(2).padStart(ins.length, "0"), ...v])} />
  }
  const [topic, nth] = name.split(".")
  const d: Drawn | undefined = nth ? FIGURES[topic]?.[+nth] : name === "gates" ? gates(rest) : name === "ladder" ? ladder(rest) : ASKED[name]?.(rest ? cells(rest) : [])
  return d ? <Fig h={d.h} alt={d.alt} note={d.note}>{d.body}</Fig> : null
}

const kind = (s: string) => (s.startsWith(">") ? ">" : s.startsWith("|") ? "|" : s.startsWith("@") ? "@" : s.startsWith("답 ") ? "답" : s.startsWith("※") ? "※" : /^(\d+\)|[①-⑳])/.test(s) ? "1" : "")

export default function Text({ text }: { text: string }) {
  const groups: { k: string; at: number; lines: string[] }[] = []
  text.split("\n").map((s) => s.trim()).filter(Boolean).forEach((s, at) => {
    const k = kind(s), last = groups[groups.length - 1]
    if (last?.k === k && (k === ">" || k === "|" || k === "답")) last.lines.push(s)
    else groups.push({ k, at, lines: [s] })
  })
  return (
    <div className="space-y-2 [overflow-wrap:anywhere]">
      {groups.map(({ k, at, lines }) => {
        if (k === "@") return <At key={at} line={lines[0]} />
        if (k === "|") { const [head, ...rows] = lines.map(cells); return <Grid key={at} head={head} rows={rows} /> }
        if (k === ">") return <div key={at} className="border-l-2 border-line pl-3 space-y-0.5">{lines.map((s, i) => <p key={i}><Rich text={s.slice(1).trim()} /></p>)}</div>
        if (k === "답") return <div key={at} className="space-y-0.5">{lines.map((s, i) => <p key={i} className="font-bold"><span className="mr-2 text-rust">답</span><Rich text={s.slice(2)} /></p>)}</div>
        if (k === "※") return <p key={at} className="text-[14px] leading-relaxed text-muted"><Rich text={lines[0].slice(1).trim()} /></p>
        if (k === "1") { const [, no, body] = lines[0].match(/^(\d+\)|[①-⑳])\s*(.*)$/)!; return <p key={at} className="flex gap-2"><b className="shrink-0">{no}</b><span className="min-w-0"><Rich text={body} /></span></p> }
        return <p key={at}><Rich text={lines[0]} /></p>
      })}
    </div>
  )
}
