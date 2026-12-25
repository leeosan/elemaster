import Link from "next/link"
import { pageMeta } from "@/lib/seo"
import { anonClient } from "@/lib/supabase-server"
import { MEDIA_COLS, PILDAP, type Media } from "@/lib/media-url"
import { MediaGrid } from "@/app/cbt/RelatedMedia"

// 상단 메뉴 "필답" (2026-12-25 사용자). 전기기능장 실기 필답형: 기출복원 문제는 바깥 사이트(새 탭으로 걸기만, 문제를 옮겨 오지 않음), 풀이 영상은 여기서 재생.
//  - 영상은 관리자 "자료 관리" 에서 과목 "필답" 으로 붙인 공개 자료(media_links)만 나온다. 공개를 켜면 늦어도 5분 뒤 보인다.
//  - 영상 차례 = 제목의 회차("81회")가 큰 것부터, 같은 회차는 관리자가 정한 순서. 회차가 없는 제목은 맨 뒤.
export const revalidate = 300

const SITE = "https://www.electriciankorea.com/index.php"
// 그 사이트에서 회차별로 열 수 있는 것(2026-12-25 확인: 63~80회, 회차마다 10문제). 새 회차가 더해지면 LAST 만 올린다. SITE 를 그냥 열면 늘 최근 회차가 나온다.
const FIRST = 63, LAST = 80
const ROUNDS = Array.from({ length: LAST - FIRST + 1 }, (_, i) => LAST - i)

export const metadata = pageMeta({
  path: "/pildap",
  title: "전기기능장 실기 필답: 회차별 기출복원 문제와 풀이 영상 | EleMaster",
  description: "전기기능장 실기 필답형 기출복원 문제를 회차별로 열고, 같은 회차의 풀이 영상을 바로 재생합니다.",
})

const roundOf = (m: Media) => Number(m.title.match(/(\d{2,3})\s*회/)?.[1] ?? 0)

const A = "text-rust font-semibold underline underline-offset-2"
const CHIP = "border border-line rounded px-3 py-1.5 text-[15px] hover:border-wood hover:text-rust"
const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" } as const

export default async function PildapPage() {
  const { data, error } = await anonClient().from("media_links").select(MEDIA_COLS)
    .eq("target", "subject").eq("subject", PILDAP).order("sort_order").order("id")
  const videos = ((data ?? []) as unknown as Media[]).sort((a, b) => roundOf(b) - roundOf(a))

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <p className="text-[13px] font-semibold tracking-wide text-muted">전기기능장 실기</p>
      <h1 className="mt-1 text-[26px] sm:text-[28px] font-bold">필답</h1>
      <p className="mt-2 text-[15px] leading-relaxed max-w-2xl">
        회차를 골라 기출복원 문제를 먼저 풀고, 같은 회차의 풀이 영상으로 확인하세요.
      </p>

      <section className="mt-8" aria-labelledby="pildap-q">
        <h2 id="pildap-q" className="border-b-2 border-wood pb-2 text-[22px] font-bold">기출복원 문제</h2>
        <p className="mt-4 text-[15px] leading-relaxed max-w-2xl">
          {FIRST}회(2018년)부터 회차마다 10문제이고, 문제를 푼 뒤 답안을 열어 볼 수 있습니다.
          램프를켜라 님이 만든 사이트 electriciankorea.com 이 새 탭에서 열립니다.
        </p>
        <a href={SITE} {...NEW_TAB} className="mt-4 inline-block bg-amp text-ink font-bold text-[16px] px-5 py-3 rounded hover:brightness-105">최근 회차 풀기</a>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="회차 고르기">
          {ROUNDS.map((n) => (
            <li key={n}><a href={`${SITE}?sel_th=${n}`} {...NEW_TAB} className={`${CHIP} block bg-paper tabular`}>{n}회</a></li>
          ))}
          <li><a href={`${SITE}?sel_th=math`} {...NEW_TAB} className={`${CHIP} block bg-paper`}>계산문제만</a></li>
          <li><a href={`${SITE}?sel_th=all_random`} {...NEW_TAB} className={`${CHIP} block bg-paper`}>모든 회차 섞어서</a></li>
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="pildap-v">
        <h2 id="pildap-v" className="border-b-2 border-wood pb-2 text-[22px] font-bold">풀이 영상 {videos.length > 0 && <span className="text-[15px] font-normal text-muted tabular">{videos.length}</span>}</h2>
        {error ? <p className="mt-4 text-[15px] text-red-700">영상 목록을 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.</p>
          : videos.length === 0 ? <p className="mt-4 text-[15px] text-muted">아직 공개된 영상이 없습니다.</p>
          : <div className="mt-4"><MediaGrid items={videos} cardClass="bg-paper border border-line rounded" /></div>}
      </section>

      <p className="mt-10 text-[15px] leading-relaxed">
        작업형은 <Link href="/silgi-guide" className={A}>전기기능장 실기 안내</Link>와 <Link href="/simulator" className={A}>실기 시뮬레이터</Link>로 준비합니다.
      </p>
    </main>
  )
}
