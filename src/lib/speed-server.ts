// 60초 스피드 퀴즈 서버 (2026-12-27). /api/quiz/speed 에서만, service role 로 부른다.
//  - 한 판의 문제 번호와 시작한 때를 서명한 표(ticket)로 내려 주고, 끝나면 그 표와 고른 번호를 받아 서버가 채점한다.
//    정답은 화면이 바로 알려 줘야 해서 문제와 같이 내려간다. 그래서 순위는 재미로 보는 것이고, 막는 것은 점수 지어내기·시간 늘리기다.
//  - 순위 = 회원마다 이번 주(월요일 0시, 한국 시각부터) 가장 높은 점수 한 줄. 표 speed_scores 는 서버 키만 읽고 쓴다.
import { createHmac, timingSafeEqual } from "node:crypto"
import type { SupabaseClient, User } from "@supabase/supabase-js"
import { tableMissing } from "@/lib/quiz-records"
import { QUIZ_COLS, TAGS } from "@/lib/quiz-server"
import { shuffle } from "@/lib/random-exam"
import { COUNTDOWN_MS, DECK, EMPTY, PLAY_MS, RANK_SIZE, RIGHT_MS, isSpeedy, maskName, next, weekStart, type Ranking, type SpeedQuestion, type Tally } from "@/lib/speed-quiz"

const PAGE = 1000, CACHE_MS = 10 * 60 * 1000, GRACE_MS = 12_000

let cache: { at: number; pool: SpeedQuestion[] } | null = null
/** 스피드 퀴즈에 쓸 공개 문제 모두(10분 동안 기억) */
async function loadPool(db: SupabaseClient): Promise<SpeedQuestion[]> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.pool
  const pool: SpeedQuestion[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db.from("ai_exams_v2").select(QUIZ_COLS).in("generated_by", TAGS).eq("verified", true).order("id").range(from, from + PAGE - 1)
    if (error) throw new Error(error.message)
    pool.push(...((data ?? []) as SpeedQuestion[]).filter(isSpeedy))
    if ((data ?? []).length < PAGE) break
  }
  cache = { at: Date.now(), pool }
  return pool
}

const sign = (body: string) => createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY!).update("speed-quiz:" + body).digest()

export async function newGame(db: SupabaseClient): Promise<{ ticket: string; questions: SpeedQuestion[] }> {
  const questions = shuffle(await loadPool(db)).slice(0, DECK)
  const body = `${Date.now()}.${questions.map((q) => q.id).join("-")}`
  return { ticket: `${body}.${sign(body).toString("base64url")}`, questions }
}

/** 서명이 맞으면 시작한 때와 문제 번호, 아니면 null */
export function readTicket(ticket: unknown): { at: number; ids: number[] } | null {
  if (typeof ticket !== "string" || ticket.length > 1000) return null
  const p = ticket.split(".")
  if (p.length !== 3) return null
  const got = Buffer.from(p[2], "base64url"), want = sign(`${p[0]}.${p[1]}`)
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null
  return { at: Number(p[0]), ids: p[1].split("-").map(Number) }
}

/** 고른 번호(푼 차례대로)를 채점한다. 한 판이라고 볼 수 없으면 까닭을 돌려준다. */
export async function gradeGame(db: SupabaseClient, input: unknown, now = Date.now()): Promise<{ tally: Tally } | { status: number; error: string }> {
  const b = (input && typeof input === "object" ? input : {}) as { ticket?: unknown; answers?: unknown }
  const t = readTicket(b.ticket), a = b.answers
  if (!t || !Array.isArray(a) || a.length > t.ids.length || !a.every((n) => Number.isInteger(n) && n >= 1 && n <= 4)) return { status: 400, error: "보낸 기록의 모양이 올바르지 않습니다" }
  const spent = now - t.at, done = a.length === t.ids.length
  if (spent > COUNTDOWN_MS + PLAY_MS + GRACE_MS) return { status: 409, error: "끝난 지 오래되어 순위에 올리지 못했습니다" }
  if (spent < (done ? a.length * RIGHT_MS : PLAY_MS)) return { status: 409, error: "아직 끝나지 않은 판입니다" }
  const { data, error } = await db.from("ai_exams_v2").select("id, answer").in("id", t.ids)
  if (error) throw new Error(error.message)
  const right = new Map((data ?? []).map((q) => [q.id as number, q.answer as number]))
  return { tally: a.reduce<Tally>((s, n, i) => next(s, right.get(t.ids[i]) === n), EMPTY) }
}

/** 이번 주 내 기록보다 높으면 적는다. 표가 아직 없으면 넘어간다. */
export async function saveScore(db: SupabaseClient, user: User, t: Tally, now = Date.now()): Promise<void> {
  const week = weekStart(now)
  const { data: old, error } = await db.from("speed_scores").select("score").eq("week", week).eq("user_id", user.id).maybeSingle()
  if (error) { if (tableMissing(error)) return; throw new Error(error.message) }
  if (t.score === 0 || (old && old.score >= t.score)) return
  const { error: e } = await db.from("speed_scores").upsert({
    week, user_id: user.id, name: maskName(user.user_metadata?.name ?? user.email), score: t.score, correct: t.correct, best_combo: t.best, played_at: new Date(now).toISOString(),
  }, { onConflict: "week,user_id" })
  if (e) throw new Error(e.message)
}

/** 이번 주 순위. 같은 점수면 먼저 낸 사람이 위. */
export async function readRanking(db: SupabaseClient, uid: string | null, now = Date.now()): Promise<Ranking> {
  const none: Ranking = { available: false, loggedIn: uid !== null, top: [], mine: null }
  const { data, error } = await db.from("speed_scores").select("user_id, name, score, correct").eq("week", weekStart(now))
    .order("score", { ascending: false }).order("played_at").limit(PAGE)
  if (error) { if (!tableMissing(error)) console.error("[quiz/speed 순위]", error); return none }
  const rows = data ?? [], at = rows.findIndex((r) => r.user_id === uid)
  return {
    ...none, available: true, mine: at < 0 ? null : { rank: at + 1, score: rows[at].score },
    top: rows.slice(0, RANK_SIZE).map((r) => ({ name: r.name, score: r.score, correct: r.correct, me: r.user_id === uid })),
  }
}
