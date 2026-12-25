"use client"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import { sameMoves, type Step } from "@/lib/plc/check"
import { buildProgram, DEFAULT_SECONDS, type Reading } from "@/lib/plc/program"
import type { ReadInfo } from "@/lib/plc/read-picture"
import { readAnswer } from "@/lib/plc/reading"
import { dropWork, fitPicture, getWork, listWorks, pngOf, saveWork, type Pic, type Work, type WorkName } from "./picture"
import PictureView from "./PictureView"
import { BTN, BTN_MAIN, Card, INPUT } from "./ui"
import Workbench from "./Workbench"

// 관리자 "이미지 → PLC" (2026-12-25): 회로 그림 → AI 가 읽은 표 → 그림과 견주기 → PLC 프로그램 → 동작 시험.
// 서버(/api/admin/plc-image)는 그림을 읽기만 하고 아무것도 저장하지 않는다. 작업은 이 브라우저에만 남는다.

type Info = { ready: boolean; circuits: Record<string, Known[]>; steps: Record<string, Step[]>; chatGuide: string }
type Known = [coils: string, logic: string, x?: number, y?: number]   // x·y = 그림 폭·높이의 몇 배 자리
type Tick = { s: number; rungs: number }
const API = "/api/admin/plc-image"
const say = (e: unknown) => (e instanceof Error ? e.message : String(e))

async function readByAi(pic: Pic, hint: string, signal: AbortSignal, onTick: (t: Tick) => void): Promise<{ reading: Reading; info: ReadInfo }> {
  const form = new FormData()
  form.append("image", pic.blob, "picture")
  form.append("width", String(pic.width)); form.append("height", String(pic.height)); form.append("hint", hint)
  const res = await fetch(API, { method: "POST", body: form, signal })
  if (!res.ok || !res.body) throw new Error((await res.json().catch(() => null))?.error ?? `서버 오류 (${res.status})`)
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
  let rest = ""
  for (;;) {
    const { value, done } = await reader.read()
    if (done) throw new Error("연결이 끊겼습니다. 다시 눌러 주세요")
    const lines = (rest + value).split("\n")
    rest = lines.pop()!
    for (const line of lines) {
      const m = JSON.parse(line)
      if (m.t === "tick") onTick(m)
      else if (m.t === "error") throw new Error(m.text)
      else return m
    }
  }
}

function makeWork(r: Reading, pic: Pic | null, info: ReadInfo | null, ok = false): Work {
  const same = sameMoves(buildProgram(r, {}, "short"), buildProgram(r, {}, "relay"))
  return {
    id: crypto.randomUUID(), at: Date.now(), pic, kind: r.kind, title: r.title,
    rows: r.rungs.map((x, i) => ({ ...x, id: i + 1, ok })), timers: r.timers, counters: r.counters, own: {}, unsure: r.unsure, info, second: null, mode: same ? "short" : "relay",
  }
}

