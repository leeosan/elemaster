"use client"
import React, { useEffect, useMemo, useState } from "react"
import { adminOp, errText } from "./adminApi"
import OptCell from "./OptCell"
import Bars from "@/app/components/Bars"
import OrigImg from "@/app/components/OrigImg"
import { joinQuestion, splitQuestion } from "@/lib/question-image"

// 관리자 "🆕 새 문제 검토" (2026-12-21): 2019년 이후 기출의 개념으로 새로 쓴 문제를 회차마다 원본과 견줘 보고 고치고 공개 표시.
// 서버 작업 = src/app/api/admin/op/rewrites.ts. 공개한 문제는 바로 회원 화면 "최신 AI 복원문제"(/ai-cbt)에 나온다.
// 2026-12-22: 개념은 하나뿐인 태그 목록(과목 > 단원 > 주제)에서 고름 · 그림이 붙은 문제는 원본과 견줘 보기 전까지 "그림 확인 필요".

type Round = { set: number; year: number; round: number; total: number; published: number; maxOverlap: number; figures: number; figureTodo: number }
type TopicOpt = { id: number; tag: string; subject: string }
type Opts = { option_1: string; option_2: string; option_3: string; option_4: string }
type Original = Opts & { question_text: string; answer: number | null; image_url: string | null }
type Item = Opts & {
  id: number; question_order: number; subject: string; difficulty: string; concept_tag: string
  question_text: string; answer: number; explanation: string; similarity_score: number; verified: boolean
  original: Original | null
  figure_todo: boolean   // 그림이 있고 아직 원본과 견줘 보지 않음
}
type Draft = Opts & { question_text: string; answer: number; explanation: string; concept_tag: string; difficulty: string }

const INPUT = "border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
const BTN = "px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40"
const BTN_MAIN = "px-4 py-1.5 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40"
const NUMS = [1, 2, 3, 4] as const
const MARKS = ["①", "②", "③", "④"]
const opt = (o: Opts, n: (typeof NUMS)[number]) => o[`option_${n}`]

