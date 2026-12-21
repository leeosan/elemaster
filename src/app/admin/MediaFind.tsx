"use client"
import React, { useEffect, useRef, useState } from "react"
import { adminOp, errText } from "./adminApi"
import { searchCommons } from "./commons"
import { BULK_MAX_LINES } from "@/lib/media-url"

// 자료 관리의 [새 자료 찾기]·[끊긴 영상 점검] 칸 (2026-12-21). 서버 작업 = src/app/api/admin/op/media-find.ts
//  - 유튜브(영상·쇼츠)·그림은 주제·언어 하나씩 차례로 부른다: 한 번 = 유튜브 검색 1번(기본 하루 100번). 멈춘 곳에서 이어서 할 수 있다.
//  - 그림은 이 브라우저가 위키미디어 공용에서 찾아(commons.ts) 서버로 보낸다. 인스타그램은 검색을 열어 주고 링크를 받는다(InstaPanel).

export type FindTopic = { id: number; subject: string; chapter: string; topic: string; en: string | null; image: string | null; ko: string }
type Kind = "video" | "short" | "image" | "insta"
type Lang = "ko" | "en"
type Job = { topic: FindTopic; lang: Lang }
type Run = { jobs: Job[]; at: number; kind: Kind; months: number }   // at = 다음에 할 것
type Found = { topicId: number; query: string; found: number; already: number; blocked: number; short: number; offTopic: number; inserted: { id: number; title: string; topicId: number }[] }
type LinkView = { id: number; title: string; url: string; label: string; reason: string | null }
type CheckResult = { by: "api" | "oembed"; videos: number; hidden: LinkView[]; already: LinkView[]; recovered: LinkView[]; unknown: number }

const INPUT = "border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
const BTN = "px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40"
const BTN_MAIN = "px-4 py-1.5 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40"
const DAILY_SEARCHES = 100
const IMAGE_GAP_MS = 1200   // 위키미디어를 너무 빨리 부르지 않게
const KINDS: [Kind, string][] = [["video", "유튜브 영상"], ["short", "유튜브 쇼츠 (릴스처럼 짧은 세로 영상)"], ["image", "그림 (위키미디어 공용)"], ["insta", "인스타그램 (직접 고르기)"]]
const LANG: Record<Lang, string> = { ko: "한국어", en: "영어" }

