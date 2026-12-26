import Link from "next/link"
import { pageMeta } from "@/lib/seo"
import { TOPICS } from "@/lib/plc-basics"
import { MediaGrid } from "@/app/cbt/RelatedMedia"
import { loadPlcVideos } from "../load"
import Rights from "../Rights"
import Tabs from "../Tabs"

// PLC 둘째 칸 "유튜브 강의": 기본개념 주제 차례대로. 영상은 관리자 "자료 관리"(과목 PLC, 단원 = 주제 이름)에서 공개한 것만.
export const revalidate = 300

export const metadata = pageMeta({
  path: "/plc/videos",
  title: "XG5000 PLC 유튜브 강의 모음: 주제별 | EleMaster",
  description: "전기기능장 실기 PLC를 배우는 유튜브 강의를 주제별로 모았습니다. XG5000 설치, 자기유지, 타이머, 카운터, 비교와 계산, 순차 제어, 타임차트 강의를 한 화면에서 봅니다.",
})

export default async function PlcVideosPage() {
  const by = await loadPlcVideos()
  const rows = TOPICS.map((t) => ({ t, videos: by.get(t.name) ?? [] })).filter((x) => x.videos.length > 0)
  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <p className="text-[13px] font-semibold tracking-wide text-muted">전기기능장 실기 PLC</p>
      <h1 className="mt-1 mb-4 text-[26px] sm:text-[28px] font-bold">유튜브 강의</h1>
      <Tabs at={1} page />
      <p className="mt-5 text-[16px] leading-relaxed max-w-2xl">기본개념과 같은 차례로 강의 {rows.reduce((n, x) => n + x.videos.length, 0)}개를 모았습니다. 회차별 문제와 풀이 영상은 <Link href="/plc/exam" className="text-rust font-semibold underline underline-offset-2">PLC 기출</Link>에 있습니다.</p>
      <nav aria-label="주제" className="mt-4 flex flex-wrap gap-2">
        {rows.map(({ t }) => <a key={t.slug} href={`#${t.slug}`} className="flex min-h-11 items-center rounded border border-line bg-paper px-3 text-[15px] hover:border-wood hover:text-rust">{t.name}</a>)}
      </nav>
      {rows.map(({ t, videos }) => (
        <section key={t.slug} aria-labelledby={t.slug} className="mt-9">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b-2 border-wood pb-2">
            <h2 id={t.slug} className="scroll-mt-20 text-[20px] font-bold">{t.name} <span className="text-[15px] font-normal text-muted tabular">{videos.length}</span></h2>
            <Link href={`/plc/${t.slug}`} className="text-[15px] font-semibold text-rust underline underline-offset-2">글과 래더로 보기</Link>
          </div>
          <div className="mt-4"><MediaGrid items={videos} cardClass="bg-paper border border-line rounded" /></div>
        </section>
      ))}
      <Rights />
    </main>
  )
}
