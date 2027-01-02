// 60초 스피드 퀴즈 (2026-12-27): 규칙. 화면·서버·시험이 같이 쓰는 순수 함수(DB 를 부르지 않는다).
//  - 문제 = 빈출 퀴즈와 같은 공개한 새 문제 가운데 빨리 읽히는 것만(isSpeedy).
//  - 점수는 화면이 바로 보여 주고, 순위에 올릴 때는 서버가 고른 번호로 다시 계산한다.

export const PLAY_MS = 60_000
export const COUNTDOWN_MS = 3_000
export const DECK = 40                // 한 판에 내려 주는 문제 수(60초에 다 풀 수 없을 만큼)
export const RIGHT_MS = 450           // 맞힌 뒤 다음 문제까지
export const WRONG_MS = 1_500         // 틀린 뒤 정답을 보여 주는 시간
export const RIGHT_POINTS = 100
export const COMBO_POINTS = 20        // 연달아 맞힐 때마다 더해지는 점수
export const MAX_COMBO_BONUS = 100
export const WRONG_POINTS = 50        // 찍기만 하면 손해가 되게 깎는다(0점 아래로는 안 내려감)
export const MAX_TEXT = 80, MAX_OPTION = 30
export const RANK_SIZE = 10

export type SpeedQuestion = {
  id: number; subject: string; concept_tag: string; question_text: string
  option_1: string; option_2: string; option_3: string; option_4: string; answer: number; explanation: string
}
export type RankRow = { name: string; score: number; correct: number; me: boolean }
/** available false = 순위 표가 아직 없음(docs/db/2026-12-27-speed-scores.sql 실행 전) */
export type Ranking = { available: boolean; loggedIn: boolean; top: RankRow[]; mine: { rank: number; score: number } | null }

export const optionsOf = (q: SpeedQuestion) => [q.option_1, q.option_2, q.option_3, q.option_4]

const NUMERIC = /^[-−+약 ]*\d/
/** 몇 초 안에 읽고 고를 수 있는 문제: 그림 없음, 짧은 글·보기, 숫자를 넣어 셈하는 문제 아님 */
export function isSpeedy(q: SpeedQuestion): boolean {
  const opts = optionsOf(q)
  if ([q.question_text, ...opts].some((t) => t.includes("!["))) return false
  if (q.question_text.length > MAX_TEXT || opts.some((o) => o.length > MAX_OPTION)) return false
  return !(/\d/.test(q.question_text) && opts.every((o) => NUMERIC.test(o)))
}

export type Tally = { score: number; correct: number; wrong: number; combo: number; best: number }
export const EMPTY: Tally = { score: 0, correct: 0, wrong: 0, combo: 0, best: 0 }

/** 한 문제를 푼 뒤의 점수 */
export function next(t: Tally, right: boolean): Tally {
  if (!right) return { ...t, score: Math.max(0, t.score - WRONG_POINTS), wrong: t.wrong + 1, combo: 0 }
  const combo = t.combo + 1
  return { ...t, score: t.score + RIGHT_POINTS + Math.min(MAX_COMBO_BONUS, (combo - 1) * COMBO_POINTS), correct: t.correct + 1, combo, best: Math.max(t.best, combo) }
}

const DAY = 86_400_000, KST = 9 * 3_600_000
/** 그 때가 든 주의 월요일(한국 시각), "YYYY-MM-DD" */
export function weekStart(now: number): string {
  const d = new Date(now + KST), back = (d.getUTCDay() + 6) % 7
  return new Date(d.getTime() - back * DAY).toISOString().slice(0, 10)
}

/** 순위에 보이는 이름: 첫 글자만 남긴다(다른 회원에게 이름·이메일이 드러나지 않게) */
export function maskName(raw: unknown): string {
  const [first] = [...(typeof raw === "string" ? raw : "").trim()]
  return (first ?? "회원") + "**"
}
