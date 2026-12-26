import Link from "next/link"

// PLC 메뉴의 세 칸 (2026-12-26 사용자: 1.기본개념 2.PLC유투브강의 3.PLC기출)
const TABS = [["/plc", "기본개념"], ["/plc/videos", "유튜브 강의"], ["/plc/exam", "PLC 기출"]]

/** at = 켜 둘 칸. page = 지금 화면이 그 칸의 첫 화면 */
export default function Tabs({ at, page }: { at: 0 | 1 | 2; page?: boolean }) {
  return (
    <nav aria-label="PLC 메뉴" className="grid max-w-xl grid-cols-3 overflow-hidden rounded border border-wood">
      {TABS.map(([href, name], i) => (
        <Link key={href} href={href} aria-current={i !== at ? undefined : page ? "page" : "true"}
          className={`flex min-h-12 items-center justify-center text-[15px] font-bold sm:text-[16px] ${i > 0 ? "border-l border-wood" : ""} ${i === at ? "bg-wood text-onwood" : "bg-paper hover:bg-board"}`}>{name}</Link>
      ))}
    </nav>
  )
}
