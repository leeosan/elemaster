import { pageMeta } from "@/lib/seo"
import { CONCEPTS } from "@/lib/concepts"
import ConceptIndex from "./ConceptIndex"

// 필기 필수개념 첫 화면 (2026-12-24 사용자): 과목별 문제 수와 주제 목록, 낱말로 찾기. 글은 src/lib/concepts.ts.
export const metadata = pageMeta({
  path: "/concepts",
  title: "전기기능장 필기 필수개념·공식 정리 (7과목) | EleMaster",
  description: `최근 기출의 출제 비중대로 추린 전기기능장 필기 필수개념 ${CONCEPTS.reduce((n, s) => n + s.topics.length, 0)}가지. 전기이론, 전기기기, 송배전, 전력전자, 전기설비, 디지털, 공업경영의 공식과 예제, 틀리기 쉬운 곳.`,
})

export default function ConceptsPage() {
  return <ConceptIndex />
}
