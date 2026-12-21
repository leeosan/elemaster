import { NextRequest, NextResponse } from "next/server"
import type { SupabaseClient } from "@supabase/supabase-js"
import { checkAdmin, serviceClient } from "@/lib/supabase-server"

// 관리자 화면이 쓰는 읽기·쓰기 (관리자만, 서버에서 service role 로).
// 2026-12-18: 관리자 화면이 브라우저 Supabase 클라이언트로 표를 직접 읽고 쓰던 것을 이 한 경로로 옮겼다.
//  - 관리자 확인 = checkAdmin(): 로그인 세션 + DB is_admin() (admins 표)
//  - 할 수 있는 일은 아래 OPS 목록뿐(표·열 이름을 요청에서 받지 않음)
//  - 실패하면 { ok:false, error } 와 상태 코드를 돌려줘 화면이 "불러오는 중" 에 멈추지 않고 오류 글을 보인다

export const dynamic = "force-dynamic"
export const maxDuration = 60

type Db = SupabaseClient
type Args = Record<string, unknown>
type Row = Record<string, unknown>

class BadInput extends Error {}

const posInt = (v: unknown, name: string): number => {
  const n = Number(v)
  if (!Number.isInteger(n) || n <= 0) throw new BadInput(`${name} 값이 올바르지 않습니다`)
  return n
}

/** DB 오류를 화면에 보일 글로 (코드 함께). */
const dbFail = (what: string, e: { message?: string; code?: string } | null) =>
  new Error(`${what}: ${e?.message ?? "알 수 없는 오류"}${e?.code ? ` (${e.code})` : ""}`)

const FEEDBACK_LIMIT = 500   // 시뮬레이터 의견은 최근 500건까지 보임(전체 건수는 따로)
const QUESTION_LIST_COLS = "id, question_number, question_text, year, round, subject, is_deprecated, importance"
const QUESTION_EDIT_COLS = "id, question_text, option_1, option_2, option_3, option_4, answer, image_url"
const QUESTION_PATCH_KEYS = ["is_deprecated", "importance", "question_text", "option_1", "option_2", "option_3", "option_4", "answer", "image_url"] as const

/** 1000행씩 끝까지 (PostgREST 한 번 상한 1000). */
type Page = PromiseLike<{ data: unknown; error: { message?: string; code?: string } | null }>
async function allRows(what: string, page: (from: number, to: number) => Page): Promise<Row[]> {
  let out: Row[] = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await page(from, from + 999)
    if (error) throw dbFail(what, error)
    const rows = (data ?? []) as Row[]
    out = out.concat(rows)
    if (rows.length < 1000) return out
  }
}