export default function PlcImagePage() {
  const router = useRouter()
  const [info, setInfo] = useState<Info | null>(null)
  const [bad, setBad] = useState<string | null>(null)
  const [pic, setPic] = useState<Pic | null>(null)      // 올렸지만 아직 읽지 않은 그림
  const [hint, setHint] = useState("")
  const [work, setWork] = useState<Work | null>(null)
  const [works, setWorks] = useState<WorkName[]>([])
  const [run, setRun] = useState<{ stop: AbortController; at: Tick } | null>(null)

  useEffect(() => {
    fetch(API, { cache: "no-store" }).then(async (res) => {
      if (res.status === 401 || res.status === 403) { router.replace("/"); return }
      const body = await res.json().catch(() => null)
      if (body?.ok) setInfo(body.data); else setBad(body?.error ?? `서버 오류 (${res.status})`)
    }).catch(() => setBad("서버에 연결하지 못했습니다. 새로 고쳐 주세요"))
    listWorks().then(setWorks).catch(() => {})
  }, [router])

  useEffect(() => {
    if (!work) return
    const t = setTimeout(() => { saveWork(work).then(listWorks).then(setWorks).catch(() => setBad("이 브라우저에 작업을 저장하지 못했습니다. 프로그램은 복사해 두세요")) }, 500)
    return () => clearTimeout(t)
  }, [work])

  const take = useCallback(async (file: Blob | null | undefined) => {
    if (!file) return
    setBad(null)
    try { setPic(await fitPicture(file)); setWork(null); window.scrollTo({ top: 0 }) } catch (e) { setBad(say(e)) }
  }, [])
  const busy = !!run
  useEffect(() => {
    const paste = (e: ClipboardEvent) => {
      const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith("image/"))
      if (file && !busy) { e.preventDefault(); take(file) }
    }
    window.addEventListener("paste", paste)
    return () => window.removeEventListener("paste", paste)
  }, [take, busy])

  const read = async (p: Pic, done: (reading: Reading, info: ReadInfo) => void) => {
    const stop = new AbortController()
    setBad(null); setRun({ stop, at: { s: 0, rungs: 0 } })
    try { const r = await readByAi(p, hint.trim(), stop.signal, (at) => setRun({ stop, at })); done(r.reading, r.info) }
    catch (e) { if (!stop.signal.aborted) setBad(say(e)) }
    setRun(null)
  }
  const start = (r: Reading, p: Pic | null, i: ReadInfo | null, ok = false) => {
    if (r.rungs.length === 0) { setBad(`회로를 찾지 못했습니다${r.title ? `: ${r.title}` : ""}`); return }
    setBad(null); setWork(makeWork(r, p, i, ok)); setPic(null); setHint(""); window.scrollTo({ top: 0 })
  }
  const openExam = async (no: string) => {
    let p: Pic | null = null
    try {
      const nn = no.padStart(2, "0"), res = await fetch(`/simulator/build124/problems/${nn}/${nn}_sequence.png`)
      if (res.ok && res.headers.get("content-type")?.startsWith("image/")) p = await fitPicture(await res.blob())
    } catch { /* 그림 없이도 회로는 열린다 */ }
    const rungs = info!.circuits[no].map(([coils, logic, x, y]) => ({ coils: coils.split(" "), logic, x: p && x ? Math.round(x * p.width) : null, y: p && y ? Math.round(y * p.height) : null }))
    const timers = rungs.flatMap((r) => r.coils).filter((c) => /^T\d*$/.test(c)).map((name) => ({ name, seconds: DEFAULT_SECONDS }))
    start({ kind: "sequence", title: `공개문제 ${no}번`, rungs, timers, counters: [], unsure: [] }, p, null, true)
  }
  const openSaved = async (id: string) => { const w = await getWork(id).catch(() => undefined); if (w) { setPic(null); setWork(w); setBad(null) } }

  if (!info) return <main className="min-h-screen bg-gray-50 p-6 text-center text-gray-600">{bad ?? "여는 중"}</main>

  const progress = run && (
    <div role="status" className="flex flex-wrap items-center gap-3 rounded-lg bg-blue-50 border border-blue-300 px-4 py-3 text-sm">
      <b>AI 가 읽는 중 {run.at.s}초</b><span className="text-gray-600">{run.at.rungs ? `${run.at.rungs}줄 적음` : "그림을 살펴보는 중"}</span>
      <span className="flex-1" /><button type="button" className={BTN} onClick={() => run.stop.abort()}>멈추기</button>
    </div>
  )
  return (
    <main className="min-h-screen bg-gray-50 pb-16">
      <div className="max-w-5xl mx-auto px-4 pt-4 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/admin" className="text-sm font-semibold text-blue-600 hover:underline">← 관리자</Link>
          <h1 className="text-xl font-bold text-gray-800">이미지 → PLC</h1>
          <span className="flex-1" />
          {work && <button type="button" className={BTN} disabled={busy} onClick={() => { setWork(null); setBad(null) }}>새 그림</button>}
        </div>
        {bad && <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-300 rounded-lg px-4 py-3">{bad}</p>}

        {work ? (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <input value={work.title} aria-label="작업 이름" placeholder="작업 이름" onChange={(e) => setWork({ ...work, title: e.target.value })} className={INPUT + " flex-1 min-w-52 text-base font-semibold"} />
              {work.info && <span className="text-sm text-gray-600">AI 읽기 {work.info.seconds}초, {work.info.dollars.toFixed(2)}달러</span>}
            </div>
            {progress}
            <Workbench key={work.id} work={work} steps={info.steps} onChange={setWork}
              again={work.pic && info.ready && <button type="button" className={BTN} disabled={busy} onClick={() => read(work.pic!, (second) => setWork((w) => (w && w.id === work.id ? { ...w, second } : w)))}>AI 로 한 번 더 읽어 견주기</button>} />
          </>
        ) : (
          <>
            <Card title="회로 그림" side={pic && <button type="button" className={BTN} disabled={busy} onClick={() => setPic(null)}>다른 그림</button>}>
              {!pic ? <Drop onFile={take} /> : (
                <div className="space-y-3">
                  <PictureView pic={pic} rows={[]} now={null} onPick={() => {}} />
                  <label className="block text-sm"><span className="font-semibold text-gray-700">덧붙일 말 (없어도 됨)</span>
                    <input value={hint} maxLength={500} onChange={(e) => setHint(e.target.value)} placeholder="예: T1 은 5초, 주회로는 빼고 읽기" className={INPUT + " mt-1 w-full"} /></label>
                  {progress ?? (
                    <div className="flex flex-wrap items-center gap-3">
                      <button type="button" className={BTN_MAIN} disabled={!info.ready} onClick={() => read(pic, (r, i) => start(r, pic, i))}>AI로 읽기</button>
                      <span className="text-sm text-gray-600">{info.ready ? "한 장에 1~4분, 0.1~0.4달러쯤 듭니다(짐작한 값)." : "이 서버에는 AI 열쇠(ANTHROPIC_API_KEY)가 없어 바로 읽을 수 없습니다. 아래 방법을 쓰세요."}</span>
                    </div>
                  )}
                  <ByChat pic={pic} guide={info.chatGuide} hint={hint} onReading={(r) => start(r, pic, null)} />
                </div>
              )}
              <p className="mt-3 text-xs text-gray-500">그림은 Anthropic 의 AI 서버로 보내 읽습니다(그쪽에 30일까지 보관). 이 사이트에는 저장하지 않고, 작업 내용은 이 브라우저에만 남습니다.</p>
            </Card>
            {!pic && (
              <Card title="공개문제로 해 보기">
                <p className="text-sm text-gray-600 mb-3">1~10번은 미리 읽어 확인한 회로가 있어 AI 없이 바로 열립니다.</p>
                <div className="flex flex-wrap gap-2">{Object.keys(info.circuits).map((no) => <button key={no} type="button" className={BTN} onClick={() => openExam(no)}>{no}번</button>)}</div>
              </Card>
            )}
            {!pic && works.length > 0 && (
              <Card title="지난 작업">
                <ul className="divide-y divide-gray-200">{works.map((w) => <Saved key={w.id} w={w} onOpen={() => openSaved(w.id)} onDrop={() => dropWork(w.id).then(listWorks).then(setWorks).catch(() => {})} />)}</ul>
              </Card>
            )}
          </>
        )}
      </div>
    </main>
  )
}