export default function RewriteTab() {
  const [rounds, setRounds] = useState<Round[]>([])
  const [set, setSet] = useState<number | null>(null)
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState<string | null>(null)
  const [actErr, setActErr] = useState<string | null>(null)
  const [fSubject, setFSubject] = useState("")
  const [fPublic, setFPublic] = useState("")
  const [byOverlap, setByOverlap] = useState(false)
  const [allOriginals, setAllOriginals] = useState(false)
  const [busy, setBusy] = useState(false)
  const [confirmAll, setConfirmAll] = useState<boolean | null>(null)   // 한 번에 바꾸기 확인: true = 공개, false = 비공개
  const [onlyFigTodo, setOnlyFigTodo] = useState(false)
  const [topics, setTopics] = useState<TopicOpt[]>([])

  const openRound = async (s: number) => {
    setSet(s); setItems([]); setLoading(true); setErr(null); setActErr(null); setConfirmAll(null)
    try { setItems(await adminOp<Item[]>("rewrites.list", { set: s })) }
    catch (e) { setErr("새 문제를 불러오지 못했습니다: " + errText(e)) }
    finally { setLoading(false) }
  }
  const load = async () => {
    setLoading(true); setErr(null)
    try {
      const r = await adminOp<Round[]>("rewrites.rounds")
      setRounds(r)
      if (r.length) await openRound(set ?? r[0].set)
    } catch (e) { setErr("회차 목록을 불러오지 못했습니다: " + errText(e)) }
    finally { setLoading(false) }
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); adminOp<TopicOpt[]>("rewrites.topics").then(setTopics).catch(() => setTopics([])) }, [])

  const subjects = useMemo(() => [...new Set(items.map((x) => x.subject))], [items])
  const shown = useMemo(() => {
    const list = items.filter((x) => (!fSubject || x.subject === fSubject) && (!fPublic || (fPublic === "on") === x.verified) && (!onlyFigTodo || x.figure_todo))
    return byOverlap ? [...list].sort((a, b) => b.similarity_score - a.similarity_score) : list
  }, [items, fSubject, fPublic, byOverlap, onlyFigTodo])
  const published = items.filter((x) => x.verified).length
  const at = rounds.findIndex((r) => r.set === set)
  const next = at >= 0 ? rounds[at + 1] : undefined
  const totals = rounds.reduce((n, r) => ({ total: n.total + r.total, published: n.published + r.published, figures: n.figures + (r.figures ?? 0), figureTodo: n.figureTodo + (r.figureTodo ?? 0) }), { total: 0, published: 0, figures: 0, figureTodo: 0 })

  const publish = async (ids: number[], on: boolean) => {
    setBusy(true); setActErr(null)
    try {
      const done = new Set((await adminOp<{ ids: number[] }>("rewrites.publish", { ids, on })).ids)
      const after = items.map((x) => (done.has(x.id) ? { ...x, verified: on } : x))
      setItems(after)
      setRounds((p) => p.map((r) => (r.set === set ? { ...r, published: after.filter((x) => x.verified).length } : r)))
      if (done.size !== ids.length) setActErr(`${ids.length}문제 가운데 ${done.size}문제만 바뀌었습니다. 다시 불러와 확인하세요`)
    } catch (e) { setActErr("공개 표시를 바꾸지 못했습니다: " + errText(e)) }
    finally { setBusy(false); setConfirmAll(null) }
  }
  const onSaved = (row: Omit<Item, "original">) => {
    const before = items.find((x) => x.id === row.id)
    setItems((p) => p.map((x) => (x.id === row.id ? { ...x, ...row } : x)))
    if (before && before.figure_todo !== row.figure_todo) setRounds((p) => p.map((r) => (r.set === set ? { ...r, figureTodo: r.figureTodo + (row.figure_todo ? 1 : -1) } : r)))
  }

  if (err) return (
    <div role="alert" className="bg-white rounded-xl shadow p-6 text-center">
      <p className="text-sm text-red-700 mb-3 break-words">{err}</p>
      <button onClick={rounds.length && set ? () => openRound(set) : load} className={BTN}>다시 시도</button>
    </div>
  )

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow p-5 space-y-3">
        <h2 className="font-bold text-gray-800">새 문제 검토 <span className="text-xs font-normal text-gray-500">전체 {totals.total}문제 · 공개 표시 {totals.published} · 그림 {totals.figures}(확인 필요 {totals.figureTodo})</span></h2>
        <p className="text-xs text-gray-500">
          2019년 이후 기출이 묻는 개념만 남기고 문장·수치·보기·풀이를 새로 쓴 문제입니다. 원본은 그대로 관리자만 볼 수 있습니다.
          <b className="text-gray-700"> 공개로 바꾸면 바로 회원 화면 &ldquo;최신 AI 복원문제&rdquo;에 나옵니다.</b> 비공개로 되돌리면 바로 빠집니다.
        </p>
        <div className="flex gap-2 flex-wrap items-center">
          <select value={set ?? ""} onChange={(e) => openRound(Number(e.target.value))} disabled={busy || rounds.length === 0} className={INPUT + " max-w-full"} aria-label="회차">
            {rounds.map((r) => <option key={r.set} value={r.set}>{r.year}년 {r.round}회 · {r.total}문제 · 공개 {r.published}{r.figureTodo ? ` · 그림 확인 필요 ${r.figureTodo}` : ""}</option>)}
          </select>
          <select value={fSubject} onChange={(e) => setFSubject(e.target.value)} className={INPUT} aria-label="과목">
            <option value="">전체 과목</option>
            {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={fPublic} onChange={(e) => setFPublic(e.target.value)} className={INPUT} aria-label="공개 표시">
            <option value="">공개·비공개</option>
            <option value="off">비공개만</option>
            <option value="on">공개만</option>
          </select>
          <label className="text-xs text-gray-600 flex items-center gap-1"><input type="checkbox" checked={byOverlap} onChange={(e) => setByOverlap(e.target.checked)} />겹침 높은 순</label>
          <label className="text-xs text-gray-600 flex items-center gap-1"><input type="checkbox" checked={allOriginals} onChange={(e) => setAllOriginals(e.target.checked)} />원본 모두 펴기</label>
          <label className="text-xs text-gray-600 flex items-center gap-1"><input type="checkbox" checked={onlyFigTodo} onChange={(e) => setOnlyFigTodo(e.target.checked)} />그림 확인 필요만</label>
        </div>
        {items.length > 0 && (
          <div className="flex gap-2 flex-wrap items-center text-xs text-gray-600">
            <span>이 회차 {items.length}문제 · 공개 {published} · 보이는 것 {shown.length}</span>
            {confirmAll === null ? (
              <>
                <button onClick={() => setConfirmAll(true)} disabled={busy || published === items.length} className={BTN}>이 회차 모두 공개로</button>
                <button onClick={() => setConfirmAll(false)} disabled={busy || published === 0} className={BTN}>이 회차 모두 비공개로</button>
              </>
            ) : (
              <>
                <span className="font-semibold text-gray-800">{items.length}문제를 모두 {confirmAll ? "공개해 회원에게 보일까요?" : "비공개로 바꿀까요?"}</span>
                <button onClick={() => publish(items.map((x) => x.id), confirmAll)} disabled={busy} className={BTN_MAIN}>{busy ? "바꾸는 중..." : "모두 바꾸기"}</button>
                <button onClick={() => setConfirmAll(null)} disabled={busy} className={BTN}>취소</button>
              </>
            )}
          </div>
        )}
        {actErr && <p role="alert" className="text-sm text-red-700 break-words">{actErr}</p>}
      </div>

      {loading ? (
        <div className="bg-white rounded-xl shadow p-8 text-center text-gray-400 text-sm">불러오는 중...</div>
      ) : shown.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-8 text-center text-gray-500 text-sm">{rounds.length === 0 ? "새로 쓴 문제가 없습니다" : "조건에 맞는 문제가 없습니다"}</div>
      ) : (
        shown.map((x) => <Card key={x.id} item={x} busy={busy} topics={topics} openOriginal={allOriginals} onPublish={(on) => publish([x.id], on)} onSaved={onSaved} />)
      )}

      {!loading && next && (
        <div className="text-center">
          <button onClick={() => { openRound(next.set); window.scrollTo({ top: 0 }) }} disabled={busy} className={BTN}>다음: {next.year}년 {next.round}회</button>
        </div>
      )}
    </div>
  )
}