const OPS: Record<string, (db: Db, a: Args) => Promise<unknown>> = {
  // 화면 들어올 때 관리자 확인만
  "me": async () => true,

  // ── 문제 설정
  "questions.list": (db) =>
    allRows("문제 목록 읽기", (f, to) => db.from("questions").select(QUESTION_LIST_COLS)
      .order("year", { ascending: false }).order("round").order("question_number").order("id").range(f, to)),

  "questions.get": async (db, a) => {
    const { data, error } = await db.from("questions").select(QUESTION_EDIT_COLS).eq("id", posInt(a.id, "문제 id")).maybeSingle()
    if (error) throw dbFail("문제 읽기", error)
    if (!data) throw new BadInput("없는 문제입니다")
    return data
  },

  "questions.update": async (db, a) => {
    const id = posInt(a.id, "문제 id")
    const patchIn = (a.patch ?? {}) as Row
    const patch: Row = {}
    for (const k of QUESTION_PATCH_KEYS) if (k in patchIn) patch[k] = patchIn[k]
    if (Object.keys(patch).length === 0) throw new BadInput("고칠 항목이 없습니다")
    if ("answer" in patch && ![1, 2, 3, 4].includes(Number(patch.answer))) throw new BadInput("정답은 1~4 입니다")
    if ("is_deprecated" in patch && typeof patch.is_deprecated !== "boolean") throw new BadInput("is_deprecated 값이 올바르지 않습니다")
    if ("image_url" in patch && !patch.image_url) patch.image_url = null
    const { data, error } = await db.from("questions").update(patch).eq("id", id).select("id")
    if (error) throw dbFail("문제 저장", error)
    if (!data || data.length === 0) throw new BadInput("없는 문제입니다(0건 저장)")
    return { id }
  },

  // ── 신고 관리
  "reports.pendingCount": async (db) => {
    const { count, error } = await db.from("question_reports").select("id", { count: "exact", head: true }).eq("status", "pending")
    if (error) throw dbFail("대기 신고 수 읽기", error)
    return count ?? 0
  },

  "reports.list": async (db, a) => {
    let q = db.from("question_reports").select("*").order("created_at", { ascending: false })
    if (a.filter !== "all") q = q.eq("status", "pending")
    const { data: reports, error } = await q
    if (error) throw dbFail("신고 목록 읽기", error)
    const list = (reports ?? []) as Row[]
    const ids = [...new Set(list.map((r) => r.question_id as number))]
    if (ids.length === 0) return []
    const { data: qs, error: qErr } = await db.from("questions")
      .select("id, year, round, question_number, question_text, option_1, option_2, option_3, option_4, answer, image_url")
      .in("id", ids)
    if (qErr) throw dbFail("신고된 문제 읽기", qErr)
    const qMap = new Map(((qs ?? []) as Row[]).map((r) => [r.id, r]))
    return list.map((r) => ({ ...r, question: qMap.get(r.question_id) }))
  },

  "reports.update": async (db, a) => {
    const id = posInt(a.id, "신고 id")
    if (a.status !== "resolved" && a.status !== "rejected") throw new BadInput("처리 상태가 올바르지 않습니다")
    const note = typeof a.note === "string" && a.note.trim() ? a.note.trim().slice(0, 500) : null
    const { data, error } = await db.from("question_reports")
      .update({ status: a.status, admin_note: note, resolved_at: new Date().toISOString() })
      .eq("id", id).select("id")
    if (error) throw dbFail("신고 처리", error)
    if (!data || data.length === 0) throw new BadInput("없는 신고입니다(0건 처리)")
    return { id }
  },

  // ── AI 풀이 (ai_explanations)
  "aiExplanation.get": async (db, a) => {
    const { data, error } = await db.from("ai_explanations").select("content").eq("question_id", posInt(a.questionId, "문제 id")).maybeSingle()
    if (error) throw dbFail("AI 풀이 읽기", error)
    return { content: (data?.content as string | undefined) ?? "" }
  },

  "aiExplanation.save": async (db, a) => {
    const questionId = posInt(a.questionId, "문제 id")
    const content = typeof a.content === "string" ? a.content.trim() : ""
    if (!content) throw new BadInput("풀이 내용을 입력해주세요")
    const { error } = await db.from("ai_explanations")
      .upsert({ question_id: questionId, content, created_at: new Date().toISOString() }, { onConflict: "question_id" })
    if (error) throw dbFail("AI 풀이 저장", error)
    return { questionId }
  },

  "aiExplanation.delete": async (db, a) => {
    const { error } = await db.from("ai_explanations").delete().eq("question_id", posInt(a.questionId, "문제 id"))
    if (error) throw dbFail("AI 풀이 삭제", error)
    return true
  },

  // ── AI 추천 관리 (ai_exams)
  "aiSets.list": async (db) => {
    const rows = await allRows("세트 목록 읽기", (f, to) => db.from("ai_exams").select("set_number").order("set_number").order("id").range(f, to))
    const cnt = new Map<number, number>()
    for (const r of rows) cnt.set(r.set_number as number, (cnt.get(r.set_number as number) ?? 0) + 1)
    return [...cnt.entries()].sort((x, y) => x[0] - y[0]).map(([set, n]) => ({ set, cnt: n }))
  },

  "aiSets.questions": async (db, a) => {
    const { data: rows, error } = await db.from("ai_exams").select("question_id, question_order").eq("set_number", posInt(a.set, "세트 번호")).order("question_order")
    if (error) throw dbFail("세트 읽기", error)
    const ids = ((rows ?? []) as Row[]).map((r) => r.question_id as number)
    if (ids.length === 0) return []
    const { data: qs, error: qErr } = await db.from("questions").select(QUESTION_LIST_COLS).in("id", ids)
    if (qErr) throw dbFail("세트 문제 읽기", qErr)
    const qMap = new Map(((qs ?? []) as Row[]).map((q) => [q.id as number, q]))
    return ids.map((id) => qMap.get(id)).filter(Boolean)
  },

  "aiSets.delete": async (db, a) => {
    const { error } = await db.from("ai_exams").delete().eq("set_number", posInt(a.set, "세트 번호"))
    if (error) throw dbFail("세트 삭제", error)
    return true
  },

  // 예전 화면과 같은 규칙(10세트 × 과목별 문제 수, 과목마다 앞 cnt×10 문제에서 무작위)으로 다시 만든다.
  // 새 세트를 먼저 넣은 뒤 예전 행을 지운다(중간에 실패해도 세트가 비지 않게).
  "aiSets.regenerate": async (db) => {
    const subjects = [
      { name: "전기이론", cnt: 12 }, { name: "전기기기", cnt: 15 },
      { name: "전력전자", cnt: 7 }, { name: "전기설비", cnt: 11 },
      { name: "송배전공학", cnt: 5 }, { name: "디지털공학", cnt: 4 },
      { name: "공업경영", cnt: 6 },
    ]
    const pool = new Map<string, number[]>()
    for (const s of subjects) {
      const { data, error } = await db.from("questions").select("id").eq("subject", s.name).limit(s.cnt * 10)
      if (error) throw dbFail(`${s.name} 문제 읽기`, error)
      pool.set(s.name, ((data ?? []) as Row[]).map((r) => r.id as number))
    }
    const { data: last, error: lastErr } = await db.from("ai_exams").select("id").order("id", { ascending: false }).limit(1)
    if (lastErr) throw dbFail("예전 세트 확인", lastErr)
    const oldMaxId = (last?.[0]?.id as number | undefined) ?? null

    const rows: { set_number: number; question_id: number; question_order: number }[] = []
    for (let set = 1; set <= 10; set++) {
      let order = 1
      for (const s of subjects) {
        const picked = [...(pool.get(s.name) ?? [])].sort(() => Math.random() - 0.5).slice(0, s.cnt)
        for (const id of picked) rows.push({ set_number: set, question_id: id, question_order: order++ })
      }
    }
    if (rows.length === 0) throw new BadInput("넣을 문제가 없습니다")
    const { error: insErr } = await db.from("ai_exams").insert(rows)
    if (insErr) throw dbFail("새 세트 넣기", insErr)
    if (oldMaxId !== null) {
      const { error: delErr } = await db.from("ai_exams").delete().lte("id", oldMaxId)
      if (delErr) throw dbFail("예전 세트 지우기(새 세트는 들어감)", delErr)
    }
    return { inserted: rows.length }
  },

  // ── 빈출 분석
  "topics.list": async (db, a) => {
    const subject = typeof a.subject === "string" ? a.subject.slice(0, 20) : ""
    const { data, error } = await db.from("top_frequent_topics")
      .select("id, subject, chapter, topic, frequency, importance, last_year")
      .eq("subject", subject).order("frequency", { ascending: false }).limit(30)
    if (error) throw dbFail("빈출 주제 읽기", error)
    return data ?? []
  },

  "topics.questions": async (db, a) => {
    const { data: links, error } = await db.from("question_topics").select("question_id, relevance")
      .eq("topic_id", posInt(a.topicId, "주제 id")).order("relevance", { ascending: false }).limit(15)
    if (error) throw dbFail("주제 문제 목록 읽기", error)
    const list = (links ?? []) as Row[]
    if (list.length === 0) return []
    const ids = list.map((r) => r.question_id as number)
    const { data: qs, error: qErr } = await db.from("questions")
      .select("id, year, round, question_number, question_text, subject, option_1, option_2, option_3, option_4, answer, explanation").in("id", ids)
    if (qErr) throw dbFail("주제 문제 읽기", qErr)
    const { data: ai, error: aiErr } = await db.from("ai_explanations").select("question_id, content").in("question_id", ids)
    if (aiErr) throw dbFail("AI 풀이 읽기", aiErr)
    const aiMap = new Map(((ai ?? []) as Row[]).map((e) => [e.question_id, e.content]))
    const qMap = new Map(((qs ?? []) as Row[]).map((q) => {
      const r: Row = { ...q }
      if (!r.explanation && aiMap.has(r.id)) { r.explanation = aiMap.get(r.id); r.explanation_source = "ai" }
      else if (r.explanation) r.explanation_source = "original"
      return [r.id, r]
    }))
    return list.map((l) => ({ relevance: l.relevance, questions: qMap.get(l.question_id) })).filter((r) => r.questions)
  },

  // ── 시뮬레이터 의견 (데모 /simulator 의 [의견 보내기], 2026-12-21). 읽기만(지우기 없음).
  // sim_feedback 은 RLS 켬·정책 없음 = 서버 키로만 읽힘. 보낸 사람 이메일은 회원 관리와 같은 admin_users_view 에서.
  "feedback.list": async (db) => {
    const { data, error, count } = await db.from("sim_feedback")
      .select("id, user_id, build, message, screen, sim_opened, user_agent, created_at", { count: "exact" })
      .order("created_at", { ascending: false }).order("id", { ascending: false })
      .limit(FEEDBACK_LIMIT)
    if (error) throw dbFail("시뮬레이터 의견 읽기", error)
    const list = (data ?? []) as Row[]
    const ids = [...new Set(list.map((r) => r.user_id).filter((v): v is string => typeof v === "string"))]
    const emails = new Map<string, string>()
    for (let i = 0; i < ids.length; i += 100) {   // 주소 길이 때문에 100명씩
      const { data: us, error: uErr } = await db.from("admin_users_view").select("id, email").in("id", ids.slice(i, i + 100))
      if (uErr) throw dbFail("보낸 사람 이메일 읽기", uErr)
      for (const u of (us ?? []) as Row[]) if (typeof u.email === "string") emails.set(String(u.id), u.email)
    }
    const rows = list.map((r) => ({ ...r, email: typeof r.user_id === "string" ? emails.get(r.user_id) ?? null : null }))
    return { total: count ?? rows.length, rows }
  },

  // ── 게시판 관리
  "posts.list": async (db) => {
    const { data, error } = await db.from("posts").select("*").order("created_at", { ascending: false })
    if (error) throw dbFail("게시글 읽기", error)
    return data ?? []
  },

  // 글을 지우면 그 글의 댓글·추천도 같이 지운다(남은 댓글이 글 없이 떠돌지 않게).
  "posts.delete": async (db, a) => {
    const id = posInt(a.id, "글 id")
    for (const t of ["comments", "post_likes"]) {
      const { error } = await db.from(t).delete().eq("post_id", id)
      if (error) throw dbFail(`${t === "comments" ? "댓글" : "추천"} 지우기`, error)
    }
    const { data, error } = await db.from("posts").delete().eq("id", id).select("id")
    if (error) throw dbFail("글 지우기", error)
    if (!data || data.length === 0) throw new BadInput("없는 글입니다(0건 삭제)")
    return true
  },
}

const json = (body: unknown, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })

export async function POST(req: NextRequest) {
  const { user, status } = await checkAdmin()
  if (!user) return json({ ok: false, error: status === 401 ? "로그인이 필요합니다" : "권한 없음" }, status)

  let op: unknown, args: unknown
  try { ({ op, args } = await req.json()) } catch { return json({ ok: false, error: "요청 형식 오류" }, 400) }
  const run = typeof op === "string" && Object.prototype.hasOwnProperty.call(OPS, op) ? OPS[op] : null
  if (!run) return json({ ok: false, error: "모르는 작업" }, 400)

  try {
    const data = await run(serviceClient(), (args ?? {}) as Args)
    return json({ ok: true, data })
  } catch (e) {
    if (e instanceof BadInput) return json({ ok: false, error: e.message }, 400)
    console.error("[admin/op]", op, e)
    return json({ ok: false, error: e instanceof Error ? e.message : "서버 오류" }, 500)
  }
}
