// 틀린 문제를 3일, 7일 뒤 다시 묻는다 (2027-01-02 lee). 틀린 때는 이미 있는 wrong_answers.solved_at 을 쓰고, 새 표를 만들지 않는다.
//  - 또 틀리면 solved_at 이 지금으로 바뀌어 처음부터 다시 센다. 맞히면 몇 번째까지 마쳤는지를 이 브라우저에만, 회원 번호별로 적는다.
//  - 날짜는 시각이 아니라 달력 날로 센다(월요일 밤에 틀리면 목요일 아침부터).
export const REVIEW_SUBJECT = "전기기기"   // 지금은 한 과목만
export const REVIEW_DAYS = [3, 7] as const
export type Passed = Record<string, [solvedAt: string, stage: number]>

const KEY = "elemaster_review_v1", DAY = 86_400_000
const dayOf = (d: Date) => Math.round(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / DAY)

/** 지난 날 수로 본 차례: 0 = 아직, 1 = 3일 지남, 2 = 7일 지남 */
export function stageOf(solvedAt: string, now = new Date()): number {
  const days = dayOf(now) - dayOf(new Date(solvedAt))
  return REVIEW_DAYS.filter((d) => days >= d).length
}
/** 지금 물을 차례. 물을 것이 없으면 0. */
export function dueStage(row: { question_id: number; solved_at: string }, passed: Passed, now = new Date()): number {
  const p = passed[row.question_id], stage = stageOf(row.solved_at, now)
  return stage > (p?.[0] === row.solved_at ? p[1] : 0) ? stage : 0
}

const all = (): Record<string, Passed> => { try { return Object(JSON.parse(localStorage.getItem(KEY) || "{}")) } catch { return {} } }
export const readPassed = (uid: string): Passed => all()[uid] ?? {}
/** keep = 지금 오답 목록에 있는 문제들. 지운 오답의 기록은 이때 함께 버린다. */
export function writePassed(uid: string, questionId: number, solvedAt: string, stage: number, keep: number[]) {
  const data = all(), mine: Passed = { ...data[uid], [questionId]: [solvedAt, stage] }, ids = new Set(keep.map(String))
  data[uid] = Object.fromEntries(Object.entries(mine).filter(([id]) => ids.has(id)))
  try { localStorage.setItem(KEY, JSON.stringify(data)) } catch { /* 저장 못 함: 다음에 또 묻는다 */ }
}
