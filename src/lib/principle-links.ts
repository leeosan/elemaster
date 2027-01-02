// 틀린 기출 → 3분 원리 (2027-01-02 lee "틀린 문제에서 원리로 가기"). 지금은 전기기기만.
//  - 줄 = 3분 원리의 slug | 이름 | 기출(questions 의 id, 2018년까지) | 새로 쓴 문제(ai_exams_v2 의 id, 원리를 마친 뒤 권하는 데만 씀)
//  - 문제를 하나씩 읽고, 그 수업에서 배운 이유나 공식으로 바로 풀리는 것만 이었다. 절반만 맞거나 이름만 비슷한 것은 잇지 않는다.
//  - 문제 글은 넣지 않는다(저장소 공개). 고치면 scripts/check-principle-links.ts 를 돌린다.
const TABLE = `
slip|유도전동기의 슬립|39,239,370,458,580,922,769,867,1242|165,565,686,162,204,210,386
rotor-loss|슬립만큼 열이 되는 2차 동손|151,256,515,633,762,866,1062,1122,1173,1252|264,331,567,744,863
starting|Y-Δ 기동과 2차 저항 기동|119,548,752,1033,1281,1489|
torque|출력, 속도, 토크의 관계|27,278,1209,1338,1402|99,438,624,742
proportional-shift|비례추이|89,374,587,1132,1226|685
voltage-torque|전압이 떨어지면 토크는 제곱으로|75,162,680,978,1256|623,684
turns-ratio|권수비와 저항 환산|220,399,539,634|498,859
max-efficiency|변압기의 최대 효율|28,217,297,342,500,568,673,744,833,939,1170|741,797,160
transformer-tests|무부하시험과 단락시험|228,263,336,402,745,1186,1481|564,500
voltage-regulation|전압변동률|70,200,313,893,1055,1150,1228,1345,1351|203,262,801
parallel-transformers|변압기의 병렬운전|176,513,640,766,801,851,1017,1153,1310,1367,1498|104,268,740
v-connection|V결선|32,84,491,1012,1035,1221,1421|188,501,563
dc-emf|직류기의 기전력, 중권과 파권|40,285,333,530,709,765,796,821,1177,1285,1364,1401,1410|157,261,435,495,556,616,851
interpole|전기자 반작용과 보극|209,273,519,943,1130|736,856
dc-speed|직류전동기의 속도제어|536,719,1182|100,497
series-motor|직권전동기의 토크와 속도|33,221,764,894,1342,1353|618,558,743
universal-motor|교류에서도 도는 직권전동기|250,718,1102,1462|627,857,496
braking|전기로 세우는 세 가지 방법|294,594,790,927,1276|678,800
synchronous-condenser|동기조상기와 V곡선|43,71,127,215,252,412,426,465,538,595,711,777,787,829,876,956,967,1049,1096,1198,1304,1386|103,270,388,449,864
short-circuit-ratio|동기발전기의 단락비|148,650,919,1056,1135,1208,1463|163,389,680,865,1512
short-pitch|단절권과 고조파|36,103,518,647,1104,1315,1475|101,748,795
single-phase-start|단상 유도전동기의 기동|478,685,906|799
current-transformer|변류기 2차를 열면 안 되는 까닭|316|1626,1627,1631
`
export type Linked = { slug: string; name: string; past: number[]; ai: number[] }
const nums = (s: string) => (s ? s.split(",").map(Number) : [])

export const LINKED: Linked[] = TABLE.trim().split("\n").map((l) => {
  const [slug, name, past, ai] = l.split("|")
  return { slug, name, past: nums(past), ai: nums(ai) }
})
const BY_PAST = new Map(LINKED.flatMap((l) => l.past.map((id) => [id, l] as const)))

/** 기출 번호 → 이어진 3분 원리. 이은 것이 없으면 undefined. */
export const linkOf = (questionId: number) => BY_PAST.get(questionId)
/** 이 수업에 이어진 문제들. 없으면 비슷한 문제를 권하지 않는다. */
export const linkedLesson = (slug: string) => LINKED.find((l) => l.slug === slug)
/** 문제의 열쇠: 기출 q, 새로 쓴 문제 a (두 표의 번호가 겹칠 수 있다) */
export const practiceKeys = (l: Linked) => [...l.past.map((id) => `q${id}`), ...l.ai.map((id) => `a${id}`)]
