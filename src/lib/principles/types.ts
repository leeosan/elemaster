// 3분 원리 (2027-01-02 lee: 답을 외우지 않고 원리를 알고 풀게). 주제마다 차례가 같다: 예상해 보기 → 이유 알기 → 공식 → 문제 풀기 → 한 번 더.
//  - 필수개념(concepts.ts)은 정리해 둔 글, 여기는 한 화면에 한 단계씩 생각하며 넘기는 수업이다. 점수·순위·시간은 넣지 않는다.
//  - 글의 **굵게** 는 굵은 글씨. fig = app/principles/figures 의 열쇠. 어려운 말은 이유를 말한 다음에 꺼낸다.
//  - 기출은 번호(questions.id)와 정답 번호만 적는다. 문제 글은 넣지 않고(저장소 공개) DB 에서 읽는다(app/principles/load.ts, 2018년까지만).
//  - ai = 최신 기출(2019년 이후)을 바탕으로 새로 쓴 문제(ai_exams_v2 의 번호, 관리자가 공개한 것만). 빈출 퀴즈에서도 로그인 없이 나오는 문제들이다. 2019년 이후 원본은 쓰지 않는다.
//  - back = 틀렸을 때 다시 볼 화면의 차례(pages 의 번호, 0부터). 그 화면의 단계가 "N단계 다시 보기" 로 나온다.
//  - 글을 고치거나 더하면 scripts/check-principles.ts 를 돌린다(차례·그림·DB 정답 대조). 숫자는 따로 계산해 맞춰 본다.
export const STEPS = ["예상해 보기", "이유 알기", "공식", "문제 풀기", "한 번 더"] as const

export type Ask = { k: "ask"; step: 1 | 5; q: string; lead?: string; options: string[]; answer: number; why: string; fig?: string; after?: string }
export type Read = { k: "read"; step: 2 | 3; title: string; text: string[]; fig?: string; formula?: [formula: string, note: string][] }
export type Past = { k: "past"; step: 4; id: number; answer: number; back: number; hint: string; why: string; ai?: true }
export type Page = Ask | Read | Past
/** concept = 필수개념의 과목 slug 와 주제 이름 */
export type Lesson = { slug: string; name: string; subject: string; teaser: string; concept: [slug: string, name: string]; pages: Page[] }

// 짧게 쓰는 도우미
type More = Pick<Ask, "lead" | "fig" | "after">
export const guess = (q: string, options: string[], answer: number, why: string, more: More = {}): Ask => ({ k: "ask", step: 1, q, options, answer, why, ...more })
export const again = (q: string, options: string[], answer: number, why: string, more: More = {}): Ask => ({ k: "ask", step: 5, q, options, answer, why, ...more })
export const why = (title: string, text: string[], fig?: string): Read => ({ k: "read", step: 2, title, text, fig })
export const rule = (title: string, text: string[], formula: [string, string][], fig?: string): Read => ({ k: "read", step: 3, title, text, formula, fig })
export const past = (id: number, answer: number, back: number, hint: string, why: string): Past => ({ k: "past", step: 4, id, answer, back, hint, why })
export const ai = (id: number, answer: number, back: number, hint: string, why: string): Past => ({ ...past(id, answer, back, hint, why), ai: true })
