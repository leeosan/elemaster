// 3분 원리의 계산 문제 → 공학용계산기 입력 유형(/calculator#주소). 수업 화면(클라이언트)이 읽으므로 이름과 번호만 둔다.
//  - 번호는 수업과 같다: q = 기출(questions.id), a = 새로 쓴 문제(ai_exams_v2.id). 암산으로 끝나는 문제에는 붙이지 않는다.
export const CALC_KINDS = {
  unit: "지수와 단위",
  root: "루트와 분수",
  complex: "복소수",
  angle: "각도와 역률",
  solver: "방정식",
} as const
export type CalcKind = keyof typeof CALC_KINDS

const USES: Record<CalcKind, string> = {
  unit: "q137 q1243 q110 q79 a83",
  root: "q290 a336 q28 a164 a735 q1221 a208 a221 q727 q46 q596 a169 a171 a729 a441 a159",
  complex: "q1418 q617 a69 a131",
  angle: "q87 q523 q700 a167 q417 a307 q367 a152 q70",
  solver: "q925 q227 a444 a90",
}
const KIND_OF = new Map((Object.keys(USES) as CalcKind[]).flatMap((k) => USES[k].split(" ").map((id) => [id, k] as const)))
export const calcKeys = () => [...KIND_OF.keys()]
export const calcKind = (p: { id: number; ai?: true; own?: unknown }) => (p.own ? undefined : KIND_OF.get(`${p.ai ? "a" : "q"}${p.id}`))