export function FindPanel({ topics, usedTopicIds, onChanged, onShow, onClose }: {
  topics: FindTopic[]
  usedTopicIds: Set<number>            // 자료가 하나라도 있는 주제(비공개 포함)
  onChanged: () => Promise<void>       // 목록 다시 읽기
  onShow: (ids: number[]) => void      // 이번에 찾은 것만 보기
  onClose: () => void
}) {
  const [kind, setKind] = useState<Kind>("video")
  const [lang, setLang] = useState<Lang | "both">("ko")
  const [scope, setScope] = useState("__empty")
  const [months, setMonths] = useState(12)
  const [run, setRun] = useState<Run | null>(null)
  const [results, setResults] = useState<Found[]>([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const stop = useRef(false)
  useEffect(() => () => { stop.current = true }, [])   // 칸을 닫으면 다음 주제부터 멈춤

  const subjects = [...new Set(topics.map((t) => t.subject))]
  const picked = scope === "__empty" ? topics.filter((t) => !usedTopicIds.has(t.id)) : topics.filter((t) => t.subject === scope)
  const langs: Lang[] = lang === "both" ? ["ko", "en"] : [lang]
  const jobs = picked.flatMap((topic) => langs.filter((l) => l === "ko" || topic.en).map((l) => ({ topic, lang: l })))
  const noEnglish = lang === "ko" ? 0 : picked.filter((t) => !t.en).length
  const newIds = results.flatMap((r) => r.inserted.map((x) => x.id))
  const sum = (k: "found" | "already" | "blocked" | "short" | "offTopic") => results.reduce((n, r) => n + r[k], 0)
  const left = run ? run.jobs.length - run.at : 0
  const name = (id: number) => { const t = topics.find((x) => x.id === id); return t ? `${t.subject} › ${t.topic}` : `주제 #${id}` }
  const moved = results.reduce((n, r) => n + r.inserted.filter((x) => x.topicId !== r.topicId).length, 0)

  const findOne = async (j: Job, r: Run): Promise<Found> => {
    if (r.kind !== "image") return adminOp<Found>("media.findNew", { topicId: j.topic.id, months: r.months, kind: r.kind, lang: j.lang }, 45000)
    const query = (j.lang === "en" ? j.topic.image : null) ?? j.topic.ko
    const items = await searchCommons(query, () => stop.current)
    return items.length ? adminOp<Found>("media.addImages", { topicId: j.topic.id, query, items }, 30000)
      : { topicId: j.topic.id, query, found: 0, already: 0, blocked: 0, short: 0, offTopic: 0, inserted: [] }
  }
  const go = async (r: Run) => {
    stop.current = false
    setBusy(true); setErr(null); setRun(r)
    let added = 0
    for (let i = r.at; i < r.jobs.length && !stop.current; i++) {
      try {
        const f = await findOne(r.jobs[i], r)
        added += f.inserted.length
        setResults((p) => [...p, f]); setRun({ ...r, at: i + 1 })
        if (r.kind === "image" && i + 1 < r.jobs.length) await new Promise((ok) => setTimeout(ok, IMAGE_GAP_MS))
      } catch (e) {
        setErr(`"${r.jobs[i].topic.topic}" 에서 멈춤: ${errText(e)}`)
        break
      }
    }
    if (added > 0) await onChanged()
    setBusy(false)
  }
  const now = run?.jobs[run.at]

  return (
    <div className="bg-white rounded-xl shadow p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-gray-800">새 자료 찾기 <span className="text-xs font-normal text-gray-500">(모두 비공개로 넣고, 제목·설명을 보고 맞는 주제에 자동으로 배치)</span></h2>
        <button onClick={onClose} disabled={busy} className="text-sm text-gray-400 hover:text-gray-600 disabled:opacity-40">닫기 ✕</button>
      </div>
      <div className="flex gap-2 flex-wrap items-center">
        <select value={kind} onChange={(e) => setKind(e.target.value as Kind)} disabled={busy} className={INPUT} aria-label="자료 종류">
          {KINDS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </select>
        {kind !== "insta" && (
          <select value={lang} onChange={(e) => setLang(e.target.value as Lang | "both")} disabled={busy} className={INPUT} aria-label="언어">
            <option value="ko">한국어</option>
            <option value="en">영어</option>
            <option value="both">한국어 + 영어</option>
          </select>
        )}
        <select value={scope} onChange={(e) => setScope(e.target.value)} disabled={busy} className={INPUT} aria-label="찾을 주제">
          <option value="__empty">아직 자료가 없는 주제</option>
          {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        {(kind === "video" || kind === "short") && (
          <select value={months} onChange={(e) => setMonths(Number(e.target.value))} disabled={busy} className={INPUT} aria-label="올린 때">
            {[6, 12, 24, 36].map((m) => <option key={m} value={m}>최근 {m < 12 ? `${m}개월` : `${m / 12}년`}</option>)}
          </select>
        )}
        {kind !== "insta" && (busy
          ? <button onClick={() => { stop.current = true }} className={BTN}>멈추기</button>
          : <button onClick={() => { setResults([]); go({ jobs, at: 0, kind, months }) }} disabled={jobs.length === 0} className={BTN_MAIN}>찾기 ({jobs.length}번)</button>)}
        {!busy && run && left > 0 && kind !== "insta" && <button onClick={() => go(run)} className={BTN}>이어서 ({left}번 남음)</button>}
      </div>

      {kind === "insta" ? <InstaPanel key={scope} topics={picked} onChanged={onChanged} onShow={onShow} /> : (
        <p className="text-xs text-gray-500">
          {kind === "image"
            ? "저작권이 자유로운(CC BY·CC BY-SA·CC0·퍼블릭 도메인) 그림만 넣고, 만든 이와 라이선스를 출처에 적습니다. 영어로 찾을 때 훨씬 많이 나옵니다. 주제마다 많아야 3개. "
            : `한 번에 유튜브 검색 1번을 씁니다(하루 ${DAILY_SEARCHES}번, 한국 시간 오후 4~5시에 다시 채워짐). 한 번에 많아야 3개. `}
          {noEnglish > 0 && `국내 규정(KEC)이라 숫자가 다른 주제 ${noEnglish}개는 영어로 찾지 않습니다. `}
          이미 목록에 있는 자료는 다시 넣지 않으니, 안 쓸 자료는 지우지 말고 비공개로 두세요. 지우면 다음에 또 찾습니다.
        </p>
      )}
      {run && kind !== "insta" && (
        <div className="space-y-1">
          <div className="h-2 rounded bg-gray-100 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={run.jobs.length} aria-valuenow={run.at}>
            <div className="h-full bg-blue-600" style={{ width: `${(run.at / Math.max(1, run.jobs.length)) * 100}%` }} />
          </div>
          <p className="text-xs text-gray-500">{run.at} / {run.jobs.length}번{busy && now ? ` · 지금 "${now.topic.topic}" (${LANG[now.lang]})` : ""}</p>
        </div>
      )}
      {err && <p role="alert" className="text-sm text-red-700 break-words">{err}</p>}
      {results.length > 0 && kind !== "insta" && (
        <div className="text-sm bg-green-50 border border-green-200 rounded-lg p-3 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-green-800">새로 {newIds.length}개{moved > 0 ? ` (더 맞는 주제로 옮겨 넣음 ${moved}개)` : ""}</p>
            {!busy && newIds.length > 0 && <button onClick={() => onShow(newIds)} className={BTN}>이번에 찾은 것만 보기</button>}
          </div>
          <p className="text-xs text-gray-600">
            후보 {sum("found")}개 가운데 이미 있음 {sum("already")} · 쓸 수 없음 {sum("blocked")} · 길이·모양 안 맞음 {sum("short")} · 주제와 안 맞음 {sum("offTopic")}
          </p>
          <ul className="text-xs text-gray-700 max-h-48 overflow-y-auto space-y-0.5">
            {results.flatMap((r) => r.inserted.map((x) => (
              <li key={x.id}><span className="text-gray-500">{name(x.topicId)}</span> — {x.title}{x.topicId !== r.topicId && <span className="text-amber-700"> (옮김)</span>}</li>
            )))}
          </ul>
        </div>
      )}
    </div>
  )
}

const INSTA_LINK = /https?:\/\/(?:www\.|m\.)?instagram\.com\/\S+/i
const instaSearch = (q: string) => `https://www.instagram.com/explore/search/keyword/?q=${encodeURIComponent(q)}`

/** 인스타그램은 바깥에서 검색할 수 없어: 주제에 맞는 인스타 검색을 열어 주고, 복사해 온 링크를 그 주제에 넣는다. */
function InstaPanel({ topics, onChanged, onShow }: { topics: FindTopic[]; onChanged: () => Promise<void>; onShow: (ids: number[]) => void }) {
  const [id, setId] = useState(topics[0]?.id ?? 0)
  const [text, setText] = useState("")
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [ids, setIds] = useState<number[]>([])
  const at = topics.findIndex((t) => t.id === id), t = topics[at] ?? topics[0]   // 자료가 생겨 목록에서 빠지면 첫 주제로
  if (!t) return <p className="text-sm text-gray-500">고른 범위에 주제가 없습니다</p>
  const lines = text.split(/\r?\n/).filter((l) => INSTA_LINK.test(l))

  const save = async () => {
    setBusy(true); setMsg(null)
    try {
      // 링크 옆에 적은 글은 제목·설명이 된다. 없으면 주제 이름으로.
      const rest = lines.map((l) => l.replace(INSTA_LINK, " ").replace(/\s+/g, " ").trim())
      const r = await adminOp<{ inserted: number; ids: number[]; skipped: { line: number; reason: string }[] }>("media.bulkSave", {
        text: lines.map((l, i) => `${l.match(INSTA_LINK)?.[0]}\t${t.id}\t${rest[i]}`).join("\n"),
        titles: Object.fromEntries(rest.map((d, i) => [String(i + 1), d.slice(0, 60) || `${t.topic} · 인스타그램`])),
      }, 30000)
      setIds((p) => [...p, ...r.ids])
      setMsg({ ok: r.inserted > 0, text: `"${t.topic}" 에 ${r.inserted}개 넣음 (비공개)${r.skipped.map((s) => ` · ${s.line}번째 링크: ${s.reason}`).join("")}` })
      if (r.inserted > 0) { setText(""); await onChanged() }
    } catch (e) {
      setMsg({ ok: false, text: "넣지 못했습니다: " + errText(e) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-3 border border-gray-200 rounded-lg p-3 bg-gray-50">
      <p className="text-xs text-gray-600">
        인스타그램은 다른 사이트에서 검색하는 것을 막아 두어 자동으로 찾을 수 없습니다. 아래 단추로 인스타 검색을 열고, 마음에 드는 게시물의 <b>링크 복사</b> 를 눌러 여기에 붙이면 이 주제에 들어갑니다.
      </p>
      <div className="flex gap-2 flex-wrap items-center">
        <select value={t.id} onChange={(e) => { setId(Number(e.target.value)); setMsg(null) }} disabled={busy} className={INPUT + " max-w-full"} aria-label="인스타 자료를 넣을 주제">
          {topics.map((x) => <option key={x.id} value={x.id}>{x.subject} › {x.topic}</option>)}
        </select>
        <button onClick={() => { setId(topics[(Math.max(0, at) + 1) % topics.length].id); setMsg(null) }} disabled={busy || topics.length < 2} className={BTN}>다음 주제</button>
        <a href={instaSearch(`전기 ${t.ko}`)} target="_blank" rel="noopener noreferrer" className={BTN}>인스타에서 한국어로 찾기 ↗</a>
        {t.en && <a href={instaSearch(t.en.replace(/ (explained|how it works)$/, ""))} target="_blank" rel="noopener noreferrer" className={BTN}>인스타에서 영어로 찾기 ↗</a>}
      </div>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} spellCheck={false} aria-label="인스타그램 링크"
        placeholder={"https://www.instagram.com/reel/…  제목(선택)\nhttps://www.instagram.com/p/…"} className={INPUT + " w-full text-xs bg-white"} />
      <div className="flex gap-2 items-center flex-wrap">
        <button onClick={save} disabled={busy || lines.length === 0 || lines.length > BULK_MAX_LINES} className={BTN_MAIN}>{busy ? "넣는 중..." : `이 주제에 넣기 (${lines.length}개)`}</button>
        {ids.length > 0 && <button onClick={() => onShow(ids)} className={BTN}>이번에 넣은 것만 보기</button>}
      </div>
      {msg && <p role={msg.ok ? "status" : "alert"} className={"text-sm break-words " + (msg.ok ? "text-green-800" : "text-red-700")}>{msg.text}</p>}
    </div>
  )
}

export function CheckPanel({ onChanged, onClose }: { onChanged: () => Promise<void>; onClose: () => void }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [res, setRes] = useState<CheckResult | null>(null)

  const start = async () => {
    setBusy(true); setErr(null); setRes(null)
    try {
      const r = await adminOp<CheckResult>("media.checkLinks", {}, 60000)
      setRes(r)
      if (r.hidden.length || r.already.length || r.recovered.length) await onChanged()
    } catch (e) {
      setErr("점검 실패: " + errText(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-gray-800">끊긴 영상 점검</h2>
        <button onClick={onClose} disabled={busy} className="text-sm text-gray-400 hover:text-gray-600 disabled:opacity-40">닫기 ✕</button>
      </div>
      <p className="text-xs text-gray-500">목록의 유튜브 영상을 모두 확인해, 지워졌거나 퍼가기가 막힌 영상은 공개를 끄고 설명 앞에 [끊김] 을 붙입니다. 자료를 지우지는 않습니다.</p>
      <button onClick={start} disabled={busy} className={BTN_MAIN}>{busy ? "점검 중..." : res ? "다시 점검" : "점검 시작"}</button>
      {err && <p role="alert" className="text-sm text-red-700 break-words">{err}</p>}
      {res && (
        <div className="text-sm border border-gray-200 bg-gray-50 rounded-lg p-3 space-y-2">
          <p className="font-semibold text-gray-800">
            영상 {res.videos}개 확인 · 새로 숨김 {res.hidden.length}개{res.unknown ? ` · 확인 못 함 ${res.unknown}개(그대로 둠)` : ""}
          </p>
          {res.by === "oembed" && <p className="text-xs text-gray-500">YOUTUBE_API_KEY 가 없어 유튜브 공개 정보로 확인했습니다(한국 차단·나이 제한은 알 수 없음).</p>}
          <LinkList title="숨긴 자료" rows={res.hidden} />
          <LinkList title="끊겼지만 이미 비공개" rows={res.already} />
          <LinkList title="다시 살아남(공개는 직접 켜세요)" rows={res.recovered} />
        </div>
      )}
    </div>
  )
}

function LinkList({ title, rows }: { title: string; rows: LinkView[] }) {
  if (rows.length === 0) return null
  return (
    <div>
      <p className="text-xs font-semibold text-gray-600">{title} {rows.length}개</p>
      <ul className="text-xs text-gray-700 max-h-40 overflow-y-auto space-y-0.5">
        {rows.map((r) => (
          <li key={r.id}>
            id {r.id} <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{r.title}</a>
            <span className="text-gray-500"> · {r.label}{r.reason ? ` · ${r.reason}` : ""}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
