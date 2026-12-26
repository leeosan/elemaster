// 필기 자료(media_links) 주소 해석: 유튜브·인스타그램. 2026-12-21
// 관리자 화면(붙여 넣는 즉시 미리보기)과 서버(저장 전에 다시 해석, 브라우저가 보낸 id 를 믿지 않음)가 같이 쓴다.
// 저장하는 주소는 표준형 하나로 맞춘다. 영상·게시물 하나의 주소만 받는다(채널·재생목록·계정·스토리 주소는 거절).

// image = 위키미디어 공용 그림(2026-12-21): 관리자 "새 자료 찾기 → 그림" 으로만 들어온다. 저작권 글(만든 이·라이선스)은 source, 원본 쪽 주소는 url, 그림은 thumbnail_url.
export type MediaProvider = "youtube" | "instagram" | "image"

export type ParsedMedia = {
  provider: MediaProvider
  externalId: string          // 유튜브 영상 id(11자) · 인스타 게시물 코드 · 그림은 주소만으로 알 수 없어 ""(서버가 저장된 것을 찾음)
  isVertical: boolean         // Shorts·Reels (9:16)
  startSeconds: number | null // 유튜브 t= / start=
  url: string                 // 저장하는 표준 주소
}

export type ParseResult = { ok: true; media: ParsedMedia } | { ok: false; error: string }

const YT_ID = /^[A-Za-z0-9_-]{11}$/
const IG_CODE = /^[A-Za-z0-9_-]{6,40}$/
const YT_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be", "www.youtu.be",
  "youtube-nocookie.com", "www.youtube-nocookie.com"])
const IG_HOSTS = new Set(["instagram.com", "www.instagram.com", "m.instagram.com"])

const fail = (error: string): ParseResult => ({ ok: false, error })

/** "90" · "90s" · "1m30s" · "1h2m3s" → 초 (1초~24시간). 못 읽거나 0 이면 null. */
export function parseStart(v: string | null | undefined): number | null {
  if (!v) return null
  const s = v.trim().toLowerCase()
  let n: number
  if (/^\d+s?$/.test(s)) n = parseInt(s, 10)
  else {
    const m = s.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/)
    if (!m || (!m[1] && !m[2] && !m[3])) return null
    n = Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0)
  }
  return Number.isFinite(n) && n > 0 && n <= 86400 ? n : null
}

const decodeSafe = (s: string) => { try { return decodeURIComponent(s) } catch { return s } }

export function parseMediaUrl(input: string): ParseResult {
  const raw = (input ?? "").trim()
  if (!raw) return fail("주소가 비었습니다")
  if (raw.length > 500) return fail("주소가 너무 깁니다(500자 넘음)")
  let u: URL
  try { u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : "https://" + raw) } catch { return fail("주소 형식이 아닙니다") }
  if (u.protocol !== "https:" && u.protocol !== "http:") return fail("주소 형식이 아닙니다")
  const host = u.hostname.toLowerCase()
  const parts = u.pathname.split("/").filter(Boolean)

  if (YT_HOSTS.has(host)) {
    let id: string | null = null
    let vertical = false
    if (host.endsWith("youtu.be")) id = parts[0] ?? null
    else if (parts[0] === "watch") id = u.searchParams.get("v")
    else if (["shorts", "embed", "live", "v", "e"].includes(parts[0] ?? "")) { id = parts[1] ?? null; vertical = parts[0] === "shorts" }
    if (!id) return fail(u.searchParams.get("list") ? "재생목록 주소는 넣을 수 없습니다(영상 하나의 주소를 넣으세요)" : "유튜브 영상 주소가 아닙니다(채널·검색·재생목록 주소 등)")
    if (!YT_ID.test(id)) return fail("유튜브 영상 id 형식이 아닙니다(11자)")
    const start = parseStart(u.searchParams.get("t") ?? u.searchParams.get("start"))
    return {
      ok: true,
      media: {
        provider: "youtube", externalId: id, isVertical: vertical, startSeconds: start,
        url: vertical ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}${start ? `&t=${start}s` : ""}`,
      },
    }
  }

  if (IG_HOSTS.has(host)) {
    // /p/코드 · /reel/코드 · /reels/코드 · /tv/코드, 앞에 계정 이름이 붙은 /계정/p/코드 도
    const i = parts.findIndex((p) => p === "p" || p === "reel" || p === "reels" || p === "tv")
    if (i < 0 || i > 1 || !parts[i + 1]) return fail("인스타그램 게시물 주소가 아닙니다(계정·스토리 주소 등)")
    const kind = parts[i], code = parts[i + 1]
    if (!IG_CODE.test(code)) return fail("인스타그램 게시물 코드 형식이 아닙니다")
    const vertical = kind === "reel" || kind === "reels"
    return {
      ok: true,
      media: {
        provider: "instagram", externalId: code, isVertical: vertical, startSeconds: null,
        url: `https://www.instagram.com/${vertical ? "reel" : kind === "tv" ? "tv" : "p"}/${code}/`,
      },
    }
  }

  if (host === "commons.wikimedia.org" && parts[0] === "wiki" && /^File:./i.test(decodeSafe(parts[1] ?? ""))) {
    return { ok: true, media: { provider: "image", externalId: "", isVertical: false, startSeconds: null, url: `https://commons.wikimedia.org${u.pathname}` } }
  }

  return fail("유튜브·인스타그램 주소만 넣을 수 있습니다")
}

