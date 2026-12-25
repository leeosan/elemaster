"use client"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import { sameMoves, type Step } from "@/lib/plc/check"
import { buildProgram, DEFAULT_SECONDS, type Reading } from "@/lib/plc/program"
import { readAnswer } from "@/lib/plc/reading"
import { dropWork, fitPicture, getWork, listWorks, pngOf, saveWork, type Pic, type Work, type WorkName } from "./picture"
import PictureView from "./PictureView"
import { BTN, BTN_MAIN, Card, INPUT } from "./ui"
import Workbench from "./Workbench"

// 관리자 "이미지 → PLC" (2026-12-25): 회로 그림 → Claude 채팅이 읽은 표 → 그림과 견주기 → PLC 프로그램 → 동작 시험.
// 이 사이트는 비용이 드는 AI(API)를 부르지 않는다(사용자 결정). 그림은 서버로 보내지 않고, 작업은 이 브라우저에만 남는다.

type Info = { circuits: Record<string, Known[]>; steps: Record<string, Step[]>; guide: string }
type Known = [coils: string, logic: string, x?: number, y?: number]   // x·y = 그림 폭·높이의 몇 배 자리
const API = "/api/admin/plc-image"
const say = (e: unknown) => (e instanceof Error ? e.message : String(e))

function makeWork(r: Reading, pic: Pic | null, ok: boolean): Work {
  const same = sameMoves(buildProgram(r, {}, "short"), buildProgram(r, {}, "relay"))
  return {
    id: crypto.randomUUID(), at: Date.now(), pic, kind: r.kind, title: r.title,
    rows: r.rungs.map((x, i) => ({ ...x, id: i + 1, ok })), timers: r.timers, counters: r.counters, own: {}, unsure: r.unsure, second: null, mode: same ? "short" : "relay",
  }
}

