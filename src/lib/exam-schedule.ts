// 전기기능장 시험 일정 — 첫 화면(04)·시험정보 페이지가 이 파일 하나만 읽는다. 다음 해에는 이 파일만 고친다.
// 2027년 (2026-12-18 사용자 제공). 출처: 2027년도 국가기술자격검정 시행공고(2차 자료 기준).
// 큐넷(Q-Net) 원본 공고로 아직 확인하지 않음 → 아래 날짜는 모두 "큐넷 확인 필요".
// 표기: 월.일, 기간은 "시작 ~ 끝". 합격발표는 필기 = 필기 발표, 실기 = 최종 발표(1차·2차).
export const EXAM_YEAR = 2027

export type ExamRow = { round: string; kind: "필기" | "실기"; apply: string; exam: string; result: string }

export const EXAM_SCHEDULE: ExamRow[] = [
  { round: "제81회 (상반기)", kind: "필기", apply: "1.5 ~ 1.8", exam: "1.23", result: "1.29" },                       // 큐넷 확인 필요
  { round: "제81회 (상반기)", kind: "실기", apply: "2.2 ~ 2.5", exam: "3.13 ~ 3.31", result: "1차 4.9 · 2차 4.16" },     // 큐넷 확인 필요
  { round: "제82회 (하반기)", kind: "필기", apply: "6.7 ~ 6.10", exam: "6.26", result: "7.7" },                       // 큐넷 확인 필요
  { round: "제82회 (하반기)", kind: "실기", apply: "7.26 ~ 7.29", exam: "8.28 ~ 9.17", result: "1차 9.24 · 2차 9.30" },   // 큐넷 확인 필요
]
