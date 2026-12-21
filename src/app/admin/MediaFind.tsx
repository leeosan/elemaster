"use client"
import React, { useEffect, useRef, useState } from "react"
import { adminOp, errText } from "./adminApi"

// 자료 관리의 [새 영상 찾기]·[끊긴 영상 점검] 칸 (2026-12-21). 서버 작업 = src/app/api/admin/op/media-find.ts
//  - 새 영상 찾기는 주제 하나씩 차례로 부른다: 주제 하나 = 유튜브 검색 1번(기본 하루 100번). 멈춘 곳에서 이어서 할 수 있다.

type Topic = { id: number; subject: string; chapter: string; topic: string }
type Found = { topicId: number; query: string; found: number; already: number; blocked: number; short: number; offTopic: number; inserted: { id: number; title: string }[] }
type LinkView = { id: number; title: string; url: string; label: string; reason: string | null }
type CheckResult = { by: "api" | "oembed"; videos: number; hidden: LinkView[]; already: LinkView[]; recovered: LinkView[]; unknown: number }

const INPUT = "border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
const BTN = "px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40"
const BTN_MAIN = "px-4 py-1.5 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40"
const DAILY_SEARCHES = 100

export function FindPanel({ topics, usedTopicIds, onChanged, onShow, onClose }: {
  topics: Topic[]
  usedTopicIds: Set<number>            // 영상이 하나라도 있는 주제(비공개 포함)
  onChanged: () => Promise<void>       // 목록 다시 읽기
  onShow: (ids: number[]) => void      // 이번에 찾은 것만 보기
  onClose: () => void
}) {
  const [scope, setScope] = useState("__empty")
  const [months, setMonths] = useState(12)
  const [run, setRun] = useState<{ list: Topic[]; at: number; months: number } | null>(null)   // at = 다음에 할 주제
  const [results, setResults] = useState<Found[]>([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const stop = useRef(false)
  useEffect(() => () => { stop.current = true }, [])   // 칸을 닫으면 다음 주제부터 멈춤

  const subjects = [...new Set(topics.map((t) => t.subject))]
  const pick = (s: string) => (s === "__empty" ? topics.filter((t) => !usedTopicIds.has(t.id)) : topics.filter((t) => t.subject === s))
  const count = pick(scope).length
  const newIds = results.flatMap((r) => r.inserted.map((x) => x.id))
  const sum = (k: "found" | "already" | "blocked" | "short" | "offTopic") => results.reduce((n, r) => n + r[k], 0)
  const left = run ? run.list.length - run.at : 0
  const name = (id: number) => { const t = topics.find((x) => x.id === id); return t ? `${t.subject} › ${t.topic}` : `주제 #${id}` }

  const go = async (list: Topic[], from: number, m: number) => {
    stop.current = false
    setBusy(true); setErr(null); setRun({ list, at: from, months: m })
    let added = 0
    for (let i = from; i < list.length && !stop.current; i++) {
      try {
        const r = await adminOp<Found>("media.findNew", { topicId: list[i].id, months: m }, 40000)
        added += r.inserted.length
        setResults((p) => [...p, r]); setRun({ list, at: i + 1, months: m })
      } catch (e) {
        setErr(`"${list[i].topic}" 에서 멈춤: ${errText(e)}`)
        break
      }
    }
    if (added > 0) await onChanged()
    setBusy(false)
  }
  const start = () => { setResults([]); go(pick(scope), 0, months) }

  return (
    <div className="bg-white rounded-xl shadow p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-gray-800">새 영상 찾기 <span className="text-xs font-normal text-gray-500">(찾은 것은 모두 비공개로 넣음, 주제마다 많아야 3개)</span></h2>
        <button onClick={onClose} disabled={busy} className="text-sm text-gray-400 hover:text-gray-600 disabled:opacity-40">닫기 ✕</button>
      </div>
      <div className="flex gap-2 flex-wrap items-center">
        <select value={scope} onChange={(e) => setScope(e.target.value)} disabled={busy} className={INPUT} aria-label="찾을 주제">
          <option value="__empty">아직 영상이 없는 주제</option>
          {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={months} onChange={(e) => setMonths(Number(e.target.value))} disabled={busy} className={INPUT} aria-label="올린 때">
          {[6, 12, 24, 36].map((m) => <option key={m} value={m}>최근 {m < 12 ? `${m}개월` : `${m / 12}년`}</option>)}
        </select>
        {busy
          ? <button onClick={() => { stop.current = true }} className={BTN}>멈추기</button>
          : <button onClick={start} disabled={count === 0} className={BTN_MAIN}>찾기 (주제 {count}개)</button>}
        {!busy && run && left > 0 && <button onClick={() => go(run.list, run.at, run.months)} className={BTN}>이어서 ({left}개 남음)</button>}
      </div>
      <p className="text-xs text-gray-500">
        주제 하나에 유튜브 검색 1번을 씁니다(기본 하루 {DAILY_SEARCHES}번, 한국 시간 오후 4~5시에 다시 채워짐). 이미 목록에 있는 영상은 다시 넣지 않으니,
        안 쓸 영상은 지우지 말고 비공개로 두세요. 지우면 다음에 또 찾습니다.
      </p>
      {run && (
        <div className="space-y-1">
          <div className="h-2 rounded bg-gray-100 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={run.list.length} aria-valuenow={run.at}>
            <div className="h-full bg-blue-600" style={{ width: `${(run.at / Math.max(1, run.list.length)) * 100}%` }} />
          </div>
          <p className="text-xs text-gray-500">{run.at} / {run.list.length} 주제{busy && run.list[run.at] ? ` · 지금 "${run.list[run.at].topic}"` : ""}</p>
        </div>
      )}
      {err && <p role="alert" className="text-sm text-red-700 break-words">{err}</p>}
      {results.length > 0 && (
        <div className="text-sm bg-green-50 border border-green-200 rounded-lg p-3 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-green-800">새로 {newIds.length}개</p>
            {!busy && newIds.length > 0 && <button onClick={() => onShow(newIds)} className={BTN}>이번에 찾은 것만 보기</button>}
          </div>
          <p className="text-xs text-gray-600">
            후보 {sum("found")}개 가운데 이미 있음 {sum("already")} · 못 트는 영상 {sum("blocked")} · 3분 이하 {sum("short")} · 주제와 안 맞음 {sum("offTopic")}
          </p>
          <ul className="text-xs text-gray-700 max-h-48 overflow-y-auto space-y-0.5">
            {results.filter((r) => r.inserted.length).map((r) => (
              <li key={r.topicId}><span className="text-gray-500">{name(r.topicId)}</span> — {r.inserted.map((x) => x.title).join(" / ")}</li>
            ))}
          </ul>
        </div>
      )}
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
