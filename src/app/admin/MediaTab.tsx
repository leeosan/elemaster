"use client"
import React, { useEffect, useMemo, useRef, useState } from "react"
import { adminOp, adminUploadMediaThumb, errText } from "./adminApi"
import { CheckPanel, FindPanel, type FindTopic } from "./MediaFind"
import { BULK_MAX_LINES, parseMediaUrl, PILDAP, PLC, TARGET_LABEL, type MediaProvider, type MediaTarget, type ParsedMedia } from "@/lib/media-url"
import { PLC_CHAPTERS } from "@/lib/plc-exam"

// 🎬 자료 관리 (필기 자료 연동 media_links, 2026-12-21). 서버 작업은 /api/admin/op 의 media.* (src/app/api/admin/op/media.ts).
//  - 주소를 붙여 넣으면 화면에서 바로 해석하고, 잠시 뒤 서버 미리보기(유튜브 제목·채널·퍼가기 막힘)를 부른다.
//  - 관리자 화면에도 플레이어는 넣지 않는다(썸네일 + "유튜브에서 보기" 새 창).
//  - 여러 줄 넣기 = 해석·검사 표를 먼저 보이고 [넣기] 때 서버가 다시 검사해 비공개로만 저장(최대 50줄).

type Topic = FindTopic
type MediaRow = {
  id: number; provider: MediaProvider; url: string; external_id: string; is_vertical: boolean; start_seconds: number | null
  title: string; source: string | null; description: string | null; thumbnail_url: string | null
  target: MediaTarget; subject: string | null; chapter: string | null; topic_id: number | null; question_id: number | null
  sort_order: number; is_public: boolean; created_at: string; updated_at: string
  label: string; subjectOf: string | null; late: boolean; thumb: string | null
}
type Preview = {
  media: ParsedMedia | null; error?: string; title?: string | null; author?: string | null
  status?: "ok" | "blocked" | "missing" | "unknown"; note?: string | null; thumb?: string | null
}
type FoundQ = { id: number; year: number; round: number; question_number: number; subject: string; text: string; late: boolean }
type BulkView = {
  line: number; raw: string; ok: boolean; reason: string | null; warn: string | null
  provider: string | null; externalId: string | null; isVertical: boolean; startSeconds: number | null; url: string | null
  target: string | null; targetLabel: string | null; autoTopic: number | null; title: string | null; titleAuto: boolean; source: string | null
  description: string | null; thumb: string | null
}
type BulkResult = { inserted: number; ids: number[]; skipped: { line: number; reason: string }[] }

type Form = {
  id: number | null
  url: string; title: string; titleTouched: boolean; source: string; description: string
  target: MediaTarget; subject: string; chapter: string; topicId: string
  question: FoundQ | { id: number; label: string; late: boolean } | null
  sortOrder: string; isPublic: boolean; thumbnailUrl: string | null
}

const EMPTY_FORM: Form = {
  id: null, url: "", title: "", titleTouched: false, source: "", description: "",
  target: "topic", subject: "", chapter: "", topicId: "", question: null,
  sortOrder: "", isPublic: false, thumbnailUrl: null,
}

const TARGETS: MediaTarget[] = ["exam", "subject", "chapter", "topic", "question"]
const INPUT = "border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
const BTN = "px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40"
const BTN_MAIN = "px-4 py-1.5 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40"
const KIND: Record<MediaProvider, { c: "red" | "pink" | "green"; name: string; open: string }> = {
  youtube: { c: "red", name: "유튜브", open: "유튜브에서 보기 ↗" }, instagram: { c: "pink", name: "인스타", open: "인스타그램에서 보기 ↗" }, image: { c: "green", name: "그림", open: "원본·저작권 보기 ↗" },
}
const THUMB_W = 480
const THUMB_MAX_BYTES = 500 * 1024

