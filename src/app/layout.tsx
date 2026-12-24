import type { Metadata } from "next"
import "./globals.css"
import Header from "./components/Header"
import { SITE_URL } from "@/lib/seo"

// canonical·제목·설명문은 페이지마다 pageMeta(src/lib/seo.ts)로 낸다. 여기에는 canonical 을 두지 않는다(하위 페이지가 물려받음).
// 소유 확인 태그: 구글은 지금 서치콘솔 확인에 쓰는 값을 늘 남기고 GOOGLE_SITE_VERIFICATION 이 있으면 더한다.
// 네이버는 서치어드바이저에서 받은 값(2026-12-24 lee). 다시 받으면 여기를 바꾸거나 환경변수 NAVER_SITE_VERIFICATION 에 넣는다.
const GOOGLE_VERIFICATION = "46UUNj9fKGMb85ADvnrR4RqBkQmIeJ2x6Z969zCfM88"
const googleExtra = process.env.GOOGLE_SITE_VERIFICATION?.trim()
const naver = process.env.NAVER_SITE_VERIFICATION?.trim() || "e867a5397c8ac4447325d1388cca9bf66e6001b7"

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "EleMaster",
  authors: [{ name: "EleMaster" }],
  creator: "EleMaster",
  verification: {
    google: googleExtra && googleExtra !== GOOGLE_VERIFICATION ? [GOOGLE_VERIFICATION, googleExtra] : GOOGLE_VERIFICATION,
    other: { "naver-site-verification": naver },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <head>
        {/* 글꼴 Pretendard (SIL OFL 1.1, 공식 배포 jsDelivr, 쓰는 글자만 나눠 받음) */}
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
      </head>
      <body className="antialiased">
        <Header />
        {children}
      </body>
    </html>
  )
}


