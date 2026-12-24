import type { Metadata } from "next"

// 비밀번호 찾기(2026-12-24). 검색에 나올 화면이 아니고, 메일 링크로 열리는 주소가 다른 사이트에 전달되지 않게 한다.
export const metadata: Metadata = {
  title: "비밀번호 찾기 · EleMaster",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
}

export default function ResetPasswordLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow p-8 w-full max-w-md">{children}</div>
    </div>
  )
}
