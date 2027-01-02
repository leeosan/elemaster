// 틀린 문제를 3일, 7일 뒤 다시 묻는다 (2027-01-02 lee, 필기 전 과목). 회원의 오답 기록(wrong_answers)만 쓴다.
//  - solved_at = 틀린 때, reviewed_at = "다시 풀어 볼까요?"에서 마지막으로 답한 때(docs/db/2027-01-02-wrong-reviewed.sql). 그래서 어느 기기에서나 같다.
//  - 틀린 날부터 답한 날까지의 날 수로 몇 번째 차례를 마쳤는지 안다. 또 틀리면 solved_at 이 지금으로 바뀌어 처음부터 다시 센다.
//  - 날짜는 시각이 아니라 달력 날로 센다(월요일 밤에 틀리면 목요일 아침부터).
//  - 과목이 일곱이라 한꺼번에 쌓이지 않게 하루에 DAILY 개까지만 묻는다. 나머지는 다음 날로 넘어간다.
export const REVIEW_DAYS = [3, 7] as const
export const DAILY = 10
export type Reviewed = { solved_at: string; reviewed_at?: string | null }

const DAY = 86_400_000
const dayOf = (d: Date) => Math.round(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / DAY)

/** 지난 날 수로 본 차례: 0 = 아직, 1 = 3일 지남, 2 = 7일 지남 */
export function stageOf(solvedAt: string, now = new Date()): number {
  const days = dayOf(now) - dayOf(new Date(solvedAt))
  return REVIEW_DAYS.filter((d) => days >= d).length
}
/** 지금 물을 차례. 물을 것이 없으면 0. */
export function dueStage(row: Reviewed, now = new Date()): number {
  const stage = stageOf(row.solved_at, now), passed = row.reviewed_at ? stageOf(row.solved_at, new Date(row.reviewed_at)) : 0
  return stage > passed ? stage : 0
}
/** 오늘 더 물을 수 있는 수: 하루 몫에서 오늘 답한 것(맞힌 것, 또 틀린 것)을 뺀다 */
export function leftToday(rows: Reviewed[], now = new Date()): number {
  return Math.max(0, DAILY - rows.filter((r) => r.reviewed_at && dayOf(new Date(r.reviewed_at)) === dayOf(now)).length)
}
