import Link from "next/link"
import { pageMeta } from "@/lib/seo"
import { GROUPS, TOPICS } from "@/lib/plc-basics"
import { DAYS2, FIRST, LAST, OFTEN, seenOf } from "@/lib/plc-exam"
import { SeenBadge } from "./Seen"
import Tabs from "./Tabs"

// 상단 메뉴 "PLC" (2026-12-26 사용자: "메뉴란에 PLC란 추가하자 1.기본개념 2.PLC유투브강의 3.PLC기출 … LS XG5000기준"). 이 화면은 첫 칸 "기본개념" 의 차례.
//  - 글은 lib/plc-basics.ts, 빈출은 lib/plc-exam.ts, 영상은 DB media_links(과목 "PLC").
export const metadata = pageMeta({
  path: "/plc",
  title: "전기기능장 실기 PLC: XG5000 래더 기본개념 | EleMaster",
  description: `LS ELECTRIC XG5000 래더를 처음부터 배웁니다. 자기유지, 타이머, 카운터, 점멸, 비교와 계산, 순차 제어 등 ${TOPICS.length}개 주제를 화면에서 버튼을 눌러 보며 익힙니다.`,
})

const no = (slug: string) => TOPICS.findIndex((t) => t.slug === slug) + 1

export default function PlcPage() {
  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <p className="text-[13px] font-semibold tracking-wide text-muted">전기기능장 실기</p>
      <h1 className="mt-1 mb-4 text-[26px] sm:text-[28px] font-bold">PLC</h1>
      <Tabs at={0} page />
      <p className="mt-5 text-[16px] leading-relaxed max-w-2xl">
        LS ELECTRIC XG5000 기준으로 {TOPICS.length}개 주제를 정리했습니다. 래더 예는 화면에서 버튼을 직접 눌러 볼 수 있습니다. PLC가 없어도 됩니다.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link href={`/plc/${TOPICS[0].slug}`} className="border border-amp bg-amp text-ink font-bold text-[16px] px-5 py-3 rounded hover:brightness-105">처음부터 보기</Link>
        <Link href={`/plc/${OFTEN[0].t.slug}`} className="border border-wood font-bold text-[16px] px-5 py-3 rounded hover:bg-paper">가장 많이 나온 유형</Link>
      </div>

      <div className="mt-6 gap-4 md:columns-2">
        {GROUPS.map((g) => (
          <section key={g.name} aria-label={g.name} className="mb-4 break-inside-avoid overflow-hidden rounded border border-line bg-paper">
            <h2 className="bg-wood px-4 py-3 text-[18px] font-bold text-onwood">{g.name}</h2>
            <ol>
              {g.topics.map((t) => (
                <li key={t.slug} className="border-b border-line last:border-0">
                  <Link href={`/plc/${t.slug}`} className="grid grid-cols-[1.75rem_minmax(0,1fr)_auto] items-baseline gap-x-2 px-4 py-3 hover:bg-board">
                    <span className="text-[15px] font-bold text-rust tabular">{no(t.slug)}</span>
                    <span><span className="block text-[17px] font-semibold leading-snug">{t.name}</span><span className="mt-0.5 block text-[14px] leading-snug text-muted">{t.lead}</span></span>
                    <SeenBadge n={seenOf(t.slug).n} />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      <p className="mt-1 text-[14px] leading-relaxed text-muted max-w-2xl">
        빈출은 {FIRST}~{LAST}회 시험 {DAYS2}일 가운데 며칠 나왔는지입니다. 풀이 영상에 나온 복원 문제로 세어 실제 시험과 다를 수 있습니다. 바탕은 어느 문제에나 들어가는 내용입니다.
      </p>
    </main>
  )
}