function Card({ item, busy, topics, openOriginal, onPublish, onSaved }: {
  item: Item; busy: boolean; topics: TopicOpt[]; openOriginal: boolean
  onPublish: (on: boolean) => void
  onSaved: (row: Omit<Item, "original">) => void
}) {
  const [own, setOwn] = useState<boolean | null>(null)   // 이 문제만 원본 펴기·접기(null = 위의 "원본 모두 펴기" 를 따름)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const showOrig = own ?? openOriginal
  const o = item.original
  const { text, image } = splitQuestion(item.question_text)

  const edit = () => {
    setErr(null)
    setDraft({
      question_text: text, option_1: item.option_1, option_2: item.option_2, option_3: item.option_3, option_4: item.option_4,
      answer: item.answer, explanation: item.explanation, concept_tag: item.concept_tag, difficulty: item.difficulty,
    })
  }
  const save = async () => {
    if (!draft) return
    setSaving(true); setErr(null)
    try { onSaved(await adminOp<Omit<Item, "original">>("rewrites.save", { id: item.id, ...draft, question_text: joinQuestion({ text: draft.question_text, image }) })); setDraft(null) }
    catch (e) { setErr("저장하지 못했습니다: " + errText(e)) }
    finally { setSaving(false) }
  }
  const set = (p: Partial<Draft>) => setDraft((d) => (d ? { ...d, ...p } : d))
  const [checking, setChecking] = useState(false)
  const figureCheck = async (on: boolean) => {
    setChecking(true); setErr(null)
    try { const r = await adminOp<{ id: number; figure_todo: boolean }>("rewrites.figureCheck", { id: item.id, on }); onSaved({ ...item, figure_todo: r.figure_todo }) }
    catch (e) { setErr("그림 확인 표시를 바꾸지 못했습니다: " + errText(e)) }
    finally { setChecking(false) }
  }
  // 개념 고르기: 같은 과목을 먼저
  const topicOpts = [...topics].sort((a, b) => Number(b.subject === item.subject) - Number(a.subject === item.subject) || a.id - b.id)

  return (
    <article aria-label={`${item.question_order}번`} className={"bg-white rounded-xl shadow p-5 space-y-3 border-l-4 " + (item.verified ? "border-green-500" : "border-gray-300")}>
      <div className="flex items-center gap-2 flex-wrap text-xs text-gray-500">
        <b className="text-sm text-gray-800">{item.question_order}번</b>
        <span>{item.subject}</span><span>·</span><span>{item.concept_tag}</span><span>·</span><span>난이도 {item.difficulty}</span><span>·</span>
        <span className={item.similarity_score > 0.4 ? "text-amber-700 font-semibold" : ""}>겹침 {item.similarity_score.toFixed(2)}</span>
        {image && (item.figure_todo
          ? <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">그림 확인 필요</span>
          : <span className="px-2 py-0.5 rounded-full bg-green-50 text-green-700">그림 확인함</span>)}
        <span className={"ml-auto font-semibold " + (item.verified ? "text-green-700" : "text-gray-500")}>{item.verified ? "공개" : "비공개"}</span>
      </div>

      <div className={showOrig ? "grid md:grid-cols-2 gap-4" : ""}>
        {draft ? (
          <div className="space-y-2">
            <label className="block text-xs text-gray-600">문제
              <textarea value={draft.question_text} onChange={(e) => set({ question_text: e.target.value })} rows={4} className={INPUT + " w-full mt-1"} />
            </label>
            {image && <img src={image.src} alt={image.alt} className="max-w-full max-h-72 bg-[#fff] border border-gray-200 rounded-lg p-2" />}
            {NUMS.map((n) => (
              <div key={n} className="flex items-center gap-2">
                <input type="radio" name={`ans-${item.id}`} checked={draft.answer === n} onChange={() => set({ answer: n })} aria-label={`${n}번을 정답으로`} />
                <input type="text" value={opt(draft, n)} onChange={(e) => set({ [`option_${n}`]: e.target.value })} aria-label={`보기 ${n}`} className={INPUT + " flex-1 min-w-0"} />
              </div>
            ))}
            <label className="block text-xs text-gray-600">풀이
              <textarea value={draft.explanation} onChange={(e) => set({ explanation: e.target.value })} rows={6} className={INPUT + " w-full mt-1"} />
            </label>
            <div className="flex gap-2 flex-wrap items-center">
              <select value={draft.concept_tag} onChange={(e) => set({ concept_tag: e.target.value })} aria-label="개념(과목 > 단원 > 주제)" className={INPUT + " flex-1 min-w-0"}>
                {!topics.some((t) => t.tag === draft.concept_tag) && <option value={draft.concept_tag}>(목록에 없음) {draft.concept_tag}</option>}
                {topicOpts.map((t) => <option key={t.id} value={t.tag}>{t.tag}</option>)}
              </select>
              <select value={draft.difficulty} onChange={(e) => set({ difficulty: e.target.value })} aria-label="난이도" className={INPUT}>
                {["하", "중", "상"].map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>
        ) : (
          <div className="space-y-2 min-w-0">
            <p className="text-sm text-gray-900 whitespace-pre-wrap break-words"><Bars text={text} /></p>
            {image && <img src={image.src} alt={image.alt} className="max-w-full max-h-72 bg-[#fff] border border-gray-200 rounded-lg p-2" />}
            <OptionList o={item} answer={item.answer} />
            <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3 whitespace-pre-wrap break-words"><Bars text={item.explanation} /></p>
          </div>
        )}
        {showOrig && (
          <div className="space-y-2 min-w-0 md:border-l md:border-gray-200 md:pl-4">
            <p className="text-xs font-semibold text-gray-500">원본 기출(관리자만)</p>
            {o ? (
              <>
                <p className="text-sm text-gray-700 whitespace-pre-wrap break-words"><Bars text={o.question_text} /></p>
                {o.image_url && <OrigImg src={o.image_url} alt="원본 그림" className="max-h-48" />}
                <OptionList o={o} answer={o.answer} />
              </>
            ) : <p className="text-sm text-gray-500">원본을 찾지 못했습니다</p>}
          </div>
        )}
      </div>

      {err && <p role="alert" className="text-sm text-red-700 break-words">{err}</p>}
      <div className="flex gap-2 flex-wrap">
        {draft ? (
          <>
            <button onClick={save} disabled={saving} className={BTN_MAIN}>{saving ? "저장 중..." : "저장"}</button>
            <button onClick={() => setDraft(null)} disabled={saving} className={BTN}>취소</button>
          </>
        ) : (
          <>
            <button onClick={() => onPublish(!item.verified)} disabled={busy} className={BTN}>{item.verified ? "비공개로" : "공개로"}</button>
            <button onClick={edit} className={BTN}>고치기</button>
            {image && <button onClick={() => figureCheck(item.figure_todo)} disabled={checking} className={BTN}>{checking ? "바꾸는 중..." : item.figure_todo ? "그림 확인함" : "그림 다시 확인"}</button>}
          </>
        )}
        <button onClick={() => setOwn(!showOrig)} aria-expanded={showOrig} className={BTN}>{showOrig ? "원본 접기" : "원본 보기"}</button>
      </div>
    </article>
  )
}

function OptionList({ o, answer }: { o: Opts; answer: number | null }) {
  return (
    <ul className="text-sm space-y-0.5">
      {NUMS.map((n) => (
        <li key={n} className={"break-words " + (n === answer ? "font-semibold text-green-700" : "text-gray-700")}>
          {MARKS[n - 1]} <OptCell text={opt(o, n)} />{n === answer ? " (정답)" : ""}
        </li>
      ))}
    </ul>
  )
}
