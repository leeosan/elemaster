import { Fragment } from "react"
import Link from "next/link"
import { anonClient } from "@/lib/supabase-server"
import { EXAM_SCHEDULE, EXAM_YEAR } from "@/lib/exam-schedule"
import { PUBLIC_MAX_YEAR } from "@/lib/public-questions"
import { pageMeta } from "@/lib/seo"
import SimVideoLink, { IntroShortLink, StudyVideoLink } from "@/app/components/SimVideoLink"

export const metadata = pageMeta({
  path: "/",
  title: "전기기능장 필기 CBT·실기 3D 배선 시뮬레이터 | EleMaster",
  description: "전기기능장 필기 기출(2006~2018) CBT 와 해설, 실기 공개문제를 단계별로 연습하는 3D 배선 시뮬레이터, 실기 안내와 시험 일정.",
})

// 첫 화면 (2026-12-18 디자인 B). 문제 수·연도는 DB 에서 읽어 6시간마다 새로 만든다(없는 종목은 "준비 중").
// 공개 문제(PUBLIC_MAX_YEAR 까지)만 센다: 2019년 이후는 관리자 전용(2026-12-18 사용자).
export const revalidate = 21600

type ExamStat = { id: number; name: string; count: number; minYear: number | null; maxYear: number | null }

async function getExamStats(): Promise<ExamStat[]> {
  try {
    const db = anonClient()
    const { data: types } = await db.from("exam_types").select("id, name").eq("is_active", true).order("id")
    if (!types) return []
    return await Promise.all(types.map(async (t: { id: number; name: string }) => {
      const { count } = await db.from("questions").select("id", { count: "exact", head: true }).eq("exam_type_id", t.id).lte("year", PUBLIC_MAX_YEAR)
      let minYear: number | null = null, maxYear: number | null = null
      if (count) {
        const lo = await db.from("questions").select("year").eq("exam_type_id", t.id).lte("year", PUBLIC_MAX_YEAR).order("year", { ascending: true }).limit(1).maybeSingle()
        const hi = await db.from("questions").select("year").eq("exam_type_id", t.id).lte("year", PUBLIC_MAX_YEAR).order("year", { ascending: false }).limit(1).maybeSingle()
        minYear = lo.data?.year ?? null
        maxYear = hi.data?.year ?? null
      }
      return { id: t.id, name: t.name, count: count ?? 0, minYear, maxYear }
    }))
  } catch {
    return []
  }
}

function Section({ no, title, more, children }: { no: string; title: string; more?: { href: string; label: string }; children: React.ReactNode }) {
  return (
    <section className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-baseline gap-3 border-b-2 border-wood pb-2">
        <span className="text-[15px] font-bold text-rust tabular">{no}</span>
        <h2 className="text-[22px] font-bold">{title}</h2>
        {more && <Link href={more.href} className="ml-auto text-[14px] text-rust font-semibold hover:underline underline-offset-2">{more.label} →</Link>}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  )
}

