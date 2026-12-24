import type { Metadata } from "next"

// 검색 노출용 메타데이터 한 곳 (2026-12-24). 페이지마다 자기 주소 canonical·다른 제목·다른 설명문을 갖게 한다.
// 전에는 layout.tsx 의 <head> 에 canonical 이 홈 주소로 고정돼 모든 페이지가 "홈의 사본" 으로 표시됐다.
// "use client" 페이지는 metadata 를 낼 수 없어서 같은 폴더 layout.tsx 에서 pageMeta() 를 쓴다.
// 새 공개 페이지를 만들면 pageMeta 를 붙이고 src/app/sitemap.ts 에 더한다. 로그인해야 보이는 페이지는 index: false.
export const SITE_URL = "https://elemaster.kr"

const OG_IMAGE = { url: "/og-image.jpg", width: 1200, height: 630, alt: "EleMaster 전기기능장 실기 3D 배선 시뮬레이터 화면" }

type PageMeta = { path: string; title: string; description: string; index?: boolean; type?: "website" | "article" }

export function pageMeta({ path, title, description, index = true, type = "website" }: PageMeta): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type, locale: "ko_KR", siteName: "EleMaster", url: path, title, description, images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
    robots: { index, follow: true },
  }
}
