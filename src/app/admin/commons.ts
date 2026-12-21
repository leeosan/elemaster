// 위키미디어 공용(commons.wikimedia.org)에서 그림 찾기 (2026-12-21). 관리자 브라우저에서 바로 부른다(키 없음, origin=* 로 허용됨).
// 서버에서 부르지 않는 까닭: 서버 여러 대가 같이 쓰는 주소는 위키미디어가 자주 막는다. 거르기·저장은 서버(media.addImages).

export type CommonsImage = { pageid: number; title: string; desc: string; artist: string; license: string; page: string; thumb: string; width: number; vector: boolean; photo: boolean }

const API = "https://commons.wikimedia.org/w/api.php"
const RESULTS = 20
const THUMB_WIDTH = 960
const MIMES = new Set(["image/svg+xml", "image/png", "image/jpeg", "image/gif", "image/webp"])
const RETRY_MS = [2000, 5000, 10000]   // 붐빌 때 기다렸다 다시

const text = (html: unknown) => (typeof html === "string" ? new DOMParser().parseFromString(html, "text/html").body.textContent ?? "" : "").replace(/\s+/g, " ").trim()
/** "No machine-readable author provided. X assumed (…)" → X, "User:X" → X */
const author = (s: string) => (s.match(/^No machine-readable author provided\. (.+?) assumed/)?.[1] ?? s).replace(/^User:/, "").slice(0, 100)
const noQuery = (u: unknown) => (typeof u === "string" ? u.split("?")[0] : "")

type Page = {
  pageid: number; title: string; index?: number
  imageinfo?: { mime?: string; width?: number; thumburl?: string; url?: string; descriptionurl?: string; extmetadata?: Record<string, { value?: unknown }> }[]
}

export async function searchCommons(query: string, stopped: () => boolean): Promise<CommonsImage[]> {
  const url = `${API}?${new URLSearchParams({
    action: "query", format: "json", formatversion: "2", origin: "*", generator: "search",
    gsrsearch: `${query} filetype:bitmap|drawing`, gsrnamespace: "6", gsrlimit: String(RESULTS),
    prop: "imageinfo", iiprop: "url|size|mime|extmetadata", iiurlwidth: String(THUMB_WIDTH), iiextmetadatafilter: "LicenseShortName|Artist|ImageDescription",
  })}`
  for (let n = 0; ; n++) {
    let why = "위키미디어에 연결하지 못했습니다"
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(15000) })
      const j = r.ok ? ((await r.json()) as { error?: { info?: string }; query?: { pages?: Page[] } }) : null
      if (j && !j.error) {
        return (j.query?.pages ?? []).sort((a, b) => (a.index ?? 0) - (b.index ?? 0)).flatMap((p) => {
          const i = p.imageinfo?.[0], m = i?.extmetadata
          if (!i || !MIMES.has(i.mime ?? "")) return []
          return [{
            pageid: p.pageid, title: p.title.replace(/^File:/, "").replace(/\.[a-z]+$/i, "").replace(/_/g, " ").slice(0, 200),
            desc: text(m?.ImageDescription?.value).slice(0, 600), artist: author(text(m?.Artist?.value)), license: text(m?.LicenseShortName?.value).slice(0, 40),
            page: noQuery(i.descriptionurl), thumb: noQuery(i.thumburl ?? i.url), width: i.width ?? 0, vector: i.mime === "image/svg+xml", photo: i.mime === "image/jpeg",
          }]
        })
      }
      why = `위키미디어가 지금 붐빕니다(${r.ok ? "검색 대기" : r.status}). 몇 분 뒤 [이어서] 를 누르세요`
    } catch { /* 시간 초과·끊김 → 다시 */ }
    if (n >= RETRY_MS.length || stopped()) throw new Error(why)
    await new Promise((ok) => setTimeout(ok, RETRY_MS[n]))
  }
}
