// 2026년 전기기능장 시험 일정 (exam-info 페이지 표와 같은 값, 2026-12-18 옮겨 적음).
// TODO(2차): exam-info 페이지도 이 자료를 쓰게 바꿔 두 곳이 어긋나지 않게 한다.
export const EXAM_YEAR = 2026

export type ExamRow = { round: string; kind: "필기" | "실기"; apply: string; exam: string; result: string }

export const EXAM_SCHEDULE: ExamRow[] = [
  { round: "제79회 (상반기)", kind: "필기", apply: "1.6 ~ 1.9", exam: "1.24 ~ 1.30", result: "-" },
  { round: "제79회 (상반기)", kind: "실기", apply: "2.2 ~ 2.5", exam: "3.14 ~ 4.1", result: "4.17" },
  { round: "제80회 (하반기)", kind: "필기", apply: "6.8 ~ 6.11", exam: "6.27 ~ 7.2", result: "-" },
  { round: "제80회 (하반기)", kind: "실기", apply: "7.27 ~ 7.30", exam: "8.29 ~ 9.16", result: "10.2" },
]
