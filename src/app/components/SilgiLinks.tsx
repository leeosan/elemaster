import Link from "next/link"

/** 필기·시험정보 페이지에서 실기 쪽으로 가는 글자 링크. */
export default function SilgiLinks({ className = "" }: { className?: string }) {
  return (
    <aside className={`border border-line bg-paper rounded px-5 py-4 text-[15px] leading-relaxed ${className}`}>
      <p className="font-semibold">실기도 함께 준비한다면</p>
      <ul className="mt-1.5 space-y-1">
        <li><Link href="/silgi-guide" className="text-rust font-semibold underline underline-offset-2">전기기능장 실기 안내</Link> <span className="text-muted">시험 구성, 준비물, 단계별 연습법</span></li>
        <li><Link href="/simulator" className="text-rust font-semibold underline underline-offset-2">전기기능장 실기 3D 배선 시뮬레이터</Link> <span className="text-muted">공개문제 1~10번을 스케치부터 시운전까지, PLC(XG5000) 연결 가능</span></li>
      </ul>
    </aside>
  )
}
