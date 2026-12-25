import Link from "next/link"
import { pageMeta } from "@/lib/seo"
import { anonClient } from "@/lib/supabase-server"
import { MEDIA_COLS, PILDAP, type Media } from "@/lib/media-url"
import { MediaGrid } from "@/app/cbt/RelatedMedia"
import { StudyVideoLink } from "@/app/components/SimVideoLink"
import { FIRST, LAST, OFTEN, PARTS, REPEATED, ROUNDS, SITE, TOTAL, partQs, qsOf, type Often } from "@/lib/pildap"
import { OftenBadge } from "./Often"

// 상단 메뉴 "필답" (2026-12-25 사용자). 전기기능장 실기 필답형: 회차별 문제(/pildap/round/80), 섞어 풀기(/pildap/mix) → 빈출 문제(/pildap/often) → 필수 암기 개념(/pildap/묶음) → 풀이 영상.
//  - 빈출 묶음과 암기 개념은 lib/pildap.ts 에서, 회차별 문제의 글은 DB pildap_questions 에서 나온다. 원문 사이트는 새 탭 링크로 함께 둔다.
//  - 영상은 관리자 "자료 관리" 에서 과목 "필답" 으로 붙인 공개 자료(media_links)만 나온다. 공개를 켜면 늦어도 5분 뒤 보인다.
//  - 영상 차례 = 제목의 회차("81회")가 큰 것부터, 같은 회차는 관리자가 정한 순서. 회차가 없는 제목은 맨 뒤.
export const revalidate = 300

export const metadata = pageMeta({
  path: "/pildap",
  title: "전기기능장 실기 필답: 회차별 기출문제 풀이와 빈출 문제 | EleMaster",
  description: "전기기능장 실기 필답형 63~80회 기출복원 문제를 그림과 풀이로 보고, 많이 나온 차례로 빈출 문제와 필수 암기 개념을 정리합니다. 풀이 영상도 바로 봅니다.",
})

const roundOf = (m: Media) => Number(m.title.match(/(\d{2,3})\s*회/)?.[1] ?? 0)

const A = "text-rust font-semibold underline underline-offset-2"
const CHIP = "border border-line rounded px-3 py-1.5 text-[15px] hover:border-wood hover:text-rust"
const H2 = "scroll-mt-20 border-b-2 border-wood pb-2 text-[22px] font-bold"
const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" } as const

const TWICE = OFTEN.filter((x) => x.qs.length === 2)

