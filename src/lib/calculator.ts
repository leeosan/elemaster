import type { CalcKind } from "./calculator-links"

// 공학용계산기(fx-991CW) 입력법 (2027-01-02 lee). 문제는 직접 만든 것.
//  - 키 차례는 카시오 공식 설명서(fx-570CW/991CW)에 나온 것만 쓴다. 설명서로 확인하지 못한 키는 넣지 않는다.
//  - 키 적는 법: 빈칸으로 나눈다. 숫자는 이어 적으면 한 자리씩 키가 된다. S7 = SHIFT 를 누르고 7(π). [Polar_Coord] = 화면 메뉴에서 고르기.
//  - 화면 값은 초기화한 그대로의 설정(도, MathI/MathO)에서 나오는 것. 고친 뒤 scripts/check-calculator.ts 를 돌린다(키 차례대로 계산해 화면 값과 대조).
export type Run = { label: string; keys: string; screen: [input: string, result: string] }
export type CalcType = { kind: CalcKind; when: string; q: string; formula: string; app: "Calculate" | "Complex" | "Equation"; runs: Run[]; answer: string; mistakes: string[] }

export const CALC_TYPES: CalcType[] = [
  {
    kind: "unit", when: "μF, mH, mA, kV처럼 단위 앞에 글자가 붙은 문제",
    q: "60[Hz] 전원에 50[μF] 콘덴서를 이었습니다. 용량 리액턴스는 몇 [Ω]일까요?",
    formula: "Xc = 1 ÷ (2πfC) = 1 ÷ (2π × 60 × 50 × 10⁻⁶)", app: "Calculate",
    runs: [{ label: "분수 모양 그대로 넣기", keys: "frac 1 ▼ 2 S7 × 60 × 50 e10 S- 6 S=", screen: ["1/(2π×60×50×10⁻⁶)", "53.0516477"] }],
    answer: "약 53[Ω]",
    mistakes: ["지수의 음수는 빼기 키가 아니라 SHIFT를 누르고 − 입니다.", "답이 0.05로 나오면 μ(−6) 자리에 m(−3)을 넣은 것입니다."],
  },
  {
    kind: "root", when: "3상 전류처럼 √3이 분수 안에 있는 문제",
    q: "3상 380[V]에서 역률 0.8로 10[kW]를 쓰는 전동기가 있습니다. 선전류는 몇 [A]일까요?",
    formula: "I = P ÷ (√3 × V × 역률) = 10000 ÷ (√3 × 380 × 0.8)", app: "Calculate",
    runs: [{ label: "√3 다음에 > 키로 빠져나오기", keys: "frac 10000 ▼ √ 3 ▶ × 380 × 0.8 S=", screen: ["10000/(√3×380×0.8)", "18.99178517"] }],
    answer: "약 19[A]",
    mistakes: ["답이 331.1로 나오면 √3 다음에 > 키를 빠뜨려 380과 0.8까지 루트 안에 들어간 것입니다.", "EXE만 누르면 √나 분수 모양으로 나올 수 있습니다. 소수로 보려면 SHIFT를 누르고 EXE입니다."],
  },
  {
    kind: "complex", when: "저항과 리액턴스가 함께 있는 임피던스 문제",
    q: "R = 6[Ω], XL = 8[Ω]을 직렬로 잇고 100[V]를 걸었습니다. 전류의 크기와 위상은 얼마일까요?",
    formula: "I = V ÷ Z = 100 ÷ (6 + j8)", app: "Complex",
    runs: [
      { label: "j 자리에 i를 넣어 나누기", keys: "frac 100 ▼ 6 + 8 S9 EXE", screen: ["100/(6+8i)", "6-8i"] },
      { label: "이어서 크기와 각도로 바꾸기", keys: "FORMAT [Polar_Coord]", screen: ["100/(6+8i)", "10∠-53.13010235"] },
    ],
    answer: "10[A], 전압보다 53.13° 뒤짐",
    mistakes: ["i는 Complex 앱에서 넣습니다. 먼저 HOME에서 앱을 바꾸세요.", "53.13 대신 0.927이 나오면 각도 단위가 라디안(Radian)입니다.", "콘덴서는 6 − 8i처럼 빼기로 넣습니다."],
  },
  {
    kind: "angle", when: "역률과 각도, 역률 개선용 콘덴서 문제",
    q: "역률 0.8로 100[kW]를 쓰는 공장의 역률을 0.95로 올리려 합니다. 콘덴서는 몇 [kVA]가 필요할까요?",
    formula: "Q = P(tanθ₁ − tanθ₂), θ = cos⁻¹(역률)", app: "Calculate",
    runs: [
      { label: "연습: 역률 0.8의 각도 보기", keys: "Scos 0.8 ) S=", screen: ["cos⁻¹(0.8)", "36.86989765"] },
      { label: "한 줄로 콘덴서 용량 구하기", keys: "100 × ( tan Scos 0.8 ) ) - tan Scos 0.95 ) ) ) S=", screen: ["100×(tan(cos⁻¹(0.8))-tan(cos⁻¹(0.95)))", "42.13158948"] },
    ],
    answer: "약 42[kVA]",
    mistakes: ["tan과 cos⁻¹은 누르면 여는 괄호가 함께 나옵니다. 연 만큼 닫아야 합니다.", "연습에서 36.87 대신 0.6435가 나오면 각도 단위가 라디안(Radian)입니다."],
  },
  {
    kind: "solver", when: "구하려는 값이 식 안에 들어 있어 식을 바꾸기 번거로운 문제",
    q: "12[Ω] 저항에 몇 [Ω]을 병렬로 이으면 합성저항이 4[Ω]이 될까요?",
    formula: "12x ÷ (12 + x) = 4", app: "Equation",
    runs: [
      { label: "Solver를 고르고 식을 그대로 넣기", keys: "[Solver] frac 12 x ▼ 12 + x ▶ S( 4 EXE", screen: ["12x/(12+x)=4", ""] },
      { label: "x를 고르고 첫 값 1을 넣어 풀기", keys: "[x] 1 EXE [Execute] EXE", screen: ["x=", "6"] },
    ],
    answer: "6[Ω]",
    mistakes: ["화면 맨 아래 L-R이 0에서 멀면 잘못 풀린 것입니다. 첫 값을 바꿔 다시 풉니다.", "식 안의 = 은 EXE가 아니라 SHIFT를 누르고 ( 입니다.", "답이 안 나오면 첫 값을 답에 가까운 수로 바꿔 보세요.", "x²이 든 식은 답이 둘일 수 있습니다. 음수가 나오면 첫 값을 큰 양수로 바꿉니다."],
  },
]

/** 자주 쓰는 키 자리: [하는 일, 키, 보충] */
export const BASICS: [what: string, keys: string, note?: string][] = [
  ["소수로 답 보기", "S=", "이미 나온 답은 FORMAT에서 Decimal"],
  ["루트", "√ 2 ▶", "> 키로 루트 밖으로 나옴"],
  ["제곱, 거듭제곱", "5 x² | 5 ^ 3 ▶"],
  ["10의 거듭제곱", "e10 3"],
  ["음수", "S- 5"],
  ["π", "S7"],
  ["sin⁻¹, cos⁻¹, tan⁻¹", "Ssin | Scos | Stan"],
  ["직교좌표를 극좌표로", "CATALOG [Angle/Coord/Sexa] [Rect_to_Polar] 3 S) 4 ) EXE", "SHIFT를 누르고 ) 는 쉼표. 답은 r = 5, θ = 53.13010235. 거꾸로는 Polar to Rect"],
  ["연립방정식", "HOME [Equation] [Simul_Equation]", "미지수 개수를 고르고 계수를 하나씩 EXE로 넣은 다음 EXE"],
  ["답을 A에 저장", "VARIABLE [A=] [Store]"],
  ["A를 식에 넣기", "S4"],
]
