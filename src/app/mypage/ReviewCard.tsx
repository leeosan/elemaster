"use client"
import { useState } from "react"
import { createClient } from "@/lib/supabase"
import TryQuestion from "@/app/components/TryQuestion"
import PrincipleLink from "@/app/components/PrincipleLink"
import { DAILY, REVIEW_DAYS, dueStage, leftToday } from "@/lib/review-due"

// "다시 풀어 볼까요?" (2027-01-02 lee): 틀린 지 3일, 7일이 지난 문제를 여기서 바로 다시 푼다. 알림·메일은 없다.
//  - 오답 목록(wrong_answers)을 그대로 쓴다. 건너뛴 문제(내 답 없음)는 묻지 않는다. 최근에 틀린 것부터 한 번에 5문제, 하루에 10문제까지(review-due.ts 의 DAILY).
//  - 답한 때는 reviewed_at 에 적는다. 회원 기록이라 다른 기기에서 또 묻지 않는다.
const AT_ONCE = 5
type Row = {
  id: number; question_id: number; my_answer: number | null; solved_at: string; reviewed_at?: string | null
  questions: { subject: string; round: number; is_deprecated: boolean | null; question_text: string; image_url: string | null; option_1: string; option_2: string; option_3: string; option_4: string; answer: number; explanation: string | null }
}
type Patch = { reviewed_at: string; my_answer?: number; solved_at?: string }
type Props = { rows: Row[]; onSaved: (id: number, patch: Patch) => void; onDelete: (id: number) => Promise<void> }
type Item = { row: Row; stage: number }

function dueItems(rows: Row[]): Item[] {
  return rows.filter((r) => r.my_answer !== null && !r.questions.is_deprecated)
    .map((row) => ({ row, stage: dueStage(row) })).filter((x) => x.stage > 0)
}
/** 오늘 물을 것(하루 몫까지)과 다음 날로 넘어가는 수 */
function today(rows: Row[]) {
  const due = dueItems(rows), ask = due.slice(0, leftToday(rows))
  return { ask, later: due.length - ask.length }
}

export default function ReviewCard({ rows, onSaved, onDelete }: Props) {
  const [{ ask, later }, setPlan] = useState(() => today(rows))      // 푸는 동안 차례가 바뀌지 않게 처음에 정해 둔다
  const [notes, setNotes] = useState<Record<number, string>>({})   // 저장된 풀이(오늘 몫 모두)
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState(0)
  const [result, setResult] = useState<"right" | "wrong" | null>(null)
  const [unsaved, setUnsaved] = useState(false)
  const [deleted, setDeleted] = useState(false)
  const items = ask.slice(0, AT_ONCE), item = items[at]
  if (ask.length + later === 0) return null

  const start = async () => {
    setOpen(true)
    const { data } = await createClient().from("ai_explanations").select("question_id, content").in("question_id", ask.map((x) => x.row.question_id))
    setNotes(Object.fromEntries((data ?? []).map((r) => [r.question_id, r.content])))
  }
  const answer = async (choice: number, right: boolean) => {
    const { row } = item
    setResult(right ? "right" : "wrong")
    const now = new Date().toISOString(), patch: Patch = right ? { reviewed_at: now } : { reviewed_at: now, my_answer: choice, solved_at: now }
    const { error } = await createClient().from("wrong_answers").update(right ? patch : { ...patch, correct_answer: row.questions.answer }).eq("id", row.id)
    if (error) setUnsaved(true); else onSaved(row.id, patch)
  }
  const next = () => { setResult(null); setUnsaved(false); setDeleted(false); setAt(at + 1) }
  const more = () => { setPlan(today(rows)); next(); setAt(0) }
  const BTN = "min-h-11 rounded border border-wood px-4 text-[15px] font-semibold hover:bg-board", MAIN = "min-h-11 rounded bg-wood px-4 text-[15px] font-semibold text-onwood hover:brightness-125"

  return (
    <section className="bg-white rounded-xl shadow p-5 mb-6 text-[15px]" aria-label="다시 풀어 볼까요?">
      <h2 className="text-[17px] font-bold">다시 풀어 볼까요?</h2>
      {ask.length === 0 ? (
        <p className="mt-1 leading-relaxed">오늘 몫 {DAILY}문제를 모두 풀었습니다. 남은 {later}문제는 내일부터 이어서 묻겠습니다.</p>
      ) : !open ? (
        <>
          <p className="mt-1 leading-relaxed">틀린 지 {REVIEW_DAYS.join("일, ")}일이 지난 문제입니다. 오늘은 <b>{ask.length}개</b>를 풀어 보세요.{later > 0 && ` 하루에 ${DAILY}개까지만 묻고, 남은 ${later}개는 다음 날로 넘깁니다.`}</p>
          <button type="button" onClick={start} className={`mt-3 ${MAIN}`}>다시 풀기</button>
        </>
      ) : item ? (
        <div className="mt-2">
          <TryQuestion key={item.row.id} source={`${at + 1}/${items.length} · 제${item.row.questions.round}회 ${item.row.questions.subject} · ${item.stage === 1 ? `${REVIEW_DAYS[0]}일` : `${REVIEW_DAYS[1]}일`} 지남`} onAnswer={answer}
            q={{ text: item.row.questions.question_text, image: item.row.questions.image_url, answer: item.row.questions.answer, explanation: notes[item.row.question_id] ?? item.row.questions.explanation,
              options: [item.row.questions.option_1, item.row.questions.option_2, item.row.questions.option_3, item.row.questions.option_4] }}>
            <PrincipleLink questionId={item.row.question_id} wrong={result !== "right"} className="mt-3" />
            <p role="status" className="mt-3 leading-relaxed">
              {result === "right" && !unsaved && (item.stage === 1 ? `틀린 지 ${REVIEW_DAYS[1]}일이 되면 한 번 더 묻겠습니다.` : deleted ? "오답 목록에서 지웠습니다." : "이제 다시 묻지 않습니다. 아는 문제면 오답 목록에서 지워도 됩니다.")}
              {result === "wrong" && !unsaved && `${REVIEW_DAYS[0]}일 뒤에 다시 묻겠습니다.`}
              {unsaved && "결과를 저장하지 못했습니다. 다음에 다시 묻겠습니다."}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={next} className={MAIN}>{at < items.length - 1 ? "다음 문제" : "마치기"}</button>
              {result === "right" && !unsaved && item.stage === 2 && !deleted && <button type="button" onClick={async () => { await onDelete(item.row.id); setDeleted(true) }} className={BTN}>오답 목록에서 지우기</button>}
            </div>
          </TryQuestion>
        </div>
      ) : (
        <>
          <p className="mt-1 leading-relaxed">{items.length}문제를 다시 풀었습니다.</p>
          {ask.length > items.length && <button type="button" onClick={more} className={`mt-3 ${BTN}`}>오늘 남은 {ask.length - items.length}문제 이어서 보기</button>}
        </>
      )}
    </section>
  )
}
