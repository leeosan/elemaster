"use client"
import Link from "next/link"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase"
import { ADMIN_EMAIL } from "@/lib/admin"
import { useRouter, usePathname } from "next/navigation"


export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push("/")
  }

  const isAdmin = user?.email === ADMIN_EMAIL
  const name = user ? (user.user_metadata?.name || user.email?.split("@")[0]) : ""

  // 메뉴 (2026-12-18 디자인 B: 이모지 빼고 글만, 링크·순서는 그대로 + 시뮬레이터 데모. 같은 날 기존 2D 실기 시뮬레이터(/silgi) 지움)
  // 2026-12-21: "영상 강의"(/videos) 를 실기 시뮬레이터 옆에 더함. 메뉴 사이 20→16px, 이름("…님")은 72px 넘으면 … 으로 줄임(관리자 로그인 1280px 에서 이름이 길어도 한 줄).
  // 2026-12-21: 첫 두 메뉴 글을 "기능장 필기 CBT"·"실기 시뮬레이터" 로 (PC 1280~1920·모바일 375 에서 한 줄 확인)
  // 2026-12-21: "최신 AI 복원문제"(/ai-cbt) 더함. 메뉴가 11개라 머리 띠만 폭을 넓힘(6xl→7xl, 관리자 로그인 1280px 에서 한 줄)
  // 2026-12-25: "소방기사"(/sobang, 준비 중 안내뿐)를 빼고 "필답"(/pildap) 더함(사용자). 기능장 실기라 실기 시뮬레이터 옆에 둠
  // 2026-12-26: "PLC"(/plc) 더함(사용자). 같은 실기라 필답 옆에 둠. 메뉴 12개도 관리자 로그인 1280px 에서 한 줄
  const NAV: { href: string; label: string; match: string }[] = [
    { href: "/cbt/past?exam=1", label: "기능장 필기 CBT", match: "/cbt" },
    { href: "/ai-cbt", label: "최신 AI 복원문제", match: "/ai-cbt" },
    { href: "/simulator", label: "실기 시뮬레이터", match: "/simulator" },
    { href: "/pildap", label: "필답", match: "/pildap" },
    { href: "/plc", label: "PLC", match: "/plc" },
    { href: "/videos", label: "영상 강의", match: "/videos" },
    { href: "/electrician", label: "전기기능사", match: "/electrician" },
    { href: "/mypage", label: "나의 학습", match: "/mypage" },
    { href: "/exam-info", label: "시험정보", match: "/exam-info" },
    { href: "/calculator", label: "공학용계산기", match: "/calculator" },
    { href: "/tools/karnaugh", label: "카르노맵", match: "/tools" },
    { href: "/community", label: "커뮤니티", match: "/community" },
  ]
  const isOn = (m: string) => pathname === m || pathname?.startsWith(m + "/")

  return (
    <header className="sticky top-0 z-50 bg-wood text-onwood">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 shrink-0" aria-label="EleMaster 처음으로">
          <span aria-hidden className="flex gap-[3px]">
            <span className="w-[5px] h-5 rounded-[1px] bg-phase-l1" />
            <span className="w-[5px] h-5 rounded-[1px] bg-phase-l2 ring-1 ring-onwood/30" />
            <span className="w-[5px] h-5 rounded-[1px] bg-phase-l3" />
          </span>
          <span className="text-[19px] font-bold tracking-tight text-onwood">EleMaster</span>
        </Link>

        {/* 데스크탑 메뉴 (넓은 화면만: 좁으면 글자가 줄바꿈되던 것 고침) */}
        <nav className="hidden xl:flex items-center gap-4 text-[14px] font-medium whitespace-nowrap">
          {NAV.map(n => (
            <Link key={n.href} href={n.href}
              className={`py-1 border-b-2 ${isOn(n.match) ? "border-amp text-onwood" : "border-transparent text-onwood/80 hover:text-onwood hover:border-onwood/40"}`}>
              {n.label}
            </Link>
          ))}
          {isAdmin && (
            <Link href="/admin" className="py-1 border-b-2 border-transparent text-amp font-bold hover:border-amp">관리자</Link>
          )}
        </nav>

        {/* 로그인/로그아웃 버튼 */}
        <div className="hidden xl:flex items-center gap-3 shrink-0 whitespace-nowrap">
          {user ? (
            <>
              <span className="max-w-[4.5rem] truncate text-[14px] text-onwood/85" title={`${name}님`}>{name}님</span>
              <button
                onClick={handleLogout}
                className="text-[14px] px-3 py-1.5 rounded border border-onwood/40 text-onwood hover:bg-onwood/10"
              >
                로그아웃
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-[14px] text-onwood/85 hover:text-onwood">로그인</Link>
              <Link href="/signup" className="text-[14px] font-semibold bg-amp text-ink px-3.5 py-1.5 rounded hover:brightness-105">
                회원가입
              </Link>
            </>
          )}
        </div>

        {/* 좁은 화면 메뉴 단추 */}
        <button
          className="xl:hidden text-[14px] px-3 py-1.5 rounded border border-onwood/40 text-onwood"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "닫기" : "메뉴"}
        </button>
      </div>
      <div className="phase-stripe" aria-hidden />

      {/* 좁은 화면 메뉴 */}
      {menuOpen && (
        <div className="xl:hidden bg-wood border-t border-onwood/15 px-4 py-2 grid grid-cols-2 sm:grid-cols-3 gap-x-4 text-[15px]">
          {NAV.map(n => (
            <Link key={n.href} href={n.href} onClick={() => setMenuOpen(false)}
              className={`py-2.5 border-b border-onwood/10 ${isOn(n.match) ? "text-amp font-semibold" : "text-onwood"}`}>
              {n.label}
            </Link>
          ))}
          {isAdmin && (
            <Link href="/admin" onClick={() => setMenuOpen(false)} className="py-2.5 border-b border-onwood/10 text-amp font-bold">관리자</Link>
          )}
          <div className="col-span-full flex items-center justify-between gap-3 py-3">
            {user ? (
              <>
                <span className="text-onwood/85">{name}님</span>
                <button onClick={handleLogout} className="px-3 py-1.5 rounded border border-onwood/40 text-onwood">로그아웃</button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMenuOpen(false)} className="text-onwood">로그인</Link>
                <Link href="/signup" onClick={() => setMenuOpen(false)} className="bg-amp text-ink font-semibold px-4 py-2 rounded">회원가입</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
