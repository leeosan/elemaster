"use client"
import { useState } from "react"
import type { Topic } from "@/lib/pildap"
import Rich from "./Rich"

// 외울 것(공식·표·글). "가리고 외우기" 를 누르면 {{ }} 안의 말이 모두 가려지고, 칸을 누를 때마다 하나씩 보였다 가려졌다 한다.
// 가려도 글자 자리는 그대로 두어(글자만 투명) 눌러도 줄이 움직이지 않는다. 여러 줄에 걸친 칸이 있어 <button> 이 아니라 글 속의 span 이다.
/** 줄이 ① 로 시작하면 그 번호를 목록 표시로 쓴다 */
const NUMBERED = /^[①-⑳]/
/** 짧은 칸(Δ-Δ, 5배)은 줄을 바꾸지 않는다 */
const short = (s: string) => s.replace(/[{}]/g, "").length < 5

type Props = Pick<Topic, "name" | "formulas" | "tables" | "memo">

export default function Memo({ name, formulas, tables, memo }: Props) {
  const [hide, setHide] = useState(false)
  const [open, setOpen] = useState<string[]>([])
  const flip = (k: string) => setOpen((o) => (o.includes(k) ? o.filter((x) => x !== k) : [...o, k]))
  const line = (text: string, at: string) => text.split(/\{\{(.*?)\}\}/).map((s, i) => {
    const k = `${at}.${i}`
    if (i % 2 === 0) return <Rich key={k} text={s} />
    if (!hide) return <span key={k} className="box-decoration-clone rounded bg-blue-100 px-1 font-semibold"><Rich text={s} /></span>
    const shown = open.includes(k)
    return (
      <span key={k} role="button" tabIndex={0} aria-label={shown ? undefined : "가려진 답 보기"}
        onClick={() => flip(k)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(k) } }}
        className={`cursor-pointer select-none box-decoration-clone rounded px-1 font-semibold ${shown ? "bg-blue-100" : "bg-blue-200 text-transparent hover:bg-blue-300"}`}>
        <Rich text={s} />
      </span>
    )
  })

  return (
    <section aria-label={`${name}: 외울 것`} className="mt-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-[17px] font-bold">외울 것</h3>
        <button type="button" aria-pressed={hide} onClick={() => { setHide(!hide); setOpen([]) }}
          className={`min-h-11 rounded border border-wood px-4 text-[15px] font-semibold ${hide ? "bg-wood text-onwood hover:brightness-125" : "hover:bg-board"}`}>
          {hide ? "답 모두 보기" : "가리고 외우기"}
        </button>
      </div>
      {hide && <p role="status" className="mt-1 text-[14px] text-muted">가린 칸을 누르면 답이 보입니다.</p>}
      {formulas && (
        <dl className="mt-3 rounded bg-blue-50 px-4 py-1">
          {formulas.map(([f, note], i) => (
            <div key={f} className="border-b border-line py-2 last:border-0">
              <dt className="text-[17px] font-semibold">{line(f, `f${i}`)}</dt>
              {note && <dd className="text-[14px] text-muted">{line(note, `n${i}`)}</dd>}
            </div>
          ))}
        </dl>
      )}
      {tables?.map((t, i) => (
        <div key={t.cap ?? i} className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-[15px] leading-snug">
            {t.cap && <caption className="pb-1.5 text-left font-semibold">{line(t.cap, `c${i}`)}</caption>}
            <thead><tr>{t.head.map((h) => <th key={h} scope="col" className="border border-line bg-blue-50 px-1.5 py-2 text-left font-semibold sm:px-2.5"><Rich text={h} /></th>)}</tr></thead>
            <tbody>
              {t.rows.map((r, y) => <tr key={y}>{r.map((c, x) => <td key={x} className={`border border-line px-1.5 py-2 align-top sm:px-2.5 ${short(c) ? "whitespace-nowrap" : ""}`}>{line(c, `t${i}.${y}.${x}`)}</td>)}</tr>)}
            </tbody>
          </table>
        </div>
      ))}
      {memo && <ul className="mt-3 list-disc space-y-1.5 pl-5">{memo.map((m, i) => <li key={m} className={NUMBERED.test(m) ? "-ml-5 list-none pl-5 -indent-5" : undefined}>{line(m, `m${i}`)}</li>)}</ul>}
    </section>
  )
}
