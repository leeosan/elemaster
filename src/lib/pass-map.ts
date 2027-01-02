// 60점 합격 지도 (2027-01-02, 맛보기 = 전기기기 한 과목). 출제 주제 = 땅, 자주 나온 주제일수록 땅이 크다.
// 화면과 시험이 같이 쓰는 순수 함수. DB 를 부르지 않는다. 진행 기록은 이 브라우저(localStorage)에만 둔다.
//  - count = 2006~2025년 39회분에서 그 주제가 나온 문제 수(문제마다 가장 관련 큰 주제 하나로만 셈, 안 쓰는 문제 뺌).
//    2027-01-02 운영 DB 에서 센 값을 적어 둔 것이라 기출을 새로 넣으면 다시 세고 땅 모양(pass-map-shape.json)도 다시 만든다.
//  - 땅 모양은 count 에 비례한 넓이로 미리 만든 그림이다(너무 작아 못 누르는 땅은 11번 나온 것만큼 키움).

export type LandInfo = { id: number; name: string; short: [string, string?]; count: number }
/** id = topic_tags 의 번호 */
export const LANDS: readonly LandInfo[] = [
  { id: 40, name: "동기발전기의 원리", short: ["동기발전기", "원리"], count: 72 },
  { id: 43, name: "동기전동기의 특성 (V곡선)", short: ["동기전동기", "V곡선"], count: 52 },
  { id: 42, name: "동기발전기 병렬운전", short: ["동기기", "병렬운전"], count: 13 },
  { id: 41, name: "동기발전기 전기자 반작용", short: ["전기자", "반작용"], count: 6 },
  { id: 32, name: "변압기 등가회로", short: ["변압기", "등가회로"], count: 38 },
  { id: 33, name: "변압기의 전압변동률", short: ["전압", "변동률"], count: 30 },
  { id: 31, name: "변압기의 원리와 권수비", short: ["원리와", "권수비"], count: 22 },
  { id: 35, name: "변압기 병렬운전 조건", short: ["변압기", "병렬운전"], count: 18 },
  { id: 34, name: "변압기 결선 (Y-Δ)", short: ["변압기", "결선"], count: 12 },
  { id: 183, name: "변압기의 절연유·냉각·보호", short: ["절연유", "냉각"], count: 10 },
  { id: 36, name: "3상 유도전동기의 원리", short: ["유도전동기", "원리"], count: 45 },
  { id: 37, name: "유도전동기의 토크 특성", short: ["토크", "특성"], count: 25 },
  { id: 38, name: "유도전동기 기동법", short: ["기동법"], count: 17 },
  { id: 39, name: "유도전동기 속도제어", short: ["속도", "제어"], count: 12 },
  { id: 26, name: "직류발전기의 원리와 구조", short: ["직류발전기", "구조"], count: 40 },
  { id: 28, name: "직류전동기의 종류와 특성", short: ["직류전동기", "특성"], count: 23 },
  { id: 27, name: "직류발전기의 특성곡선", short: ["특성", "곡선"], count: 14 },
  { id: 29, name: "직류전동기의 속도제어", short: ["직류", "속도제어"], count: 13 },
  { id: 30, name: "직류기의 손실과 효율", short: ["손실과", "효율"], count: 9 },
  { id: 46, name: "단상 유도전동기", short: ["단상", "유도전동기"], count: 18 },
  { id: 50, name: "전동기 용량 계산", short: ["전동기", "용량"], count: 10 },
  { id: 47, name: "스테핑모터와 서보모터", short: ["스테핑", "서보"], count: 4 },
]
export const ROUNDS = 39
const TOTAL = LANDS.reduce((s, l) => s + l.count, 0)

// ── 추정 점수 ──────────────────────────────────────────────
// 전기기기는 60문제 가운데 약 12문제(random-exam.ts 의 과목 비중) = 100점 가운데 20점 몫.
// 내 땅은 얻는 기준(5문제 중 4개)대로 80%, 흐려진 땅은 절반, 나머지는 네 보기 중 하나를 찍는 25% 를 맞힌다고 본다.
export const FULL = 20
export const GOAL = 12   // 60%
const RATE = { none: 0.25, faded: 0.5, mine: 0.8 } as const

export type LandState = keyof typeof RATE
/** 얻은 땅: step = 지킨 횟수, last = 얻거나 지킨 때(ms) */
export type Owned = { step: number; last: number }
/** 문제마다 마지막 결과 */
export type Tried = { ok: boolean; at: number }
export type Save = { lands: Record<number, Owned>; tried: Record<number, Tried> }
export const EMPTY: Save = { lands: {}, tried: {} }

export const DAY_MS = 86_400_000
/** 흐려지기까지 날 수: 얻은 뒤 3일, 지킬 때마다 7 → 14 → 30일 */
export const HOLD_DAYS = [3, 7, 14, 30] as const
const holdOf = (o: Owned) => HOLD_DAYS[Math.min(o.step, HOLD_DAYS.length - 1)]