export default function PlcImagePage() {
  const router = useRouter()
  const [info, setInfo] = useState<Info | null>(null)
  const [bad, setBad] = useState<string | null>(null)
  const [pic, setPic] = useState<Pic | null>(null)      // 올렸지만 아직 읽지 않은 그림
  const [work, setWork] = useState<Work | null>(null)
  const [works, setWorks] = useState<WorkName[]>([])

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
  useEffect(() => {
    const paste = (e: ClipboardEvent) => {
      const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith("image/"))
      if (file) { e.preventDefault(); take(file) }
    }
    window.addEventListener("paste", paste)
    return () => window.removeEventListener("paste", paste)
  }, [take])

  const start = (r: Reading, p: Pic | null, ok = false) => {
    setBad(null); setWork(makeWork(r, p, ok)); setPic(null); window.scrollTo({ top: 0 })
  }
  const openExam = async (no: string) => {
    let p: Pic | null = null
    try {
      const nn = no.padStart(2, "0"), res = await fetch(`/simulator/build124/problems/${nn}/${nn}_sequence.png`)
      if (res.ok && res.headers.get("content-type")?.startsWith("image/")) p = await fitPicture(await res.blob())
    } catch { /* 그림 없이도 회로는 열린다 */ }
    const rungs = info!.circuits[no].map(([coils, logic, x, y]) => ({ coils: coils.split(" "), logic, x: p && x ? Math.round(x * p.width) : null, y: p && y ? Math.round(y * p.height) : null }))
    const timers = rungs.flatMap((r) => r.coils).filter((c) => /^T\d*$/.test(c)).map((name) => ({ name, seconds: DEFAULT_SECONDS }))
    start({ kind: "sequence", title: `공개문제 ${no}번`, rungs, timers, counters: [], unsure: [] }, p, true)
  }
  const openSaved = async (id: string) => { const w = await getWork(id).catch(() => undefined); if (w) { setPic(null); setWork(w); setBad(null) } }

  if (!info) return <main className="min-h-screen bg-gray-50 p-6 text-center text-gray-600">{bad ?? "여는 중"}</main>

  return (
    <main className="min-h-screen bg-gray-50 pb-16">
      <div className="max-w-5xl mx-auto px-4 pt-4 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/admin" className="text-sm font-semibold text-blue-600 hover:underline">← 관리자</Link>
          <h1 className="text-xl font-bold text-gray-800">이미지 → PLC</h1>
          <span className="flex-1" />
          {work && <button type="button" className={BTN} onClick={() => { setWork(null); setBad(null) }}>새 그림</button>}
        </div>
        {bad && <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-300 rounded-lg px-4 py-3">{bad}</p>}

        {work ? (
          <>
            <input value={work.title} aria-label="작업 이름" placeholder="작업 이름" onChange={(e) => setWork({ ...work, title: e.target.value })} className={INPUT + " w-full text-base font-semibold"} />
            <Workbench key={work.id} work={work} steps={info.steps} onChange={setWork}
              again={work.pic && (
                <details className="rounded-lg border border-gray-200 px-4 py-3">
                  <summary className="cursor-pointer font-semibold text-gray-700">한 번 더 읽어 견주기</summary>
                  <p className="my-3 text-sm text-gray-600">새 채팅에서 다시 읽은 답을 붙이면, 두 답이 다른 코일을 알려 줍니다.</p>
                  <ByChat pic={work.pic} guide={info.guide} onReading={(second) => {
                    setWork({ ...work, second })
                    setTimeout(() => document.getElementById("two-readings")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50)
                  }} />
                </details>
              )} />
          </>
        ) : (
          <>
            <Card title="회로 그림" side={pic && <button type="button" className={BTN} onClick={() => setPic(null)}>다른 그림</button>}>
              {!pic ? <Drop onFile={take} /> : (
                <div className="space-y-3">
                  <PictureView pic={pic} rows={[]} now={null} onPick={() => {}} />
                  <h3 className="font-bold text-gray-800">Claude 채팅으로 읽기</h3>
                  <p className="text-sm text-gray-600">쓰고 계신 Claude에서 읽습니다. 사이트에는 AI 비용이 들지 않습니다.</p>
                  <ByChat pic={pic} guide={info.guide} onReading={(r) => start(r, pic)} />
                </div>
              )}
              <p className="mt-3 text-xs text-gray-500">그림과 작업 내용은 이 사이트로 보내지 않고 이 브라우저에만 남습니다.</p>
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
      <span className="block text-lg font-bold text-gray-800">Ctrl+V로 붙여 넣거나, 눌러서 그림을 고르세요</span>
      <span className="block mt-1 text-sm text-gray-600">시퀀스 회로도, PLC 래더, 동작 설명(타임차트·글)</span>
    </label>
  )
}

/** 그림과 안내 글을 Claude 채팅에 붙이고, 받은 답을 여기에 붙인다. */
function ByChat({ pic, guide, onReading }: { pic: Pic; guide: string; onReading: (r: Reading) => void }) {
  const [answer, setAnswer] = useState("")
  const [said, setSaid] = useState("")
  const [bad, setBad] = useState("")
  const copy = async (what: string, item: () => Promise<void>) => { try { await item(); setSaid(`${what} 복사했습니다`) } catch { setSaid(`${what} 복사하지 못했습니다`) } }
  const open = () => {
    try {
      const r = readAnswer(answer, pic)
      if (r.rungs.length === 0) throw new Error(`회로를 찾지 못했습니다${r.title ? `: ${r.title}` : ""}`)
      onReading(r); setAnswer("")
    } catch (e) { setBad(say(e)) }
  }
  const text = guide.replace("{W}", String(pic.width)).replace("{H}", String(pic.height))
  return (
    <ol className="space-y-3 text-sm text-gray-700 list-decimal pl-5">
      <li><div className="flex flex-wrap items-center gap-2">
        <span><a href="https://claude.ai/new" target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-600 hover:underline">Claude 새 채팅</a>에 그림과 안내 글을 차례로 붙여 보냅니다.</span>
        <button type="button" className={BTN} onClick={() => copy("그림을", async () => navigator.clipboard.write([new ClipboardItem({ "image/png": pngOf(pic) })]))}>그림 복사</button>
        <button type="button" className={BTN} onClick={() => copy("안내 글을", () => navigator.clipboard.writeText(text))}>안내 글 복사</button>
        <span role="status" className="text-green-700">{said}</span></div></li>
      <li>받은 답을 복사해 여기에 붙여 넣습니다.
        <textarea value={answer} rows={4} aria-label="Claude의 답" onChange={(e) => { setAnswer(e.target.value); setBad("") }} className={INPUT + " mt-1 w-full font-mono"} />
        <button type="button" className={BTN_MAIN + " mt-1"} disabled={!answer.trim()} onClick={open}>표로 바꾸기</button>
        {bad && <span role="alert" className="ml-2 text-red-700">{bad}</span>}</li>
    </ol>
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
