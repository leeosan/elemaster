import { NextRequest, NextResponse } from "next/server"
import { checkAdmin, getSessionUser, serviceClient, sessionClient } from "@/lib/supabase-server"
import { isPublicYear } from "@/lib/public-questions"

// AI 풀이·분석 (로그인한 회원만).
// 2026-12-18 보안 정리: 예전에는 로그인 확인이 없고 브라우저가 보낸 문제 글을 그대로 프롬프트에 넣어
// 누구나 사이트의 Anthropic 키로 아무 질문이나 보낼 수 있었다(+ 그 결과를 아무 문제의 풀이로 저장).
// 이제 문제 id 만 받아 DB 의 문제 글로 프롬프트를 만들고, 회원마다 횟수를 제한한다.
// 2026-12-18 사용자: 2019년 이후 문제는 관리자만 → 문제·저장 풀이를 로그인한 사람 권한(세션, DB RLS 적용)으로 읽고, 코드에서도 같은 기준으로 거른다.

const MAX_QUESTIONS = 100
const LIMIT_WINDOW_MS = 10 * 60 * 1000
const LIMIT_SINGLE = 30   // 10분에 새 풀이 생성 (저장된 풀이 돌려주기는 세지 않음)
const LIMIT_ANALYSIS = 5  // 10분에 전체·오답 분석

// 서버 인스턴스 하나 안에서의 횟수 (Vercel 은 인스턴스가 여럿일 수 있어 느슨한 상한)
const hits = new Map<string, number[]>()
function overLimit(key: string, max: number): boolean {
  const now = Date.now()
  const list = (hits.get(key) ?? []).filter(t => now - t < LIMIT_WINDOW_MS)
  if (list.length >= max) { hits.set(key, list); return true }
  list.push(now); hits.set(key, list)
  return false
}

const QUESTION_COLUMNS = "id, year, subject, question_text, option_1, option_2, option_3, option_4, answer"
type Q = { id: number; year: number; subject: string; question_text: string; option_1: string; option_2: string; option_3: string; option_4: string; answer: number }

// 공개 연도(PUBLIC_MAX_YEAR 까지)가 아닌 문제는 관리자에게만 남긴다. 모두 공개 문제면 관리자 확인을 하지 않는다.
async function visibleOnly(rows: Q[]): Promise<Q[]> {
  if (rows.every(r => isPublicYear(r.year))) return rows
  const { status } = await checkAdmin()
  return status === 200 ? rows : rows.filter(r => isPublicYear(r.year))
}

function toId(v: unknown): number | null {
  const n = typeof v === "string" ? Number(v) : v
  return typeof n === "number" && Number.isInteger(n) && n > 0 ? n : null
}

async function callClaude(prompt: string): Promise<string> {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY!,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }]
    })
  })
  const data = await res.json()
  return data.content?.[0]?.text || "분석 실패"
}

const BUSY = { result: "AI 분석 요청이 많습니다. 10분 뒤 다시 시도해주세요." }

export async function POST(req: NextRequest) {
  const user = await getSessionUser()
  if (!user) return NextResponse.json({ result: "로그인 후 이용할 수 있습니다." }, { status: 401 })

  try {
    const { questions, answers, mode, singleQuestion } = await req.json()
    const db = await sessionClient()

    if (mode === "single" && singleQuestion) {
      const id = toId(singleQuestion?.id)
      if (!id) return NextResponse.json({ result: "분석 실패" }, { status: 400 })

      // 문제를 먼저 읽어 볼 수 있는 문제인지 확인한 뒤 저장 풀이를 돌려준다
      const { data: found } = await db.from("questions").select(QUESTION_COLUMNS).eq("id", id).maybeSingle<Q>()
      const q = found ? (await visibleOnly([found]))[0] : undefined
      if (!q) return NextResponse.json({ result: "분석 실패" }, { status: 404 })

      const { data: cached } = await db.from("ai_explanations").select("content").eq("question_id", id).maybeSingle()
      if (cached?.content) return NextResponse.json({ result: cached.content })

      if (overLimit(`s:${user.id}`, LIMIT_SINGLE)) return NextResponse.json(BUSY, { status: 429 })

      const prompt = `당신은 전기기능사 자격증 전문 강사입니다.
다음 문제에 대해 설명해주세요:
[문제] ${q.question_text}
[과목] ${q.subject}
[보기]
1번: ${q.option_1}
2번: ${q.option_2}
3번: ${q.option_3}
4번: ${q.option_4}
[정답] ${q.answer}번: ${(q as unknown as Record<string, string>)["option_" + q.answer]}
다음 형식으로 깔끔하게 설명해주세요:
## 🧠 핵심 개념
이 문제의 핵심 개념 및 이론 설명
## ✅ 왜 이게 정답인가?
정답이 ${q.answer}번인 이유를 명확하게 설명
## 🔑 암기법
이 개념을 쉽게 기억할 수 있는 암기 요령`

      const text = await callClaude(prompt)
      if (text !== "분석 실패") {
        // DB 문제 글로 만든 풀이만 저장 (서버 키로 저장 → 나중에 RLS 를 관리자 쓰기로 좁혀도 이 저장은 그대로 됨)
        await serviceClient().from("ai_explanations").upsert({ question_id: q.id, content: text }, { onConflict: "question_id" })
      }
      return NextResponse.json({ result: text })
    }

    // 전체·오답 분석: 문제 id 만 믿고 글은 DB 에서 읽는다
    const list: unknown[] = Array.isArray(questions) ? questions.slice(0, MAX_QUESTIONS) : []
    const ids = list.map(x => toId((x as { id?: unknown })?.id))
    const validIds = [...new Set(ids.filter((x): x is number => x !== null))]
    if (validIds.length === 0) return NextResponse.json({ result: "분석 실패" }, { status: 400 })

    if (overLimit(`a:${user.id}`, LIMIT_ANALYSIS)) return NextResponse.json(BUSY, { status: 429 })

    const { data: rows } = await db.from("questions").select(QUESTION_COLUMNS).in("id", validIds)
    const byId = new Map((await visibleOnly((rows as Q[] | null) ?? [])).map(r => [r.id, r]))
    // 화면의 문제 순서(= answers 의 번호)를 지킨다
    const ordered = ids.map(id => (id ? byId.get(id) : undefined))
    const picked = ordered.filter((q): q is Q => !!q)
    const ans = (answers && typeof answers === "object") ? answers as Record<string, unknown> : {}
    const wrongQs = mode === "wrongOnly"
      ? picked
      : ordered.filter((q, i): q is Q => !!q && Number(ans[i]) !== q.answer)

    const prompt = `당신은 전기기능사 자격증 전문 강사입니다.
[${mode === "wrongOnly" ? "오답 노트 문제" : "전체 문제"}]
${picked.map((q, i) => `${i + 1}. [${q.subject}] ${q.question_text} (정답: ${q.answer}번)`).join("\n")}
[오답 문제]
${wrongQs.length === 0 ? "없음 (모두 정답!)" : wrongQs.map(q => `- [${q.subject}] ${q.question_text}`).join("\n")}
다음 형식으로 간단히 분석해주세요:
## 📊 취약 과목 분석
## 📚 핵심 학습 포인트 3가지
## 🔑 암기 요령
## 📅 다음 학습 권장`

    const text = await callClaude(prompt)
    return NextResponse.json({ result: text })
  } catch {
    return NextResponse.json({ result: "AI 분석 서비스가 일시적으로 이용 불가합니다. 잠시 후 다시 시도해주세요." }, { status: 500 })
  }
}
