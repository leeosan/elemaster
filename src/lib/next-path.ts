// 로그인·회원가입 뒤 돌아갈 주소 (?next=/simulator 등). 2026-12-21 실기 시뮬레이터 회원 전용.
// 이 사이트 안 주소만 받는다: "/" 로 시작하고 "//"·"/\"(다른 사이트로 가는 주소)·제어 문자·너무 긴 값은 "/".

export function safeNext(raw: string | null | undefined): string {
  if (!raw || raw.length > 200) return "/"
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) return "/"
  if (/[\u0000-\u001f\u007f\\]/.test(raw)) return "/"
  return raw
}

/** 지금 주소의 ?next= (브라우저에서만, 서버에서는 "/"). */
export function nextFromLocation(): string {
  if (typeof window === "undefined") return "/"
  return safeNext(new URLSearchParams(window.location.search).get("next"))
}

/** 로그인·회원가입 링크에 돌아갈 주소를 붙인다 ("/" 면 붙이지 않음). */
export const withNext = (path: string, next: string) => (next === "/" ? path : `${path}?next=${encodeURIComponent(next)}`)
