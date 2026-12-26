// 상단 메뉴 "PLC" 의 기출 (2026-12-26). 전기기능장 실기의 PLC 문제는 큐넷이 문제를 공개하지 않아, 풀이 영상을 회차·일차로 모은다.
//  - 영상은 DB media_links: 과목 "PLC", 단원 "80회 1일차"(한 영상에 그 회차를 모두 담은 것은 "80회 전체"), 강의는 단원 = 기본개념 주제 이름.
//  - 새 회차는 관리자 "자료 관리" 에서 과목 PLC, 단원 "81회 1일차" 로 영상을 넣으면 화면에 그 회차가 생긴다. 유형은 아래 TASK2 에 더한다.
//  - TASK2 는 2026-12-26 에 71~80회 30일 치 풀이 영상의 화면(되살린 문제)을 하나씩 보고 유형 이름만 새로 붙인 것이다. 문제 원문은 옮기지 않는다.
//    1과제는 30일 가운데 26일을 화면에서 확인했고(NO_TASK1 = 확인하지 못한 날) 모두 같은 틀이었다.
import { TOPICS } from "@/lib/plc-basics"

export const FIRST = 71, LAST = 80
export const ROUNDS = Array.from({ length: LAST - FIRST + 1 }, (_, i) => LAST - i)
/** 시험은 사흘 동안 날마다 다른 문제로 치른다. 0 = 사흘 치를 한 영상에 담은 것 */
export const DAYS = [1, 2, 3, 0] as const
export type Day = (typeof DAYS)[number]
export const dayName = (d: Day) => (d ? `${d}일차` : "전체")
export const chapterOf = (r: number, d: Day) => `${r}회 ${dayName(d)}`
export function parseChapter(s: string | null): { r: number; d: Day } | null {
  const m = s?.match(/^(\d{2,3})회 (?:([123])일차|전체)$/)
  return m ? { r: Number(m[1]), d: Number(m[2] ?? 0) as Day } : null
}
export const isPlcChapter = (s: string) => !!parseChapter(s) || TOPICS.some((t) => t.name === s)
/** 관리자 화면에서 고를 단원: 다음 회차까지 */
export const PLC_CHAPTERS = [...TOPICS.map((t) => t.name), ...[LAST + 1, ...ROUNDS].flatMap((r) => DAYS.map((d) => chapterOf(r, d)))]
/** 79회 = 2026년 상반기, 80회 = 2026년 하반기. 한 해에 두 번 */
export const yearOf = (r: number) => `${1986 + Math.ceil(r / 2)}년 ${r % 2 ? "상반기" : "하반기"}`

