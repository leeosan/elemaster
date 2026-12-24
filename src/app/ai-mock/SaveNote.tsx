"use client"
import { useEffect, useState } from "react"
import type { AiQuestion } from "@/lib/ai-cbt"
import type { Answers } from "@/app/ai-cbt/AiCbt"

// 결과 화면에 붙는 저장 알림. 화면에 나올 때 한 번 보내고, 실패하면 다시 보낼 수 있다(풀이 번호가 같아 두 번 저장되지 않음).
type State = "saving" | "none" | "off" | { error: string; retry: boolean } | { right: number; wrong: number }

async function save(body: string): Promise<State> {
  try {
    const r = await fetch("/api/ai-mock", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true })
    const d = await r.json().catch(() => null)
    if (r.status === 401) return { error: "로그인이 풀려 저장하지 못했습니다. 다른 창에서 로그인한 뒤 다시 눌러 주세요.", retry: true }
    if (!r.ok || !d) return { error: "점수와 오답을 저장하지 못했습니다.", retry: r.status >= 500 }
    return d.saved ? { right: d.right, wrong: d.wrong } : "off"
  } catch {
    return { error: "서버에 연결하지 못해 저장하지 못했습니다.", retry: true }
  }
}

export default function SaveNote({ set, questions, answers }: { set: number | null; questions: AiQuestion[]; answers: Answers }) {
  const [body] = useState(() => {
    const picked = questions.flatMap((q, i) => (answers[i] ? [[q.id, answers[i]]] : []))
    return picked.length ? JSON.stringify({ attempt: crypto.randomUUID(), set, answers: picked }) : null
  })
  const [state, setState] = useState<State>(body ? "saving" : "none")
  useEffect(() => { if (body) save(body).then(setState) }, [body])

  const text = state === "saving" ? "저장하는 중..."
    : state === "none" ? "푼 문제가 없어 저장하지 않았습니다."
    : state === "off" ? "점수와 오답 저장은 아직 준비 중입니다."
    : "error" in state ? state.error
    : set === null ? `저장했습니다. 맞힌 ${state.right}문제는 오답에서 뺐습니다.`
    : `점수를 저장했습니다. ${state.wrong > 0 ? `틀린 ${state.wrong}문제는 오답 다시 풀기에 넣었습니다.` : "틀린 문제가 없습니다."}`
  const failed = typeof state === "object" && "error" in state
  return (
    <p role="status" className={"mt-3 text-[14px] " + (failed ? "text-red-700" : "text-muted")}>
      {text}
      {failed && state.retry && body && <button onClick={() => { setState("saving"); save(body).then(setState) }} className="ml-2 underline font-semibold">다시 저장</button>}
    </p>
  )
}