export function stateOf(o: Owned | undefined, now: number): LandState {
  return !o ? "none" : now >= o.last + holdOf(o) * DAY_MS ? "faded" : "mine"
}
/** 흐려질 때까지 남은 날(올림) */
export const daysLeft = (o: Owned, now: number) => Math.max(0, Math.ceil((o.last + holdOf(o) * DAY_MS - now) / DAY_MS))

const share = (l: LandInfo) => (FULL * l.count) / TOTAL
export const scoreOf = (s: Save, now: number) => LANDS.reduce((sum, l) => sum + share(l) * RATE[stateOf(s.lands[l.id], now)], 0)
/** 이 땅을 얻거나 되찾으면 오를 점수 */
export const gainOf = (l: LandInfo, s: Save, now: number) => share(l) * (RATE.mine - RATE[stateOf(s.lands[l.id], now)])
/** 다음 한 수: 점수가 가장 많이 오를 땅 하나. 모두 내 땅이면 null */
export function nextLand(s: Save, now: number): LandInfo | null {
  let best: LandInfo | null = null, top = 0
  for (const l of LANDS) { const g = gainOf(l, s, now); if (g > top + 1e-9) { best = l; top = g } }
  return best
}

// ── 풀이 한 판 ─────────────────────────────────────────────
export const PLAY = 5         // 땅을 얻을 때 푸는 수
export const KEEP_RIGHT = 2   // 흐려진 땅을 되찾을 때 맞혀야 하는 수
/** 문제 수와 얻는 데 필요한 정답 수. 공개 기출이 5개보다 적은 땅은 있는 만큼만 풀고 하나까지 틀려도 된다. */
export function goalOf(mode: "take" | "keep", poolSize: number): { size: number; need: number } {
  if (mode === "keep") return { size: poolSize, need: Math.min(KEEP_RIGHT, poolSize) }
  const size = Math.min(PLAY, poolSize)
  return { size, need: Math.max(1, size - 1) }
}

/** 풀 차례: 지난번에 틀린 것 많아야 2개 → 안 푼 것 → 나머지 틀린 것 → 맞힌 지 오래된 것. shuffled = 이미 섞은 번호 */
export function orderPlay(shuffled: readonly number[], tried: Save["tried"]): number[] {
  const wrong = shuffled.filter((id) => tried[id] && !tried[id].ok).sort((a, b) => tried[a].at - tried[b].at)
  const fresh = shuffled.filter((id) => !tried[id])
  const right = shuffled.filter((id) => tried[id]?.ok).sort((a, b) => tried[a].at - tried[b].at)
  return [...wrong.slice(0, 2), ...fresh, ...wrong.slice(2), ...right]
}

export const markTried = (s: Save, questionId: number, ok: boolean, now: number): Save => ({ ...s, tried: { ...s.tried, [questionId]: { ok, at: now } } })

/** 땅을 얻거나 지킨 뒤의 기록. 흐려진 땅을 되찾으면 다음엔 더 오래 간다. 아직 안 흐려진 땅은 날짜만 새로. */
export function winLand(s: Save, id: number, now: number): Save {
  const o = s.lands[id], step = !o ? 0 : stateOf(o, now) === "faded" ? Math.min(o.step + 1, HOLD_DAYS.length - 1) : o.step
  return { ...s, lands: { ...s.lands, [id]: { step, last: now } } }
}

/** 맛보기용: 모든 땅의 날짜를 days 일 앞으로 당긴다(며칠 안 본 것처럼) */
export const skipDays = (s: Save, days: number): Save =>
  ({ ...s, lands: Object.fromEntries(Object.entries(s.lands).map(([id, o]) => [id, { ...o, last: o.last - days * DAY_MS }])) })

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v)
/** 저장해 둔 글 → 기록. 깨진 것은 버린다. */
export function parseSave(raw: string | null): Save {
  let v: unknown
  try { v = JSON.parse(raw ?? "") } catch { return EMPTY }
  if (!isObj(v)) return EMPTY
  const out: Save = { lands: {}, tried: {} }
  for (const l of LANDS) {
    const o = isObj(v.lands) ? v.lands[l.id] : null
    if (isObj(o) && Number.isInteger(o.step) && (o.step as number) >= 0 && Number.isFinite(o.last)) out.lands[l.id] = { step: o.step as number, last: o.last as number }
  }
  for (const [id, t] of Object.entries(isObj(v.tried) ? v.tried : {}))
    if (/^\d+$/.test(id) && isObj(t) && typeof t.ok === "boolean" && Number.isFinite(t.at)) out.tried[Number(id)] = { ok: t.ok, at: t.at as number }
  return out
}