/** 한 문제에 과제가 둘. 1과제(SS_A): 버튼으로 모드를 골라 타임차트대로 켠다. 2과제(SS_B): 버튼을 누른 횟수로 켠다. */
const TASK1: [type: string, slugs: string][] = [["타임차트대로 켜기", "chart step"], ["버튼으로 모드 고르기", "order"]]
const NO_TASK1 = new Set(["78-1", "78-2", "78-3", "74-3"])
/** 30일 모두 두 과제에 함께 든 것: 스위치로 과제를 고르고, 버튼마다 P(누르는 순간)·N(떼는 순간)이 적혀 있다 */
const BOTH: [type: string, slugs: string][] = [["SS_A와 SS_B로 과제 고르기", "frame"], ["누르는 순간과 떼는 순간 가리기", "pulse"]]
/** 2과제에서 횟수 대신 누른 시간을 잰 날 */
const NO_COUNT = "71-3"
const SEC = "초만큼 켜기", TIMES = "횟수만큼 점멸", LOGIC = "다른 램프의 반대로 켜기"
/** 회차-일차, 2과제의 유형, 이어지는 기본개념 */
const TASK2: [day: string, type: string, slugs: string][] = [
  ["80-1", "두 값 사이 켜기", "math"],
  ["80-2", "먼저 누른 쪽 가리기", "order"], ["80-2", "차례로 켜기", "step"],
  ["80-3", "먼저 누른 쪽 가리기", "order"], ["80-3", "두 값 사이 켜기", "math"],
  ["79-1", "차례로 켜기", "step"],
  ["79-2", "나눈 나머지", "math"], ["79-2", SEC, "timer"],
  ["79-3", "최댓값", "math"], ["79-3", SEC, "timer"], ["79-3", TIMES, "blink"],
  ["78-1", "차례로 켜기", "step"],
  ["78-2", "홀수와 짝수", "math"],
  ["78-3", "차례로 켜기", "step"],
  ["77-1", "두 값 사이 켜기", "math"],
  ["77-2", "기준값과의 차", "math"], ["77-2", "평균과 반올림", "round"], ["77-2", SEC, "timer"],
  ["77-3", "기준값과의 차", "math"], ["77-3", "평균과 반올림", "round"], ["77-3", SEC, "timer"], ["77-3", TIMES, "blink"],
  ["76-1", "기준값과의 차", "math"], ["76-1", "최솟값", "math"], ["76-1", SEC, "timer"], ["76-1", TIMES, "blink"],
  ["76-2", "차례로 켜기", "step"], ["76-2", TIMES, "blink"],
  ["76-3", "평균과 반올림", "round"], ["76-3", "2진수로 켜기", "bits"],
  ["75-1", "차례로 켜기", "step"], ["75-1", "횟수로 간격 정하기", "timer"],
  ["75-2", "나눗셈과 반올림", "round"], ["75-2", "2진수로 켜기", "bits"],
  ["75-3", "곱하기", "math"], ["75-3", "하나씩 늦게 켜기", "timer step"],
  ["74-1", "나눗셈과 반올림", "round"], ["74-1", "2진수로 켜기", "bits"], ["74-1", SEC, "timer"],
  ["74-2", "최솟값", "math"], ["74-2", SEC, "timer"], ["74-2", TIMES, "blink"],
  ["74-3", "작은 값부터 차례로 켜기", "math step"], ["74-3", "중간값", "math"], ["74-3", SEC, "timer"], ["74-3", TIMES, "blink"],
  ...["73-1", "73-2", "73-3"].flatMap((d): [string, string, string][] => [[d, "제곱근", "round"], [d, SEC, "timer"], [d, TIMES, "blink"], [d, LOGIC, "contact"]]),
  ["72-1", "더하기와 빼기", "math"], ["72-1", TIMES, "blink"], ["72-1", LOGIC, "contact"],
  ["72-2", "번갈아 점멸", "blink"], ["72-2", LOGIC, "contact"],
  ["72-3", "빼기", "math"], ["72-3", "늦게 켜기", "timer"],
  ["71-1", "거듭제곱", "round"], ["71-1", SEC, "timer"],
  ["71-2", "절반 구하기", "timer"], ["71-2", "늦게 켜기", "timer"], ["71-2", TIMES, "blink"], ["71-2", LOGIC, "contact"],
  ["71-3", "누른 시간 재기", "timer"], ["71-3", "번갈아 점멸", "blink"], ["71-3", LOGIC, "contact"],
]
/** 0 = 두 과제에 함께 */
type Task = 0 | 1 | 2
type Seen = { r: number; d: Day; task: Task; type: string; slugs: string[] }
const row = (task: Task, day: string, type: string, slugs: string): Seen => { const [r, d] = day.split("-").map(Number); return { r, d: d as Day, task, type, slugs: slugs.split(" ") } }
const KNOWN = [...new Set(TASK2.map(([day]) => day))]
const SEEN: Seen[] = KNOWN.flatMap((day) => [
  ...(NO_TASK1.has(day) ? [] : TASK1.map(([type, slugs]) => row(1, day, type, slugs))),
  ...BOTH.map(([type, slugs]) => row(0, day, type, slugs)),
  ...(day === NO_COUNT ? [] : [row(2, day, "누른 횟수 세기", "counter")]),
  ...TASK2.filter(([d]) => d === day).map(([d, type, slugs]) => row(2, d, type, slugs)),
])
/** 거의 날마다 나와 "많이 나온 유형" 에서는 빼는 것(과제 고르기와 펄스 접점은 2과제만의 유형이 아니라 저절로 빠진다) */
const ALWAYS = "counter"
/** 유형을 확인한 시험일 수: 2과제, 1과제, 2과제 가운데 횟수를 세는 날 */
export const DAYS2 = KNOWN.length, DAYS1 = KNOWN.filter((d) => !NO_TASK1.has(d)).length, COUNTED = KNOWN.length - 1

/** 그날 2과제의 유형 */
export const typesOf = (r: number, d: Day) => SEEN.filter((x) => x.task === 2 && x.r === r && x.d === d && x.slugs[0] !== ALWAYS)
export type SeenType = { task: Task; type: string; n: number; rounds: { r: number; ds: Day[] }[] }
const daysOf = (hits: Seen[]) => [...new Set(hits.map((x) => `${x.r}-${x.d}`))]
/** 이 기본개념이 나온 시험일 수(하루에 여러 유형으로 나와도 한 번)와, 유형마다 어느 날 */
export function seenOf(slug: string): { n: number; types: SeenType[] } {
  const hits = SEEN.filter((x) => x.slugs.includes(slug))
  const types = [...new Set(hits.map((x) => `${x.task}${x.type}`))].map((k): SeenType => {
    const of = hits.filter((x) => `${x.task}${x.type}` === k)
    return { task: of[0].task, type: of[0].type, n: of.length, rounds: [...new Set(of.map((x) => x.r))].sort((a, b) => b - a).map((r) => ({ r, ds: of.filter((x) => x.r === r).map((x) => x.d).sort() })) }
  })
  return { n: daysOf(hits).length, types: types.sort((a, b) => b.n - a.n) }
}
/** 2과제에서 많이 나온 차례 */
export const OFTEN = TOPICS.map((t) => {
  const hits = SEEN.filter((x) => x.task === 2 && x.slugs.includes(t.slug)), days = daysOf(hits)
  return { t, n: days.length, per: (r: number) => days.filter((k) => k.startsWith(`${r}-`)).length, types: seenOf(t.slug).types.filter((x) => x.task === 2) }
}).filter((x) => x.n > 0 && x.t.slug !== ALWAYS).sort((a, b) => b.n - a.n)
export const dayHref = (r: number, d: Day) => `/plc/exam/${r}#d${d}`
