import Link from "next/link"
import type { Block } from "@/lib/plc-basics"
import { FigureView } from "@/app/components/draw"
import Rich from "@/app/pildap/Rich"
import { FIGURES } from "./figures"
import LadderLab from "./LadderLab"

/** 글 한 줄: `P40` 은 줄이 나뉘지 않는 굵은 글씨 */
export const Say = ({ text }: { text: string }) => <>{text.split("`").map((s, i) => (i % 2 ? <b key={i} className="font-semibold whitespace-nowrap">{s}</b> : <Rich key={i} text={s} />))}</>

const CELL = "border border-line px-1.5 py-2 align-top sm:px-2.5"
export const GO = "inline-flex min-h-11 items-center rounded border border-wood px-4 text-[15px] font-semibold hover:bg-board"

/** 기본개념 글의 조각들: 글, 목록, 그림, 눌러 보는 래더, 표, 바로가기 */
export default function Blocks({ b }: { b: Block[] }) {
  return <>{b.map((x, i) => <Piece key={i} x={x} />)}</>
}

function Piece({ x }: { x: Block }) {
  if (typeof x === "string") return <p className="mt-3"><Say text={x} /></p>
  if ("ul" in x) return <ul className="mt-3 list-disc space-y-1.5 pl-5">{x.ul.map((t) => <li key={t}><Say text={t} /></li>)}</ul>
  if ("ol" in x) return <ol className="mt-3 list-decimal space-y-1.5 pl-6">{x.ol.map((t) => <li key={t}><Say text={t} /></li>)}</ol>
  if ("fig" in x) return <FigureView f={FIGURES[x.fig]} />
  if ("lab" in x) return <LadderLab lab={x.lab} />
  if ("go" in x) return <Link href={x.go[0]} className={`mt-3 mr-2 ${GO}`}>{x.go[1]}</Link>
  if ("hide" in x) return (
    <details className="mt-3">
      <summary className={`${GO} w-fit cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>{x.hide}</summary>
      <Blocks b={x.b} />
    </details>
  )
  const { cap, head, rows } = x.table
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full border-collapse text-[15px] leading-snug">
        {cap && <caption className="pb-1.5 text-left font-semibold">{cap}</caption>}
        <thead><tr>{head.map((h) => <th key={h} scope="col" className={`${CELL} bg-blue-50 text-left font-semibold`}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.join()}>{r.map((c, i) => <td key={i} className={`${CELL} ${i === 0 ? "font-semibold whitespace-nowrap" : ""}`}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}