export default async function Home() {
  const stats = await getExamStats()
  const master = stats.find(s => s.id === 1)
  const nf = new Intl.NumberFormat("ko-KR")

  return (
    <main className="bg-board text-ink pb-12">
      {/* 첫 화면 */}
      <section className="max-w-6xl mx-auto px-4 pt-10 pb-6 grid lg:grid-cols-[1.15fr_1fr] gap-8 items-center">
        <div>
          <p className="text-[13px] font-semibold tracking-wide text-muted">전기기능장 필기 · 실기</p>
          <h1 className="mt-2 text-[28px] sm:text-[32px] leading-[1.3] font-bold text-balance">
            필기는 기출{master?.count ? <> <span className="tabular">{nf.format(master.count)}</span>문제로,</> : "문제로,"}
            <br />실기는 3D 판넬에서 직접 배선해 봅니다
          </h1>
          <p className="mt-4 text-[16px] leading-relaxed max-w-xl">
            {master?.minYear && master?.maxYear ? <><span className="tabular">{master.minYear}~{master.maxYear}</span>년 </> : null}
            전기기능장 필기 기출을 CBT 로 풀고 해설·출제빈도를 봅니다.
            실기는 공개문제를 제어판 스케치부터 시운전·채점까지 단계별로 연습하는 시뮬레이터(데모)로 준비합니다.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/cbt/past?exam=1" className="bg-amp text-ink font-bold text-[16px] px-5 py-3 rounded hover:brightness-105">필기 CBT 풀기</Link>
            <Link href="/simulator" className="bg-paper border-2 border-wood text-ink font-bold text-[16px] px-5 py-[10px] rounded hover:bg-white">실기 시뮬레이터 데모</Link>
          </div>
          <p className="mt-4 text-[15px] leading-relaxed">실기·PLC·필답·필기를 한눈에: <IntroShortLink /></p>
        </div>
        <figure className="bg-paper border border-line rounded p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/home/sim_test.webp" width={1200} height={625} className="block w-full h-auto rounded-sm"
            alt="시뮬레이터 화면: 판넬 기기와 전선, 오른쪽에 자동 동작 시험 결과 칸" />
          <figcaption className="px-1 pt-2 text-[13px] text-muted">공개문제 1번 · ⑦ 시운전 [자동 동작 시험] 화면 (시뮬레이터 build124 때 찍은 그림)</figcaption>
        </figure>
      </section>

      <Section no="01" title="필기 CBT" more={{ href: "/cbt", label: "종목 고르기" }}>
        {/* relative: 표 안 칸이 absolute(sr-only 등)가 되어도 이 상자 밖으로 나가 휴대폰 화면을 옆으로 밀지 않게(2026-12-26). 풀기 머리 칸은 2026-12-30 부터 휴대폰에서 숨김 */}
        <div className="bg-paper border border-line rounded overflow-x-auto relative">
          <table className="w-full text-[15px]">
            <thead>
              <tr className="text-left text-[13px] text-muted border-b border-line">
                <th className="px-4 max-[359px]:px-2 py-2.5 font-semibold">종목</th>
                <th className="px-4 max-[359px]:px-2 py-2.5 font-semibold text-right">기출 문제</th>
                <th className="px-4 max-[359px]:px-2 py-2.5 font-semibold">연도</th>
                <th className="px-4 py-2.5 font-semibold hidden sm:table-cell">풀기</th>
              </tr>
            </thead>
            <tbody>
              {stats.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-4 text-muted">문제 수를 불러오지 못했습니다. <Link href="/cbt" className="text-rust underline">필기 CBT</Link> 에서 고르세요.</td></tr>
              )}
              {stats.map((s, i) => {
                const last = i === stats.length - 1
                const play = s.count ? (
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/cbt/past?exam=${s.id}`} className="bg-wood text-onwood text-[14px] font-semibold px-3 py-1.5 rounded whitespace-nowrap">과년도 풀기</Link>
                    <Link href={`/cbt/start?exam=${s.id}&mode=random`} className="border border-wood text-ink text-[14px] font-semibold px-3 py-1.5 rounded whitespace-nowrap">랜덤 모의고사</Link>
                    {s.id === 1 && <Link href="/ai-mock" className="border border-wood text-ink text-[14px] font-semibold px-3 py-1.5 rounded whitespace-nowrap">AI 모의고사</Link>}
                    {s.id === 1 && <Link href="/concepts" className="border border-wood text-ink text-[14px] font-semibold px-3 py-1.5 rounded whitespace-nowrap">필수개념</Link>}
                    {s.id === 1 && <Link href="/principles" className="border border-wood text-ink text-[14px] font-semibold px-3 py-1.5 rounded whitespace-nowrap">3분 원리</Link>}
                  </div>
                ) : (
                  <span className="text-[14px] text-muted">준비 중</span>
                )
                // 폭 640 밑(휴대폰)은 풀기 칸을 숨기고 같은 단추를 종목 아래 줄(세 칸 합침)에 둔다: 전에는 표 오른쪽 밖에 숨어 옆으로 밀어야 보였다(2026-12-30). 폭 359 이하는 칸 옆 여백 8px(폴드 바깥 화면 344·320 에서도 세 칸이 상자 안에)
                return (
                  <Fragment key={s.id}>
                    <tr className={last ? undefined : "sm:border-b border-line"}>
                      <td className="px-4 max-[359px]:px-2 py-3 font-semibold whitespace-nowrap">{s.name}</td>
                      <td className="px-4 max-[359px]:px-2 py-3 text-right tabular whitespace-nowrap">{s.count ? `${nf.format(s.count)}문제` : <span className="text-muted">-</span>}</td>
                      <td className="px-4 max-[359px]:px-2 py-3 tabular whitespace-nowrap">{s.minYear && s.maxYear ? `${s.minYear}~${s.maxYear}` : <span className="text-muted">-</span>}</td>
                      <td className="hidden sm:table-cell px-4 py-3">{play}</td>
                    </tr>
                    <tr className={last ? "sm:hidden" : "sm:hidden border-b border-line"}>
                      <td colSpan={3} className="px-4 max-[359px]:px-2 pb-3">{play}</td>
                    </tr>
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[13px] text-muted">랜덤 모의고사는 과년도 기출에서, AI 모의고사는 새로 만든 예상문제에서 나옵니다. 모의고사·오답 저장·AI 풀이는 로그인 후 쓸 수 있습니다.</p>
        <p className="mt-4 text-[15px] leading-relaxed">이 사이트로 필기와 필답을 공부하는 모습은 <StudyVideoLink />에서 볼 수 있습니다.</p>
      </Section>

      <Section no="02" title="실기">
        <div className="grid md:grid-cols-2 gap-4">
          <Link href="/simulator" className="group bg-paper border border-line rounded overflow-hidden hover:border-wood">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/home/sim_conduit.webp" width={800} height={417} alt="시뮬레이터 배관 작업 화면" className="block w-full h-40 object-cover" />
            <div className="p-4">
              <div className="flex items-center gap-2">
                <h3 className="text-[17px] font-bold group-hover:text-rust">3D 배선 시뮬레이터</h3>
                <span className="text-[12px] font-semibold px-1.5 py-0.5 rounded border border-rust text-rust">데모 build133</span>
                <span className="text-[12px] font-semibold px-1.5 py-0.5 rounded bg-wood text-onwood">회원 전용</span>
              </div>
              <p className="mt-1.5 text-[14px] leading-relaxed">공개문제 1~10번을 ① 제어판 스케치부터 ⑦ 시운전·채점까지 단계별로 연습합니다. <b className="whitespace-nowrap">PLC 연결 가능</b>: XG5000 시뮬레이터와 이어 직접 짠 래더로 돌려 볼 수 있습니다.</p>
              <p className="mt-2 text-[13px] text-muted">PC 크롬·엣지 권장 · 약 13MB · 의견 보내기</p>
            </div>
          </Link>
          <Link href="/electrician/silgi" className="group bg-paper border border-line rounded p-4 hover:border-wood flex flex-col">
            <h3 className="text-[17px] font-bold group-hover:text-rust">전기기능사 실기 · CraftsMan</h3>
            <p className="mt-1.5 text-[14px] leading-relaxed">희채의 전기교실 정희채 선생님의 3D 시뮬레이터 CraftsMan 받기와 사용법 영상.
              후학을 위해 허락해 주신 정희채 선생님께 감사드립니다.</p>
            <span className="mt-auto pt-3 text-[14px] text-rust font-semibold">안내 보기 →</span>
          </Link>
        </div>
        <p className="mt-4 text-[15px] leading-relaxed">
          처음 준비한다면 <Link href="/silgi-guide" className="text-rust font-semibold underline underline-offset-2">전기기능장 실기 안내</Link>에서
          시험 구성·준비물·단계별 연습법을 먼저 보고, <Link href="/simulator" className="text-rust font-semibold underline underline-offset-2">전기기능장 실기 시뮬레이터</Link>로 넘어가세요.
          시뮬레이터로 연습하는 모습은 <SimVideoLink />에서 볼 수 있습니다.
          필답형은 <Link href="/pildap" className="text-rust font-semibold underline underline-offset-2">필답</Link>에서 기출문제와 풀이 영상으로 준비합니다.
        </p>
      </Section>

      <Section no="03" title="공부 도구">
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 border-t border-line">
          {[
            { href: "/mypage", t: "나의 학습", d: "오답노트·학습 기록 (로그인)" },
            { href: "/calculator", t: "공학용계산기", d: "CASIO FX-991CW 사용법" },
            { href: "/tools/karnaugh", t: "카르노맵", d: "논리식 간략화 도구" },
            { href: "/community", t: "커뮤니티", d: "자유게시판·질문답변·합격후기" },
            { href: "/electrician", t: "전기기능사", d: "전기기능사 필기·실기 안내" },
            { href: "/pildap", t: "필답", d: "전기기능장 실기 필답 기출·풀이 영상" },
          ].map(x => (
            <li key={x.href} className="border-b border-line">
              <Link href={x.href} className="flex items-baseline justify-between gap-3 py-3 group">
                <span className="font-semibold text-[15px] group-hover:text-rust">{x.t}</span>
                <span className="text-[13px] text-muted text-right">{x.d}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section no="04" title={`${EXAM_YEAR}년 전기기능장 시험 일정`} more={{ href: "/exam-info", label: "시험정보" }}>
        <div className="bg-paper border border-line rounded overflow-x-auto">
          <table className="w-full text-[15px] tabular">
            <thead>
              <tr className="text-left text-[13px] text-muted border-b border-line">
                <th className="px-4 py-2.5 font-semibold">회차</th>
                <th className="px-4 py-2.5 font-semibold">구분</th>
                <th className="px-4 py-2.5 font-semibold">원서접수</th>
                <th className="px-4 py-2.5 font-semibold">시험</th>
                <th className="px-4 py-2.5 font-semibold">합격발표</th>
              </tr>
            </thead>
            <tbody>
              {EXAM_SCHEDULE.map((r, i) => (
                <tr key={i} className="border-b border-line last:border-0">
                  <td className="px-4 py-2.5 whitespace-nowrap">{i % 2 === 0 ? r.round : ""}</td>
                  <td className="px-4 py-2.5 font-semibold">{r.kind}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap">{r.apply}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap">{r.exam}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap">{r.result}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[13px] text-muted">원서접수는 Q-Net 에서, 첫날 10:00 ~ 마지막 날 18:00. 일정은 Q-Net 공고로 다시 확인하세요.</p>
      </Section>
    </main>
  )
}