function Drop({ onFile }: { onFile: (f: Blob | undefined) => void }) {
  const [over, setOver] = useState(false)
  return (
    <label onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); onFile(e.dataTransfer.files[0]) }}
      className={"block rounded-xl border-2 border-dashed px-4 py-12 text-center cursor-pointer focus-within:border-blue-500 " + (over ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:bg-gray-50")}>
      <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = "" }} />
      <span className="block text-lg font-bold text-gray-800">Ctrl+V 로 붙여 넣거나, 눌러서 그림을 고르세요</span>
      <span className="block mt-1 text-sm text-gray-600">시퀀스 회로도, PLC 래더, 동작 설명(타임차트·글)</span>
    </label>
  )
}

/** AI 잔액 없이: 안내 글과 그림을 Claude 채팅에 붙이고, 받은 답을 여기에 붙인다. */
function ByChat({ pic, guide, hint, onReading }: { pic: Pic; guide: string; hint: string; onReading: (r: Reading) => void }) {
  const [answer, setAnswer] = useState("")
  const [said, setSaid] = useState("")
  const [bad, setBad] = useState("")
  const copy = async (what: string, item: () => Promise<void>) => { try { await item(); setSaid(`${what} 복사했습니다`) } catch { setSaid(`${what} 복사하지 못했습니다`) } }
  const text = guide.replace("{W}", String(pic.width)).replace("{H}", String(pic.height)) + (hint.trim() ? `\n\n덧붙인 말: ${hint.trim()}` : "")
  return (
    <details className="rounded-lg border border-gray-200 px-4 py-3">
      <summary className="cursor-pointer font-semibold text-gray-700">Claude 채팅으로 읽기 (사이트 AI 잔액을 쓰지 않음)</summary>
      <ol className="mt-3 space-y-3 text-sm text-gray-700 list-decimal pl-5">
        <li><div className="flex flex-wrap items-center gap-2">claude.ai 새 채팅에 그림과 안내 글을 차례로 붙여 보냅니다.
          <button type="button" className={BTN} onClick={() => copy("그림을", async () => navigator.clipboard.write([new ClipboardItem({ "image/png": pngOf(pic) })]))}>그림 복사</button>
          <button type="button" className={BTN} onClick={() => copy("안내 글을", () => navigator.clipboard.writeText(text))}>안내 글 복사</button>
          <span role="status" className="text-green-700">{said}</span></div></li>
        <li>받은 답을 복사해 여기에 붙여 넣습니다.
          <textarea value={answer} rows={4} aria-label="Claude 의 답" onChange={(e) => { setAnswer(e.target.value); setBad("") }} className={INPUT + " mt-1 w-full font-mono"} />
          <button type="button" className={BTN + " mt-1"} disabled={!answer.trim()} onClick={() => { try { onReading(readAnswer(answer, pic)) } catch (e) { setBad(say(e)) } }}>표로 바꾸기</button>
          {bad && <span role="alert" className="ml-2 text-red-700">{bad}</span>}</li>
      </ol>
    </details>
  )
}

function Saved({ w, onOpen, onDrop }: { w: WorkName; onOpen: () => void; onDrop: () => void }) {
  const [sure, setSure] = useState(false)
  return (
    <li className="py-2 flex flex-wrap items-center gap-2">
      <button type="button" onClick={onOpen} className="flex-1 min-w-48 text-left font-semibold text-blue-600 hover:underline">{w.title || "이름 없는 회로"}</button>
      <span className="text-sm text-gray-500">{new Date(w.at).toLocaleString("ko-KR", { month: "long", day: "numeric", hour: "numeric", minute: "2-digit" })}{w.left ? `, 확인할 줄 ${w.left}` : ""}</span>
      <button type="button" className={BTN} onClick={() => (sure ? onDrop() : setSure(true))} onBlur={() => setSure(false)}>{sure ? "정말 지우기" : "지우기"}</button>
    </li>
  )
}
