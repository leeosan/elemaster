import type { Metadata } from "next"
import "./globals.css"
import Header from "./components/Header"

export const metadata: Metadata = {
  title: "EleMaster · 전기기능장 필기 CBT와 실기 3D 배선 시뮬레이터",
  description: "전기기능장 필기 기출(2006~2018) CBT 모의고사·해설·출제빈도, 실기 공개문제 3D 배선 시뮬레이터, 시험 일정.",
  keywords: ["전기기능장", "전기기사", "전기기능사", "CBT", "기출문제", "모의고사", "필기", "과년도", "전기자격증"],
  authors: [{ name: "EleMaster" }],
  creator: "EleMaster",
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: "https://elemaster.kr",
    siteName: "EleMaster",
    title: "EleMaster · 전기기능장 필기 CBT와 실기 3D 배선 시뮬레이터",
    description: "전기기능장 필기 기출 CBT, 실기 공개문제 3D 배선 시뮬레이터",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "EleMaster - 전기 자격증 CBT",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "EleMaster · 전기기능장 필기 CBT와 실기 3D 배선 시뮬레이터",
    description: "전기기능장 필기 기출 CBT, 실기 공개문제 3D 배선 시뮬레이터",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  verification: {
    google: "46UUNj9fKGMb85ADvnrR4RqBkQmIeJ2x6Z969zCfM88",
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
        <link rel="canonical" href="https://elemaster.kr" />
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


