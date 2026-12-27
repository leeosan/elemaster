// 위상제어 정류의 식 (만져 보는 해설, 2026-12-27). 화면 = app/cbt/FiringAngle.tsx.
//  - half  = 단상 반파, 저항 부하
//  - full  = 단상 전파, 저항 부하. 혼합브리지(SCR 2 + 다이오드 2)는 L 이 커도 다이오드로 환류해 이것과 같다.
//  - fullL = 단상 전파(SCR 4), L 이 아주 커서 전류가 끊기지 않는 부하
export type Circuit = "half" | "full" | "fullL"

const RAD = Math.PI / 180

/** 밀 수 있는 끝. 저항과 L 뿐인 부하에서는 α 가 90° 를 넘으면 전류가 끊겨 fullL 의 식이 맞지 않는다. */
export const maxAlpha = (c: Circuit) => (c === "fullL" ? 90 : 180)

/** 전원의 각도 deg(0~360)에서 출력전압의 순시값. 최댓값에 대한 비 */
export function output(c: Circuit, alpha: number, deg: number): number {
  const s = Math.sin(deg * RAD)
  if (c === "half") return deg >= alpha && deg <= 180 ? s : 0
  const d = deg % 180
  if (c === "full") return d >= alpha ? Math.abs(s) : 0
  // 큰 L: 다음 SCR 이 켜질 때(180° + α)까지 앞의 SCR 이 이어 흐른다
  return Math.sin(d * RAD) * (d >= alpha ? 1 : -1)
}

/** 평균전압. 최댓값에 대한 비 */
export function average(c: Circuit, alpha: number): number {
  const cos = Math.cos(alpha * RAD)
  return c === "half" ? (1 + cos) / (2 * Math.PI) : c === "full" ? (1 + cos) / Math.PI : (2 * cos) / Math.PI
}

/** 문제의 조건. peak = 전압이 최댓값으로 주어짐, sample = 식을 묻는 문제라 전압을 220V 로 예를 듦 */
export type FiringCase = { circuit: Circuit; volt: number; alpha: number; peak?: boolean; sample?: boolean; note?: string }

const HALF: FiringCase = { circuit: "half", volt: 220, alpha: 60 }
const BRIDGE: FiringCase = { circuit: "full", volt: 220, alpha: 60, sample: true }

/** 이 그림이 붙는 기출(questions 의 id). 2014 부터는 2019년 이후 문제라 관리자에게만 보인다. */
const CASES: Record<number, FiringCase> = {
  12: { circuit: "half", volt: 100, peak: true, alpha: 45 },
  310: { circuit: "full", volt: 100, alpha: 30, note: "혼합브리지는 L이 커도 전류가 다이오드로 돌아 흐릅니다. 출력전압이 음(−)이 되지 않아 저항 부하와 같은 식을 씁니다." },
  367: HALF,
  508: { circuit: "half", volt: 220, alpha: 120, sample: true },
  588: HALF,
  823: BRIDGE,
  2014: HALF, 2130: HALF, 2189: HALF, 2499: HALF,
  2847: BRIDGE,
}
export const firingCase = (questionId: number): FiringCase | undefined => CASES[questionId]