const fmtStart = (s: number | null) => (s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}부터` : null)
const qLabel = (q: FoundQ) => `${q.year}년 ${q.round}회 ${q.question_number}번 (${q.subject})`

/** 그림 → 가로 480px WebP (500KB 를 넘으면 화질을 낮춰 다시). */
async function toThumbWebp(file: File): Promise<File> {
  const bmp = await createImageBitmap(file)
  const w = Math.min(THUMB_W, bmp.width)
  const h = Math.max(1, Math.round((bmp.height * w) / bmp.width))
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("그림을 줄이지 못했습니다(캔버스 없음)")
  ctx.drawImage(bmp, 0, 0, w, h)
  bmp.close()
  for (const q of [0.82, 0.7, 0.55, 0.4]) {
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/webp", q))
    if (!blob) break
    if (blob.type !== "image/webp") throw new Error("이 브라우저는 WebP 로 줄이지 못합니다(Chrome·Edge 로 해 주세요)")
    if (blob.size <= THUMB_MAX_BYTES) return new File([blob], "thumb.webp", { type: "image/webp" })
  }
  throw new Error("썸네일을 500KB 아래로 줄이지 못했습니다")
}

export default function MediaTab() {
  const [topics, setTopics] = useState<Topic[]>([])
  const [rows, setRows] = useState<MediaRow[]>([])
  const [loading, setLoading] = useState(true)
  const [loadErr, setLoadErr] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [confirmDel, setConfirmDel] = useState<number | null>(null)
  const [fSubject, setFSubject] = useState("")
  const [fTarget, setFTarget] = useState("")
  const [fPublic, setFPublic] = useState("")
  const [fKind, setFKind] = useState("")
  const [mode, setMode] = useState<"none" | "one" | "bulk" | "find" | "check">("none")
  const [onlyIds, setOnlyIds] = useState<Set<number> | null>(null)   // 이번에 찾은 것만 보기

  const load = async () => {
    setLoading(true)
    setLoadErr(null)
    try {
      const [t, l] = await Promise.all([
        adminOp<{ topics: Topic[] }>("media.targets"),
        adminOp<{ rows: MediaRow[] }>("media.list", {}, 30000),
      ])
      setTopics(t.topics)
      setRows(l.rows)
    } catch (e) {
      setLoadErr("자료 목록을 불러오지 못했습니다: " + errText(e))
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { load() }, [])

  const reloadList = async () => {
    try { setRows((await adminOp<{ rows: MediaRow[] }>("media.list", {}, 30000)).rows) }
    catch (e) { setLoadErr("자료 목록을 불러오지 못했습니다: " + errText(e)) }
  }

  const subjects = useMemo(() => [...new Set(topics.map((t) => t.subject))], [topics])
  const usedTopicIds = useMemo(() => new Set(rows.flatMap((r) => (r.topic_id ? [r.topic_id] : []))), [rows])
  const shown = rows.filter((r) =>
    (!onlyIds || onlyIds.has(r.id))
    && (!fSubject || r.subjectOf === fSubject || (fSubject === "__all" && r.target === "exam"))
    && (!fTarget || r.target === fTarget)
    && (!fKind || (fKind === "short" ? r.provider === "youtube" && r.is_vertical : r.provider === fKind && !(fKind === "youtube" && r.is_vertical)))
    && (!fPublic || (fPublic === "on" ? r.is_public : !r.is_public)))

  // ── 한 개 넣기·고치기 폼 ─────────────────────────────────────────
  const [form, setForm] = useState<Form>(EMPTY_FORM)
  const [preview, setPreview] = useState<Preview | null>(null)
  const [previewing, setPreviewing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formErr, setFormErr] = useState<string | null>(null)
  const [findY, setFindY] = useState("")
  const [findR, setFindR] = useState("")
  const [findN, setFindN] = useState("")
  const [found, setFound] = useState<FoundQ[] | null>(null)
  const [finding, setFinding] = useState(false)
  const [uploading, setUploading] = useState(false)
  const formTop = useRef<HTMLDivElement>(null)
  const set = (p: Partial<Form>) => setForm((f) => ({ ...f, ...p }))

  const local = form.url.trim() ? parseMediaUrl(form.url) : null

  // 주소가 바뀌면 0.6초 뒤 서버 미리보기
  useEffect(() => {
    if (mode !== "one" || !local?.ok) { setPreview(null); return }
    let alive = true
    const timer = setTimeout(async () => {
      setPreviewing(true)
      try {
        const p = await adminOp<Preview>("media.preview", { url: form.url })
        if (!alive) return
        setPreview(p)
        if (p.title) setForm((f) => (f.titleTouched ? f : { ...f, title: p.title ?? "", source: f.source || p.author || "" }))
      } catch (e) {
        if (alive) setPreview({ media: null, error: "미리보기 실패: " + errText(e) })
      } finally {
        if (alive) setPreviewing(false)
      }
    }, 600)
    return () => { alive = false; clearTimeout(timer) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.url, mode])

  const openNew = () => {
    setForm(EMPTY_FORM); setPreview(null); setFormErr(null); setFound(null); setMode("one")
    setTimeout(() => formTop.current?.scrollIntoView({ behavior: "smooth" }), 0)
  }

  /** 고치기(copy=false) 또는 다른 대상에 붙이기(copy=true) */
  const openEdit = (r: MediaRow, copy: boolean) => {
    const tp = r.topic_id ? topics.find((t) => t.id === r.topic_id) : undefined
    setForm({
      id: copy ? null : r.id,
      url: r.url, title: r.title, titleTouched: true, source: r.source ?? "", description: r.description ?? "",
      target: r.target, subject: r.subject ?? tp?.subject ?? "", chapter: r.chapter ?? tp?.chapter ?? "",
      topicId: r.topic_id ? String(r.topic_id) : "",
      question: r.question_id ? { id: r.question_id, label: r.label, late: r.late } : null,
      sortOrder: copy ? "" : String(r.sort_order), isPublic: copy ? false : r.is_public, thumbnailUrl: r.thumbnail_url,
    })
    setPreview(null); setFormErr(copy ? "복사: 연결 대상을 다른 곳으로 바꾼 뒤 저장하세요" : null); setFound(null); setMode("one")
    setTimeout(() => formTop.current?.scrollIntoView({ behavior: "smooth" }), 0)
  }

  const findQuestion = async () => {
    setFinding(true); setFound(null)
    try { setFound(await adminOp<FoundQ[]>("media.findQuestion", { year: findY, round: findR, number: findN })) }
    catch (e) { setFormErr("문제 찾기 실패: " + errText(e)) }
    finally { setFinding(false) }
  }

  const uploadThumb = async (file: File | undefined) => {
    if (!file) return
    setUploading(true); setFormErr(null)
    try { set({ thumbnailUrl: await adminUploadMediaThumb(await toThumbWebp(file)) }) }
    catch (e) { setFormErr("썸네일 올리기 실패: " + errText(e)) }
    finally { setUploading(false) }
  }

  const targetReady = (() => {
    switch (form.target) {
      case "exam": return true
      case "subject": return !!form.subject
      case "chapter": return !!form.subject && !!form.chapter
      case "topic": return !!form.topicId
      case "question": return !!form.question
    }
  })()

  const save = async () => {
    setSaving(true); setFormErr(null)
    try {
      await adminOp("media.save", {
        id: form.id, url: form.url, title: form.title, source: form.source, description: form.description,
        target: form.target, subject: form.subject, chapter: form.chapter, topicId: form.topicId,
        questionId: form.question?.id ?? null, sortOrder: form.sortOrder, isPublic: form.isPublic,
        thumbnailUrl: local?.ok && local.media.provider === "instagram" ? form.thumbnailUrl : null,
      })
      setMode("none"); setForm(EMPTY_FORM); setPreview(null)
      await reloadList()
    } catch (e) {
      setFormErr("저장 실패: " + errText(e))
    } finally {
      setSaving(false)
    }
  }

  // ── 목록 단추 ───────────────────────────────────────────────────
  const act = async (id: number, op: string, args: Record<string, unknown>) => {
    setBusyId(id)
    try { await adminOp(op, { id, ...args }); await reloadList() }
    catch (e) { alert("실패: " + errText(e)) }
    finally { setBusyId(null); setConfirmDel(null) }
  }

  // ── 여러 줄 넣기 ────────────────────────────────────────────────
  const [bulkText, setBulkText] = useState("")
  const [bulkChecked, setBulkChecked] = useState<{ text: string; rows: BulkView[] } | null>(null)
  const [bulkTitles, setBulkTitles] = useState<Record<string, string>>({})
  const [bulkBusy, setBulkBusy] = useState(false)
  const [bulkErr, setBulkErr] = useState<string | null>(null)
  const [bulkDone, setBulkDone] = useState<BulkResult | null>(null)
  const bulkLines = bulkText.split(/\r?\n/).filter((l) => l.trim()).length
  const bulkGood = bulkChecked?.rows.filter((r) => r.ok) ?? []
  const bulkStale = !!bulkChecked && bulkChecked.text !== bulkText

  const bulkCheck = async () => {
    setBulkBusy(true); setBulkErr(null); setBulkDone(null)
    try {
      const r = await adminOp<{ rows: BulkView[] }>("media.bulkCheck", { text: bulkText }, 60000)
      setBulkChecked({ text: bulkText, rows: r.rows })
      setBulkTitles(Object.fromEntries(r.rows.filter((x) => x.ok).map((x) => [String(x.line), x.title ?? ""])))
    } catch (e) {
      setBulkChecked(null); setBulkErr("검사 실패: " + errText(e))
    } finally {
      setBulkBusy(false)
    }
  }

  const bulkSave = async () => {
    if (!bulkChecked) return
    setBulkBusy(true); setBulkErr(null)
    try {
      const r = await adminOp<BulkResult>("media.bulkSave", {
        text: bulkChecked.text, titles: bulkTitles,
        autoTopics: Object.fromEntries(bulkChecked.rows.filter((x) => x.autoTopic).map((x) => [String(x.line), x.autoTopic])),
      }, 60000)
      setBulkDone(r); setBulkChecked(null); setBulkText("")
      await reloadList()
    } catch (e) {
      setBulkErr("저장 실패: " + errText(e))
    } finally {
      setBulkBusy(false)
    }
  }

  // ── 그리기 ──────────────────────────────────────────────────────
  if (loading) return <div className="bg-white rounded-xl shadow p-8 text-center text-gray-400 text-sm">불러오는 중...</div>
  if (loadErr && rows.length === 0) return <MediaErrorBox text={loadErr} onRetry={load} />

  const chapters = form.subject === PLC ? PLC_CHAPTERS : [...new Set(topics.filter((t) => t.subject === form.subject).map((t) => t.chapter))]
  const topicOpts = topics.filter((t) => t.subject === form.subject && t.chapter === form.chapter)
  const pv = local?.ok ? local.media : null
  const isInsta = pv?.provider === "instagram"
  const pvThumb = pv ? (pv.provider === "youtube" ? `https://i.ytimg.com/vi/${pv.externalId}/mqdefault.jpg` : pv.provider === "image" ? preview?.thumb ?? null : form.thumbnailUrl) : null

  return (
    <div className="space-y-4" ref={formTop}>
      {/* 위 단추 줄 */}
      <div className="flex gap-2 flex-wrap items-center">
        <button onClick={openNew} className={BTN_MAIN}>＋ 자료 넣기</button>
        <button onClick={() => { setMode(mode === "bulk" ? "none" : "bulk"); setBulkErr(null); setBulkDone(null) }}
          className={BTN + (mode === "bulk" ? " !bg-gray-700 !text-white" : "")}>여러 줄 한 번에 넣기</button>
        <button onClick={() => setMode("find")} className={BTN + (mode === "find" ? " !bg-gray-700 !text-white" : "")}>새 자료 찾기</button>
        <button onClick={() => setMode("check")} className={BTN + (mode === "check" ? " !bg-gray-700 !text-white" : "")}>끊긴 영상 점검</button>
        <span className="flex-1" />
        <select value={fKind} onChange={(e) => setFKind(e.target.value)} className={INPUT} aria-label="종류로 거르기">
          <option value="">모든 종류</option>
          <option value="youtube">유튜브 영상</option>
          <option value="short">유튜브 쇼츠</option>
          <option value="instagram">인스타그램</option>
          <option value="image">그림</option>
        </select>
        <select value={fSubject} onChange={(e) => setFSubject(e.target.value)} className={INPUT} aria-label="과목으로 거르기">
          <option value="">모든 과목</option>
          <option value="__all">기능장 전체에 붙인 것</option>
          {[...subjects, PILDAP, PLC].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={fTarget} onChange={(e) => setFTarget(e.target.value)} className={INPUT} aria-label="대상으로 거르기">
          <option value="">모든 대상</option>
          {TARGETS.map((t) => <option key={t} value={t}>{TARGET_LABEL[t]}</option>)}
        </select>
        <select value={fPublic} onChange={(e) => setFPublic(e.target.value)} className={INPUT} aria-label="공개로 거르기">
          <option value="">공개·비공개</option>
          <option value="on">공개만</option>
          <option value="off">비공개만</option>
        </select>
      </div>
      {loadErr && <p role="alert" className="text-sm text-red-700">{loadErr}</p>}

      {/* 한 개 넣기·고치기 */}
      {mode === "one" && (
        <div className="bg-white rounded-xl shadow p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-800">{form.id ? `자료 고치기 (id ${form.id})` : "자료 넣기"}</h2>
            <button onClick={() => setMode("none")} className="text-sm text-gray-400 hover:text-gray-600">닫기 ✕</button>
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-gray-600">주소 (유튜브·인스타그램 게시물 하나)</span>
            <input value={form.url} onChange={(e) => set({ url: e.target.value })} placeholder="https://www.youtube.com/watch?v=… · https://youtu.be/… · https://www.instagram.com/reel/…"
              className={INPUT + " w-full mt-1"} autoFocus />
          </label>
          {local && !local.ok && <p className="text-sm text-red-600">{local.error}</p>}

          {/* 미리보기 카드 */}
          {pv && (
            <div className="flex gap-4 items-start border border-gray-200 rounded-lg p-3 bg-gray-50">
              <div className={(pv.isVertical ? "w-24 h-40" : "w-48 h-27") + " shrink-0 bg-gray-200 rounded overflow-hidden flex items-center justify-center text-xs text-gray-400"}
                style={pv.isVertical ? undefined : { height: 108 }}>
                {pvThumb ? <Thumb src={pvThumb} alt="썸네일" className="w-full h-full object-cover" /> : "썸네일 없음"}
              </div>
              <div className="text-sm space-y-1 min-w-0">
                <div className="flex gap-1 flex-wrap">
                  <Badge c={KIND[pv.provider].c}>{KIND[pv.provider].name}</Badge>
                  {pv.isVertical && <Badge c="gray">세로(9:16)</Badge>}
                  {fmtStart(pv.startSeconds) && <Badge c="gray">{fmtStart(pv.startSeconds)}</Badge>}
                </div>
                {previewing ? <p className="text-gray-400">정보 받는 중...</p> : preview?.media ? (
                  <>
                    {preview.title && <p className="font-semibold text-gray-800 break-words">{preview.title}</p>}
                    {preview.author && <p className="text-gray-500">{preview.author}</p>}
                    {preview.status === "blocked" && <p className="text-amber-700">⚠ {preview.note}</p>}
                    {preview.status === "missing" && <p className="text-red-600">⚠ {preview.note}</p>}
                    {preview.status === "unknown" && <p className="text-amber-700">⚠ {preview.note}</p>}
                    {preview.status === "ok" && preview.note && <p className="text-gray-500">{preview.note}</p>}
                  </>
                ) : preview?.error ? <p className="text-red-600">{preview.error}</p> : null}
                <p className="text-xs text-gray-400 break-all">저장 주소: {pv.url}</p>
                <a href={pv.url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline">
                  {KIND[pv.provider].open}
                </a>
              </div>
            </div>
          )}

          {isInsta && (
            <div className="text-sm flex items-center gap-3 flex-wrap">
              <span className="text-xs font-semibold text-gray-600">인스타 썸네일 (선택, 화면에서 480px WebP 로 줄여 올림)</span>
              <input type="file" accept="image/*" disabled={uploading} onChange={(e) => uploadThumb(e.target.files?.[0])} className="text-xs" />
              {uploading && <span className="text-gray-400 text-xs">올리는 중...</span>}
              {form.thumbnailUrl && <button onClick={() => set({ thumbnailUrl: null })} className="text-xs text-red-500">썸네일 빼기</button>}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-gray-600">제목 {isInsta ? "(인스타는 직접 넣기)" : "(유튜브 제목이 자동으로 들어감)"}</span>
              <input value={form.title} maxLength={200} onChange={(e) => set({ title: e.target.value, titleTouched: true })} className={INPUT + " w-full mt-1"} />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-gray-600">출처 (채널·계정)</span>
              <input value={form.source} maxLength={100} onChange={(e) => set({ source: e.target.value })} className={INPUT + " w-full mt-1"} />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-semibold text-gray-600">설명 (선택)</span>
            <textarea value={form.description} maxLength={1000} rows={2} onChange={(e) => set({ description: e.target.value })} className={INPUT + " w-full mt-1"} />
          </label>

          {/* 연결 대상 */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-gray-600">연결 대상</span>
            <div className="flex gap-1 flex-wrap">
              {TARGETS.map((t) => (
                <button key={t} onClick={() => set({ target: t })}
                  className={"px-3 py-1 rounded-lg text-xs font-semibold " + (form.target === t ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600")}>
                  {TARGET_LABEL[t]}
                </button>
              ))}
            </div>
            {(form.target === "subject" || form.target === "chapter" || form.target === "topic") && (
              <div className="flex gap-2 flex-wrap">
                <select value={form.subject} onChange={(e) => set({ subject: e.target.value, chapter: "", topicId: "" })} className={INPUT} aria-label="과목">
                  <option value="">과목 고르기</option>
                  {(form.target === "subject" ? [...subjects, PILDAP] : form.target === "chapter" ? [...subjects, PLC] : subjects).map((s) => <option key={s} value={s}>{s === PILDAP ? "필답 (실기, 필답 메뉴에 나옴)" : s === PLC ? "PLC (실기, PLC 메뉴에 나옴)" : s}</option>)}
                </select>
                {form.target !== "subject" && (
                  <select value={form.chapter} disabled={!form.subject} onChange={(e) => set({ chapter: e.target.value, topicId: "" })} className={INPUT} aria-label="단원">
                    <option value="">단원 고르기</option>
                    {chapters.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                )}
                {form.target === "topic" && (
                  <select value={form.topicId} disabled={!form.chapter} onChange={(e) => set({ topicId: e.target.value })} className={INPUT + " max-w-xs"} aria-label="주제">
                    <option value="">주제 고르기</option>
                    {topicOpts.map((t) => <option key={t.id} value={t.id}>#{t.id} {t.topic}</option>)}
                  </select>
                )}
              </div>
            )}
            {form.target === "question" && (
              <div className="space-y-2">
                <div className="flex gap-2 flex-wrap items-center">
                  <input value={findY} onChange={(e) => setFindY(e.target.value)} placeholder="연도" inputMode="numeric" className={INPUT + " w-20"} />
                  <input value={findR} onChange={(e) => setFindR(e.target.value)} placeholder="회차" inputMode="numeric" className={INPUT + " w-16"} />
                  <input value={findN} onChange={(e) => setFindN(e.target.value)} placeholder="번호" inputMode="numeric" className={INPUT + " w-16"}
                    onKeyDown={(e) => { if (e.key === "Enter") findQuestion() }} />
                  <button onClick={findQuestion} disabled={finding || !findY || !findR || !findN} className={BTN}>{finding ? "찾는 중..." : "문제 찾기"}</button>
                </div>
                {found && found.length === 0 && <p className="text-sm text-gray-500">그런 문제가 없습니다</p>}
                {found && found.map((q) => (
                  <button key={q.id} onClick={() => { set({ question: q }); setFound(null) }}
                    className="block w-full text-left border border-gray-200 rounded-lg px-3 py-2 text-sm hover:bg-blue-50">
                    <span className="font-semibold">{qLabel(q)}</span> {q.late && <Badge c="amber">관리자만 보임</Badge>}
                    <span className="block text-gray-500 truncate">{q.text}</span>
                  </button>
                ))}
                {form.question && (
                  <p className="text-sm">
                    고른 문제: <b>{"label" in form.question ? form.question.label : qLabel(form.question)}</b>{" "}
                    {form.question.late && <Badge c="amber">관리자만 보임 (2019년 이후 문제)</Badge>}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex gap-4 flex-wrap items-center">
            <label className="flex items-center gap-2 text-sm">
              순서 <input value={form.sortOrder} onChange={(e) => set({ sortOrder: e.target.value })} placeholder="비우면 끝에" inputMode="numeric" className={INPUT + " w-28"} />
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isPublic} onChange={(e) => set({ isPublic: e.target.checked })} /> 공개
            </label>
          </div>

          {formErr && <p role="alert" className="text-sm text-red-700 break-words">{formErr}</p>}
          <div className="flex gap-2">
            <button onClick={save} disabled={saving || !pv || !targetReady || !form.title.trim() || uploading} className={BTN_MAIN}>
              {saving ? "저장 중..." : form.id ? "고친 것 저장" : "넣기"}
            </button>
            <button onClick={() => setMode("none")} className={BTN}>취소</button>
          </div>
        </div>
      )}

      {/* 여러 줄 한 번에 넣기 */}
      {mode === "bulk" && (
        <div className="bg-white rounded-xl shadow p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-800">여러 줄 한 번에 넣기 <span className="text-xs font-normal text-gray-500">(모두 비공개로 저장, 한 번에 {BULK_MAX_LINES}줄까지)</span></h2>
            <button onClick={() => setMode("none")} className="text-sm text-gray-400 hover:text-gray-600">닫기 ✕</button>
          </div>
          <p className="text-xs text-gray-500">
            한 줄에 <b>주소 ⇥ 대상 ⇥ 설명</b> (탭으로 나눔, 엑셀에서 세 칸을 복사해 붙여도 됨). 대상 = 주제 id 숫자 · 과목 이름 · 과목/단원 · 전체 · 필답(필답 메뉴) · PLC/81회 1일차(PLC 메뉴).
            <b> 대상을 비우면</b> 제목·설명을 보고 맞는 주제를 자동으로 고릅니다(인스타는 제목을 못 받아 오니 설명을 적어 주세요).
          </p>
          <textarea value={bulkText} onChange={(e) => setBulkText(e.target.value)} rows={8} spellCheck={false}
            placeholder={"https://youtu.be/xxxxxxxxxxx\t12\t옴의 법칙 정리\nhttps://www.youtube.com/watch?v=yyyyyyyyyyy\t전기응용\t과목 개요"}
            className={INPUT + " w-full font-mono text-xs"} />
          <div className="flex gap-2 items-center flex-wrap">
            <button onClick={bulkCheck} disabled={bulkBusy || bulkLines === 0 || bulkLines > BULK_MAX_LINES} className={BTN}>
              {bulkBusy && !bulkChecked ? "검사 중..." : "해석·검사"}
            </button>
            <span className={"text-xs " + (bulkLines > BULK_MAX_LINES ? "text-red-600" : "text-gray-400")}>{bulkLines}줄{bulkLines > BULK_MAX_LINES ? ` (${BULK_MAX_LINES}줄까지)` : ""}</span>
            {bulkChecked && (
              <button onClick={bulkSave} disabled={bulkBusy || bulkStale || bulkGood.length === 0} className={BTN_MAIN}>
                {bulkBusy ? "넣는 중..." : `넣기 (${bulkGood.length}줄, 비공개)`}
              </button>
            )}
            {bulkStale && <span className="text-xs text-amber-700">글이 바뀌었습니다. 다시 해석·검사하세요</span>}
          </div>
          {bulkErr && <p role="alert" className="text-sm text-red-700 break-words">{bulkErr}</p>}
          {bulkDone && (
            <div className="text-sm bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="font-semibold text-green-800">{bulkDone.inserted}줄 넣음 (비공개){bulkDone.skipped.length ? ` · ${bulkDone.skipped.length}줄 건너뜀` : ""}</p>
              {bulkDone.skipped.map((s) => <p key={s.line} className="text-gray-600">{s.line}번째 줄: {s.reason}</p>)}
            </div>
          )}
          {bulkChecked && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[720px]">
                <thead className="bg-gray-100 text-gray-600 text-xs">
                  <tr>
                    <th className="px-2 py-2 w-10">줄</th>
                    <th className="px-2 py-2 w-24">썸네일</th>
                    <th className="px-2 py-2 text-left">제목 (고칠 수 있음)</th>
                    <th className="px-2 py-2 text-left w-56">대상</th>
                    <th className="px-2 py-2 text-left w-48">결과</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {bulkChecked.rows.map((r) => (
                    <tr key={r.line} className={r.ok ? "" : "bg-red-50"}>
                      <td className="px-2 py-2 text-center text-xs text-gray-500">{r.line}</td>
                      <td className="px-2 py-2">
                        {r.thumb ? <Thumb src={r.thumb} alt="" className="w-20 h-11 object-cover rounded" /> : <span className="text-xs text-gray-400">{r.provider === "instagram" ? "인스타" : "-"}</span>}
                      </td>
                      <td className="px-2 py-2">
                        {r.ok ? (
                          <>
                            <input value={bulkTitles[String(r.line)] ?? ""} maxLength={200}
                              onChange={(e) => setBulkTitles((t) => ({ ...t, [String(r.line)]: e.target.value }))} className={INPUT + " w-full"} />
                            <span className="text-xs text-gray-400">
                              {[r.source, r.isVertical ? "세로" : null, fmtStart(r.startSeconds), r.description].filter(Boolean).join(" · ")}
                            </span>
                          </>
                        ) : <span className="text-xs text-gray-500 break-all">{r.raw}</span>}
                      </td>
                      <td className="px-2 py-2 text-xs text-gray-700">{r.autoTopic && <Badge c="green">자동</Badge>} {r.targetLabel ?? "-"}</td>
                      <td className="px-2 py-2 text-xs">
                        {r.ok ? <span className="text-green-700">✓ 넣을 수 있음</span> : <span className="text-red-700">✕ {r.reason}</span>}
                        {r.warn && <span className="block text-amber-700">⚠ {r.warn}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 새 자료 찾기·끊긴 영상 점검 = MediaFind.tsx */}
      {mode === "find" && (
        <FindPanel topics={topics} usedTopicIds={usedTopicIds} onChanged={reloadList} onClose={() => setMode("none")}
          onShow={(ids) => { setOnlyIds(new Set(ids)); setFSubject(""); setFTarget(""); setFPublic(""); setFKind("") }} />
      )}
      {mode === "check" && <CheckPanel onChanged={reloadList} onClose={() => setMode("none")} />}

      {/* 목록 */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="px-4 py-2 text-xs text-gray-500 border-b border-gray-100 flex justify-between">
          <span>자료 {shown.length}개{shown.length !== rows.length ? ` (전체 ${rows.length}개)` : ""} · 공개 {rows.filter((r) => r.is_public).length}개
            {onlyIds && <button onClick={() => setOnlyIds(null)} className="ml-2 text-blue-600 hover:underline">이번에 찾은 것만 보는 중 — 모두 보기</button>}</span>
          <button onClick={reloadList} className="text-gray-500 hover:text-gray-700">새로 고침</button>
        </div>
        {shown.length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-sm">
            {rows.length === 0 ? "아직 넣은 자료가 없습니다. [＋ 자료 넣기] 로 유튜브·인스타 주소를 넣으세요." : "거른 조건에 맞는 자료가 없습니다"}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[820px]">
              <thead className="bg-gray-100 text-gray-600 text-xs">
                <tr>
                  <th className="px-3 py-2 w-24">썸네일</th>
                  <th className="px-3 py-2 text-left">제목 · 출처</th>
                  <th className="px-3 py-2 text-left w-64">대상</th>
                  <th className="px-3 py-2 w-16">공개</th>
                  <th className="px-3 py-2 w-56">관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {shown.map((r) => (
                  <tr key={r.id} className="align-top hover:bg-gray-50">
                    <td className="px-3 py-2">
                      {r.thumb ? <Thumb src={r.thumb} alt="" className="w-20 h-11 object-cover rounded" />
                        : <div className="w-20 h-11 rounded bg-pink-50 text-pink-600 text-[10px] flex items-center justify-center">인스타</div>}
                    </td>
                    <td className="px-3 py-2 min-w-0">
                      <a href={r.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-gray-800 hover:text-blue-600 break-words">{r.title}</a>
                      <div className="text-xs text-gray-500 flex gap-1 flex-wrap items-center mt-0.5">
                        <Badge c={KIND[r.provider].c}>{KIND[r.provider].name}</Badge>
                        {r.is_vertical && <Badge c="gray">세로</Badge>}
                        {fmtStart(r.start_seconds) && <Badge c="gray">{fmtStart(r.start_seconds)}</Badge>}
                        {r.source && <span>{r.source}</span>}
                        <span className="text-gray-300">id {r.id} · 순서 {r.sort_order}</span>
                      </div>
                      {r.description && <p className="text-xs text-gray-500 mt-0.5 break-words">{r.description}</p>}
                    </td>
                    <td className="px-3 py-2 text-xs text-gray-700">
                      <span className="text-gray-400">{TARGET_LABEL[r.target]}</span> {r.label}
                      {r.late && <div className="mt-0.5"><Badge c="amber">관리자만 보임</Badge></div>}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <span className={"text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap " + (r.is_public ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500")}>
                        {r.is_public ? "공개" : "비공개"}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      {confirmDel === r.id ? (
                        <div className="flex gap-1 items-center flex-wrap">
                          <span className="text-xs text-red-700">지울까요?</span>
                          <button disabled={busyId === r.id} onClick={() => act(r.id, "media.delete", {})} className={BTN + " !text-red-600 !border-red-300"}>지우기</button>
                          <button onClick={() => setConfirmDel(null)} className={BTN}>취소</button>
                        </div>
                      ) : (
                        <div className="flex gap-1 flex-wrap justify-center">
                          <button title="위로" disabled={busyId === r.id} onClick={() => act(r.id, "media.move", { dir: "up" })} className={BTN}>↑</button>
                          <button title="아래로" disabled={busyId === r.id} onClick={() => act(r.id, "media.move", { dir: "down" })} className={BTN}>↓</button>
                          <button disabled={busyId === r.id} onClick={() => act(r.id, "media.setPublic", { isPublic: !r.is_public })} className={BTN}>
                            {r.is_public ? "공개 끔" : "공개 켬"}
                          </button>
                          <button onClick={() => openEdit(r, false)} className={BTN}>편집</button>
                          <button title="다른 대상에 붙이기" onClick={() => openEdit(r, true)} className={BTN}>복사</button>
                          <button onClick={() => setConfirmDel(r.id)} className={BTN + " !text-red-600"}>삭제</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

const BADGE: Record<string, string> = {
  green: "bg-green-100 text-green-700", red: "bg-red-100 text-red-700", pink: "bg-pink-100 text-pink-700", gray: "bg-gray-100 text-gray-600", amber: "bg-amber-100 text-amber-800",
}
function Badge({ c, children }: { c: keyof typeof BADGE; children: React.ReactNode }) {
  return <span className={"inline-block text-[11px] px-1.5 py-0.5 rounded font-medium " + BADGE[c]}>{children}</span>
}

// 불러오기 오류 칸 (page.tsx 의 ErrorBox 와 같은 모양: page.tsx 는 다른 이름을 내보낼 수 없어 여기 따로 둠)
function MediaErrorBox({ text, onRetry }: { text: string; onRetry: () => void }) {
  return (
    <div role="alert" className="bg-white rounded-xl shadow p-6 text-center">
      <p className="text-sm text-red-700 mb-3 break-words">{text}</p>
      <button onClick={onRetry} className="px-4 py-1.5 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50">다시 시도</button>
    </div>
  )
}

// 썸네일 그림: 바깥 그림(i.ytimg.com·저장소)을 그대로 보인다. next/image 최적화는 관리자 화면에 필요 없고 비용만 들어 쓰지 않음.
function Thumb(props: { src: string; alt: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...props} alt={props.alt} loading="lazy" />
}
