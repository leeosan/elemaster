import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@supabase/supabase-js"

// 실기 시뮬레이터 회원 전용 (2026-12-21 사용자): 빌드 파일 public/simulator/buildNNN/ 은 로그인한 회원만 받는다.
// 페이지(/simulator)만 막으면 빌드 주소로 직접 받을 수 있어서(운영 확인: index.html·wasm·data 모두 200) 파일 요청을 여기서 검사한다.
//  - 로그인 쿠키(@supabase/ssr 브라우저 클라이언트가 쓰는 sb-<ref>-auth-token)의 access token 을 getClaims(token) 으로 검사:
//    이 프로젝트는 ES256 서명 키라 공개 키(JWKS, 한 번 받아 둠)로 서버 안에서 서명·만료를 확인한다(Supabase 에 묻지 않음).
//  - 여기서는 세션을 갱신하지 않는다(갱신 토큰을 돌리면 브라우저 쪽과 어긋남). 만료된 토큰이면 막고,
//    /simulator 페이지의 브라우저 클라이언트가 세션을 갱신한 뒤 다시 열게 된다(시뮬레이터 칸은 페이지에서 로그인을 확인한 뒤에만 그려짐).
//  - 막을 때: index.html(또는 폴더 주소) = /simulator 로 보냄, 나머지 파일 = 401.
// XG5000 연동 프로그램(public/simulator/xgtbridge/*.zip)도 로그인한 회원만 받는다(2026-12-24 사용자: 비회원에게는 "로그인하면 받을 수 있습니다").
// 다른 경로는 이 함수를 거치지 않는다(아래 matcher).

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const COOKIE = `sb-${new URL(SUPABASE_URL).hostname.split(".")[0]}-auth-token`
const BASE64_PREFIX = "base64-"
const MAX_CHUNKS = 10

// 서명 검사용 (JWKS 를 이 인스턴스에 기억). 세션 저장·자동 갱신 끔.
const auth = createClient(SUPABASE_URL, ANON, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }).auth

/** 로그인 쿠키(나뉜 조각 .0 .1 … 포함)에서 access token 을 꺼낸다. 없거나 형식이 틀리면 null. */
function accessTokenFrom(req: NextRequest): string | null {
  let raw = req.cookies.get(COOKIE)?.value
  if (!raw) {
    const parts: string[] = []
    for (let i = 0; i < MAX_CHUNKS; i++) {
      const v = req.cookies.get(`${COOKIE}.${i}`)?.value
      if (v === undefined) break
      parts.push(v)
    }
    raw = parts.join("")
  }
  if (!raw) return null
  try {
    const json = raw.startsWith(BASE64_PREFIX) ? Buffer.from(raw.slice(BASE64_PREFIX.length), "base64url").toString("utf8") : decodeURIComponent(raw)
    const s = JSON.parse(json) as { access_token?: unknown } | unknown[]
    const token = Array.isArray(s) ? s[0] : s?.access_token
    return typeof token === "string" && token.split(".").length === 3 ? token : null
  } catch {
    return null
  }
}

async function isMember(req: NextRequest): Promise<boolean> {
  const token = accessTokenFrom(req)
  if (!token) return false
  try {
    const { data, error } = await auth.getClaims(token)
    return !error && typeof data?.claims?.sub === "string" && data.claims.role === "authenticated"
  } catch {
    return false
  }
}

export async function proxy(req: NextRequest) {
  if (await isMember(req)) return NextResponse.next()
  const path = req.nextUrl.pathname
  if (/\/build\d+\/?(index\.html)?$/.test(path)) {
    const url = req.nextUrl.clone()
    url.pathname = "/simulator"
    url.search = ""
    return NextResponse.redirect(url)
  }
  return new NextResponse("회원만 받을 수 있습니다(로그인 필요)", {
    status: 401,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  })
}

export const config = {
  matcher: ["/simulator/:build(build\\d+)", "/simulator/:build(build\\d+)/:path*", "/simulator/xgtbridge/:path*"],
}