export default async function PildapPage() {
  const { data, error } = await anonClient().from("media_links").select(MEDIA_COLS)
    .eq("target", "subject").eq("subject", PILDAP).order("sort_order").order("id")
  const videos = ((data ?? []) as unknown as Media[]).sort((a, b) => roundOf(b) - roundOf(a))

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <p className="text-[13px] font-semibold tracking-wide text-muted">전기기능장 실기</p>
      <h1 className="mt-1 text-[26px] sm:text-[28px] font-bold">필답</h1>
      <p className="mt-2 text-[15px] leading-relaxed max-w-2xl">
        회차별 문제를 풀이와 함께 보고, 자주 나오는 문제와 외울 것을 정리하세요. 이 사이트로 공부하는 모습은 <StudyVideoLink />에서 볼 수 있습니다.
      </p>
      <nav aria-label="바로가기" className="mt-4 flex flex-wrap gap-2">
        {[["pildap-q", "회차별 문제"], ["pildap-r", "빈출 문제"], ["pildap-m", "필수 암기 개념"], ["pildap-v", "풀이 영상"]].map(([id, t]) => <a key={id} href={`#${id}`} className={`${CHIP} bg-paper`}>{t}</a>)}
      </nav>

      <section className="mt-8" aria-labelledby="pildap-q">
        <h2 id="pildap-q" className={H2}>회차별 문제</h2>
        <p className="mt-4 text-[15px] leading-relaxed max-w-2xl">
          {FIRST}회(2018년)부터 {LAST}회까지 기출복원 {TOTAL}문제입니다. 회차를 누르면 문제와 풀이, 영상을 한 화면에서 봅니다.
          섞어 풀기에서는 시험에 나온 비율대로 10문제를 뽑아 풉니다. 계산문제만 풀거나 틀린 문제만 다시 풀 수도 있습니다.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href={`/pildap/round/${LAST}`} className="bg-amp text-ink font-bold text-[16px] px-5 py-3 rounded hover:brightness-105">최근 회차 풀기</Link>
          <Link href="/pildap/often" className="border border-wood font-bold text-[16px] px-5 py-3 rounded hover:bg-paper">빈출순으로 풀기</Link>
          <Link href="/pildap/mix" prefetch={false} className="border border-wood font-bold text-[16px] px-5 py-3 rounded hover:bg-paper">섞어 풀기</Link>
        </div>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="회차 고르기">
          {[...ROUNDS].reverse().map((n) => <li key={n}><Link href={`/pildap/round/${n}`} prefetch={false} className={`${CHIP} flex min-h-11 items-center bg-paper tabular`}>{n}회</Link></li>)}
        </ul>
        <p className="mt-4 text-[14px] leading-relaxed text-muted max-w-2xl">
          원문은 램프를켜라 님이 만든 <a href={SITE} {...NEW_TAB} className={A}>electriciankorea.com</a> 에 있습니다.
        </p>
      </section>

      <section className="mt-10" aria-labelledby="pildap-r">
        <h2 id="pildap-r" className={H2}>빈출 문제</h2>
        <p className="mt-4 text-[15px] leading-relaxed max-w-2xl">
          {FIRST}~{LAST}회 필답을 모두 읽고 같은 유형끼리 묶었습니다. 규정이 바뀌어 지워진 문제를 뺀 {TOTAL}문제 가운데 {REPEATED}문제가 두 번 이상 나온 유형입니다.
          칸의 숫자가 나온 회차이고, 줄을 누르면 그 유형의 문제들과 외울 것으로 갑니다.
        </p>
        <OftenList rows={OFTEN.filter((x) => x.qs.length > 2)} />
        <details className="group mt-3">
          <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center rounded border border-wood px-4 text-[15px] font-semibold hover:bg-paper [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">두 번 나온 유형 {TWICE.length}개 더 보기</span><span className="hidden group-open:inline">두 번 나온 유형 접기</span>
          </summary>
          <OftenList rows={TWICE} />
        </details>
      </section>

      <section className="mt-10" aria-labelledby="pildap-m">
        <h2 id="pildap-m" className={H2}>필수 암기 개념</h2>
        <p className="mt-4 text-[15px] leading-relaxed max-w-2xl">
          {TOTAL}문제를 {PARTS.reduce((n, p) => n + p.topics.length, 0)}개 주제로 정리했습니다. 주제마다 그림과 외울 것이 있고, 답을 가려 두고 외울 수 있습니다.
        </p>
        <div className="mt-4 gap-4 md:columns-2">
          {PARTS.map((p) => (
            <section key={p.slug} className="mb-4 break-inside-avoid bg-paper border border-line rounded overflow-hidden">
              <h3>
                <Link href={`/pildap/${p.slug}`} className="flex items-baseline justify-between gap-3 bg-wood text-onwood px-4 py-3 hover:brightness-125">
                  <span className="text-[18px] font-bold">{p.name}</span><span className="shrink-0 text-[14px] tabular">{partQs(p).size}문제</span>
                </Link>
              </h3>
              <ul>
                {p.topics.map((t) => (
                  <li key={t.id} className="border-b border-line last:border-0">
                    <Link href={`/pildap/${p.slug}#${t.id}`} className="flex items-center justify-between gap-3 px-4 py-2.5 text-[15px] hover:bg-board">
                      <span>{t.name}</span><span className="shrink-0 text-[14px] text-muted tabular">{qsOf(t).length}번</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>

      <section className="mt-10" aria-labelledby="pildap-v">
        <h2 id="pildap-v" className={H2}>풀이 영상 {videos.length > 0 && <span className="text-[15px] font-normal text-muted tabular">{videos.length}</span>}</h2>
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

/** 빈출 유형: 이름·횟수와 63~80회 칸(나온 회차만 색칠) */
function OftenList({ rows }: { rows: Often[] }) {
  return (
    <ul className="mt-4 bg-paper border border-line rounded overflow-hidden">
      {rows.map((x) => (
        <li key={x.what} className="border-b border-line last:border-0">
          <Link href={`/pildap/often#f${OFTEN.indexOf(x) + 1}`} className="block px-4 py-3 hover:bg-gray-50 md:grid md:grid-cols-[minmax(0,1fr)_28rem] md:items-center md:gap-6">
            <span className="flex items-baseline justify-between gap-3">
              <span className="text-[16px] font-semibold leading-snug">{x.what}</span>
              <OftenBadge n={x.qs.length} />
            </span>
            <span className="sr-only">{x.qs.map((q) => `${q.r}회`).join(", ")}</span>
            <span aria-hidden className="mt-2 grid grid-cols-18 gap-0.5 md:mt-0">
              {ROUNDS.map((r) => x.qs.some((q) => q.r === r) ? <span key={r} className="h-5 rounded-[2px] bg-rust text-center text-[11px] font-bold leading-5 text-onwood tabular">{r}</span> : <span key={r} className="h-5 rounded-[2px] bg-board" />)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
