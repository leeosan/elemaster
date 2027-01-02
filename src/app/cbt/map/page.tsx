import { Suspense } from "react"
import { pageMeta } from "@/lib/seo"
import { LANDS } from "@/lib/pass-map"
import { placeOf } from "@/lib/weak-topics"
import PassMap from "./PassMap"

// 60점 합격 지도 맛보기 (2027-01-02): 전기기기 한 과목. 아직 메뉴·사이트맵에 넣지 않고 검색에도 내지 않는다(미리보기 확인 뒤 정함).
export const metadata = pageMeta({
  path: "/cbt/map",
  title: "60점 합격 지도 (전기기기 맛보기) | EleMaster",
  description: "전기기능장 필기 기출을 풀어 출제 주제를 하나씩 내 땅으로 만드는 지도.",
  index: false,
})

export default function Page() {
  const concepts = Object.fromEntries(LANDS.map((l) => [l.id, placeOf(l.id)?.concept ?? null]))
  return (
    <Suspense fallback={<p className="py-16 text-center text-muted">불러오는 중...</p>}>
      <PassMap concepts={concepts} />
    </Suspense>
  )
}
