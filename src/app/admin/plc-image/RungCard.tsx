"use client"
import { useState } from "react"
import { cleanName, contactsOf, editLogic, formatLogic, group, isName, LogicError, parseLogic, type Contact, type Logic } from "@/lib/plc/logic"
import type { Device } from "@/lib/plc/program"
import Ladder, { contactName } from "./Ladder"
import type { Row } from "./picture"
import { BTN, Choice, INPUT } from "./ui"

type Props = {
  row: Row
  no: number | null                    // 그림의 번호(공통선은 없음)
  here: boolean
  devices: Map<string, Device>
  problems: string[]                   // 이 줄에서 고쳐야 할 것
  notes: string[]                      // AI 가 확신하지 못한 까닭
  other: string | null | undefined     // 두 번째 읽기의 식(다를 때만). null = 두 번째에는 이 코일이 없음
  isTimer: (name: string) => boolean
  onHere: () => void
  onChange: (next: Row) => void
  onRemove: () => void
}

export default function RungCard({ row, no, here, devices, problems, notes, other, isTimer, onHere, onChange, onRemove }: Props) {
  const [pick, setPick] = useState<{ path: number[]; n: number } | null>(null)   // n = 고를 때마다 늘려 이름 칸을 새로 연다
  const [open, setOpen] = useState(false)
  const addrOf = (c: Contact) => { const d = devices.get(c.name); return d ? (c.timed || !d.bit ? d.addr : d.bit) : "" }
  let logic: Logic | null = null, bad: string | null = null
  try { logic = parseLogic(row.logic) } catch (e) { if (e instanceof LogicError) bad = e.message; else throw e }
  const picked = pick?.path ?? null
  const setPicked = (path: number[] | null) => setPick(path && { path, n: (pick?.n ?? 0) + 1 })
  const put = (n: Logic) => onChange({ ...row, logic: formatLogic(n), ok: false })
  const at = logic && picked ? find(logic, picked) : null
  const common = row.coils[0]?.[0] === "@"
  const name = common ? `공통선 ${row.coils[0].slice(1)}` : row.coils.join(" · ")

  return (
    <article id={`rung-${row.id}`} onClick={onHere} aria-current={here || undefined}
      className={"rounded-lg border p-3 scroll-mt-[calc(40vh+5.5rem)] " + (problems.length || bad ? "border-red-400 bg-red-50" : here ? "border-blue-500 bg-blue-50" : row.ok ? "border-green-600/50 bg-green-50/40" : "border-gray-200")}>
      <div className="flex flex-wrap items-center gap-2">
        {no !== null && <span className={"min-w-6 h-6 px-1 rounded text-sm font-bold leading-6 text-center " + (row.ok ? "bg-green-700 text-white" : "bg-amp text-ink")}>{no}</span>}
        <h3 className="font-bold text-gray-800">{name || "이름 없는 코일"}</h3>
        <span className="flex-1" />
        <button type="button" className={BTN} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "접기" : "글로 고치기"}</button>
        <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 px-1 py-1.5 cursor-pointer">
          <input type="checkbox" className="w-4 h-4" checked={row.ok} disabled={problems.length > 0 || !!bad} onChange={(e) => onChange({ ...row, ok: e.target.checked })} />그림과 같음
        </label>
      </div>
      <div className="mt-2 overflow-x-auto">
        {logic ? <Ladder logic={logic} coils={row.coils.map((c) => ({ name: c, addr: devices.get(c)?.addr ?? "" }))} addrOf={addrOf}
          picked={picked?.join(".")} onPick={(p) => setPicked(picked?.join(".") === p.join(".") ? null : p)} />
          : <p className="text-sm text-red-700">식을 읽을 수 없습니다: {bad}</p>}
      </div>
      {logic && at && picked && (
        <ContactEditor key={pick!.n} contact={at} timer={isTimer(at.name)}
          onChange={(c) => put(editLogic(logic, picked, () => c))}
          onRemove={() => { put(editLogic(logic, picked, () => null)); setPicked(null) }}
          onAdd={(how) => {
            const add: Contact = { k: "c", name: NEW, nc: false, timed: false }
            const next = editLogic(logic, picked, (x) => group(how === "side" ? "p" : "s", how === "before" ? [add, x] : [x, add]))
            put(next); setPicked(pathOf(next, NEW))
          }} />
      )}
      {open && <TextEditor row={row} onChange={onChange} onRemove={onRemove} />}
      {[...problems, ...notes.map((n) => `AI 가 확신하지 못한 곳: ${n}`)].map((t) => <p key={t} className="mt-2 text-sm text-red-700">{t}</p>)}
      {other !== undefined && (
        <div className="mt-2 text-sm text-red-700 flex flex-wrap items-center gap-2">
          <span>{other === null ? "두 번째로 읽었을 때는 이 코일이 없었습니다." : <>두 번째로 읽은 것과 다릅니다: <b className="font-mono">{other || "접점 없음"}</b></>}</span>
          {other !== null && <button type="button" className={BTN} onClick={() => onChange({ ...row, logic: other, ok: false })}>이것으로 바꾸기</button>}
        </div>
      )}
    </article>
  )
}