/** 유튜브 썸네일(320×180, 약 19KB). 저장하지 않고 id 로 만든다. */
/** 화면에 보이는 자료 한 줄 (문제 화면 관련 영상·/videos 같이 씀). 서버 컴포넌트에서도 쓰므로 "use client" 파일이 아닌 여기 둔다. */
export type Media = {
  id: number
  provider: MediaProvider
  url: string
  external_id: string
  is_vertical: boolean
  start_seconds: number | null
  title: string
  source: string | null
  thumbnail_url: string | null
}

export const MEDIA_COLS = "id,provider,url,external_id,is_vertical,start_seconds,title,source,thumbnail_url"

export const youtubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`

// ── 연결 대상 ───────────────────────────────────────────────────────
export type MediaTarget = "exam" | "subject" | "chapter" | "topic" | "question"

/** 실기 필답 영상 묶음(/pildap, 2026-12-25): 과목 자리에 이 이름으로 붙인다. 필기 과목 목록(topic_tags)에 없는 이름이라 필기 문제 화면과 영상 강의에는 나오지 않는다. */
export const PILDAP = "필답"
/** 실기 PLC 영상 묶음(/plc, 2026-12-26). 단원 = 기본개념 주제 이름 또는 "80회 1일차"·"80회 전체"(lib/plc-exam.ts) */
export const PLC = "PLC"

export const TARGET_LABEL: Record<MediaTarget, string> = {
  exam: "기능장 전체", subject: "과목", chapter: "단원", topic: "주제", question: "문제",
}

/** 여러 줄 넣기의 대상 칸: 숫자 = 주제 id · "과목" · "과목/단원" · "전체". 실제로 있는지는 서버가 본다. */
export type TargetSpec =
  | { target: "exam" }
  | { target: "subject"; subject: string }
  | { target: "chapter"; subject: string; chapter: string }
  | { target: "topic"; topicId: number }

export function parseTargetSpec(s: string): { ok: true; spec: TargetSpec } | { ok: false; error: string } {
  const v = (s ?? "").trim()
  if (!v) return { ok: false, error: "연결 대상이 비었습니다(주제 id · 과목 · 과목/단원 · 전체)" }
  if (v === "전체") return { ok: true, spec: { target: "exam" } }
  if (/^\d+$/.test(v)) {
    const n = Number(v)
    return Number.isSafeInteger(n) && n > 0 ? { ok: true, spec: { target: "topic", topicId: n } } : { ok: false, error: "주제 id 가 올바르지 않습니다" }
  }
  if (v.includes("/")) {
    const [a, ...rest] = v.split("/")
    const subject = a.trim(), chapter = rest.join("/").trim()
    if (!subject || !chapter) return { ok: false, error: "과목/단원 형식이 아닙니다" }
    return { ok: true, spec: { target: "chapter", subject, chapter } }
  }
  return { ok: true, spec: { target: "subject", subject: v } }
}

/** 여러 줄 넣기 한 줄 → [주소, 대상, 설명]. 탭으로 나누고, 탭이 없으면 빈칸으로(설명은 나머지 전부). */
export function splitBulkLine(line: string): [string, string, string] {
  if (line.includes("\t")) {
    const [a = "", b = "", ...rest] = line.split("\t")
    return [a.trim(), b.trim(), rest.join(" ").trim()]
  }
  const m = line.trim().match(/^(\S+)(?:\s+(\S+))?(?:\s+([\s\S]*))?$/)
  return m ? [m[1] ?? "", m[2] ?? "", (m[3] ?? "").trim()] : ["", "", ""]
}

export const BULK_MAX_LINES = 50
