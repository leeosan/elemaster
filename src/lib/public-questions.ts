// 필기 문제 공개 범위 (2026-12-18 사용자): 2018년까지 공개, 2019년부터는 관리자만 본다.
// 실제로 막는 곳은 DB RLS(questions_read·ai_explanations_read, docs/db 의 ⑥). 여기 값은 화면·서버 경로가 같은 기준을 쓰게 하는 것.
export const PUBLIC_MAX_YEAR = 2018

export const RECENT_HIDDEN_TEXT = `${PUBLIC_MAX_YEAR + 1}년 이후 문제는 공개하지 않습니다.`

export function isPublicYear(year: unknown): boolean {
  return typeof year === "number" && year <= PUBLIC_MAX_YEAR
}