const NEW = "새접점"
const pathOf = (n: Logic, name: string): number[] | null => {
  if (n.k === "c") return n.name === name ? [] : null
  for (let i = 0; i < n.kids.length; i++) { const p = pathOf(n.kids[i], name); if (p) return [i, ...p] }
  return null
}
const find = (n: Logic, path: number[]): Contact | null => (path.length === 0 ? (n.k === "c" ? n : null) : n.k === "c" || !n.kids[path[0]] ? null : find(n.kids[path[0]], path.slice(1)))

function ContactEditor({ contact, timer, onChange, onRemove, onAdd }: { contact: Contact; timer: boolean; onChange: (c: Contact) => void; onRemove: () => void; onAdd: (how: "before" | "after" | "side") => void }) {
  const [text, setText] = useState(contact.name)
  const wrong = !isName(cleanName(text))
  return (
    <div className="mt-2 rounded-lg bg-gray-100 p-3 flex flex-wrap items-center gap-2" aria-label={`${contactName(contact)} 접점 고치기`} role="group">
      <input autoFocus onFocus={(e) => e.target.select()} value={text} aria-label="접점 이름" aria-invalid={wrong} className={INPUT + " w-28 uppercase" + (wrong ? " border-red-500" : "")}
        onChange={(e) => { setText(e.target.value); const name = cleanName(e.target.value); if (isName(name)) onChange({ ...contact, name }) }} />
      <Choice label="접점 종류" value={contact.nc ? "b" : "a"} options={[["a", "a접점"], ["b", "b접점"]]} onChange={(v) => onChange({ ...contact, nc: v === "b" })} />
      {(timer || contact.timed) && <Choice label="타이머 접점" value={contact.timed ? "t" : "i"} options={[["t", "한시"], ["i", "순시"]]} onChange={(v) => onChange({ ...contact, timed: v === "t" })} />}
      <span className="flex-1" />
      <button type="button" className={BTN} onClick={() => onAdd("before")}>앞에 넣기</button>
      <button type="button" className={BTN} onClick={() => onAdd("after")}>뒤에 넣기</button>
      <button type="button" className={BTN} onClick={() => onAdd("side")}>나란히 넣기</button>
      <button type="button" className={BTN} onClick={onRemove}>지우기</button>
    </div>
  )
}

function TextEditor({ row, onChange, onRemove }: { row: Row; onChange: (r: Row) => void; onRemove: () => void }) {
  const [coils, setCoils] = useState(row.coils.join(", "))
  const [logic, setLogic] = useState(row.logic)
  let bad: string | null = null
  try { contactsOf(parseLogic(logic)) } catch (e) { bad = (e as Error).message }
  const save = () => { if (!bad) onChange({ ...row, coils: coils.split(/[,·\s]+/).map(cleanName).filter(Boolean), logic: formatLogic(parseLogic(logic)), ok: false }) }
  return (
    <form className="mt-2 rounded-lg bg-gray-100 p-3 space-y-2" onSubmit={(e) => { e.preventDefault(); save() }}>
      <label className="flex flex-wrap items-center gap-2 text-sm"><span className="w-10 font-semibold">코일</span><input value={coils} onChange={(e) => setCoils(e.target.value)} className={INPUT + " flex-1 min-w-40"} /></label>
      <label className="flex flex-wrap items-center gap-2 text-sm"><span className="w-10 font-semibold">접점</span><input value={logic} onChange={(e) => setLogic(e.target.value)} aria-invalid={!!bad} className={INPUT + " flex-1 min-w-40 font-mono" + (bad ? " border-red-500" : "")} /></label>
      {bad && <p className="text-sm text-red-700">{bad}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <button className={BTN} disabled={!!bad}>바꾸기</button>
        <button type="button" className={BTN} onClick={onRemove}>이 줄 지우기</button>
        <span className="text-xs text-gray-500">* 직렬, + 병렬, / b접점, T1.t 한시접점, 괄호 가능. 예: @1*(PB1+K1)*/K3</span>
      </div>
    </form>
  )
}
