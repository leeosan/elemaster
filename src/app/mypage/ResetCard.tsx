"use client"
import { useState } from "react"
import { createClient } from "@/lib/supabase"
import { RESET_ITEMS, countMine, itemCount, resetMine, type Counts, type ResetKey } from "@/lib/learning-reset"

// 나의 학습 맨 아래 "학습 기록 초기화" 칸 (2026-12-30). [전체 초기화] 를 누르면 항목별 내 기록 수를 세어 보여 주고(처음엔 모두 고름),
// "초기화" 를 입력해야 [선택한 기록 지우기] 가 눌린다. 지운 뒤 onDone 으로 위 숫자·목록을 다시 읽는다. 지우는 규칙 = src/lib/learning-reset.ts.
const WORD = "초기화"
const ALL = RESET_ITEMS.map((i) => i.key)
const n = (v: number | null | undefined) => (v === null || v === undefined ? "?" : String(v))
const describe = (c: Counts, key: ResetKey) =>
  key === "wrong" ? `${n(c.wrong_answers)}문제`
  : key === "bookmark" ? `${n(c.bookmarks)}개`
  : key === "log" ? `${n(c.study_logs)}일`
  : `점수 ${n(c.ai_mock_results)}회 · 오답 ${n(c.ai_mock_wrong)}문제`
const label = (key: ResetKey) => RESET_ITEMS.find((i) => i.key === key)!.label

export default function ResetCard({ uid, onDone }: { uid: string; onDone: () => void }) {
  const [open, setOpen] = useState(false)
  const [counts, setCounts] = useState<Counts | null>(null)
  const [pick, setPick] = useState<Set<ResetKey>>(new Set(ALL))
  const [typed, setTyped] = useState("")
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const show = async () => {
    setOpen(true); setMsg(null); setTyped(""); setCounts(null); setPick(new Set(ALL))
    try { setCounts(await countMine(createClient(), uid)) } catch { setCounts({}) }
  }
  const toggle = (key: ResetKey) => setPick((p) => { const s = new Set(p); if (s.has(key)) s.delete(key); else s.add(key); return s })
  const total = counts ? [...pick].reduce((s, k) => s + itemCount(counts, k), 0) : 0
  const ready = !busy && counts !== null && total > 0 && typed.trim() === WORD

  const run = async () => {
    if (!ready) return
    setBusy(true)
    try {
      const keys = ALL.filter((k) => pick.has(k))
      const r = await resetMine(createClient(), uid, keys)
      const done = keys.map((k) => `${label(k)} ${r.deleted[k]}`).join(" · ")
      setMsg(r.failed.length === 0
        ? { ok: true, text: `지웠습니다: ${done}` }
        : { ok: false, text: `다 지우지 못했습니다: ${r.failed.map((k) => label(k) + (r.left[k] > 0 ? ` ${r.left[k]}개 남음` : "")).join(", ")}. 잠시 뒤 다시 해 보세요. (지운 것: ${done})` })
      setOpen(false)
      onDone()
    } catch {
      setMsg({ ok: false, text: "지우지 못했습니다. 로그인 상태를 확인한 뒤 다시 해 보세요." })
    }
    setBusy(false)
  }

  return (
    <section className="bg-white rounded-xl shadow p-5 mt-6" aria-labelledby="reset-title">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[12rem]">
          <h2 id="reset-title" className="font-bold text-gray-700 text-sm">학습 기록 초기화</h2>
          <p className="mt-1 text-xs text-gray-500">처음부터 다시 공부하고 싶을 때 이 화면의 기록을 지웁니다. 지운 기록은 되돌릴 수 없습니다.</p>
        </div>
        {!open && (
          <button onClick={show} className="text-sm border border-red-300 text-red-600 px-4 py-2.5 rounded-lg hover:bg-red-50">전체 초기화</button>
        )}
      </div>
      {msg && <p role="status" className={`mt-3 text-sm rounded-lg px-3 py-2 ${msg.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{msg.text}</p>}
      {open && (
        <div className="mt-4 border-t border-gray-200 pt-4">
          <p className="text-sm font-semibold text-gray-700">지울 기록 (처음엔 모두 골라져 있습니다)</p>
          <ul className="mt-2 flex flex-col gap-2">
            {RESET_ITEMS.map((i) => (
              <li key={i.key}>
                <label className="flex items-start gap-2 text-sm text-gray-700 cursor-pointer">
                  <input type="checkbox" checked={pick.has(i.key)} onChange={() => toggle(i.key)} disabled={busy} className="mt-1 h-4 w-4 accent-red-600" />
                  <span>
                    <b>{i.label}</b> <span className="text-gray-600">{counts ? describe(counts, i.key) : "세는 중..."}</span>
                    <span className="block text-xs text-gray-500">{i.note}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-gray-500">게시글·댓글·메모, 필답 맞음·틀림 표시, 필수개념 복습 기록은 지우지 않습니다.</p>
          {counts !== null && total === 0 && <p className="mt-2 text-sm text-gray-600">고른 항목에 지울 기록이 없습니다.</p>}
          <label className="mt-3 block text-sm text-gray-700">
            확인을 위해 <b>{WORD}</b> 를 입력하세요
            <input value={typed} onChange={(e) => setTyped(e.target.value)} disabled={busy} placeholder={WORD} autoComplete="off"
              className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" />
          </label>
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <button onClick={() => setOpen(false)} disabled={busy} className="text-sm px-4 py-2.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50">취소</button>
            <button onClick={run} disabled={!ready} className="text-sm px-4 py-2.5 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-40 disabled:hover:bg-red-600">
              {busy ? "지우는 중..." : "선택한 기록 지우기"}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
