// 비밀번호 찾기 (2026-12-24): 재설정 메일 요청 + 메일 링크에서 새 비밀번호 저장.
// 사이트 공용 클라이언트(@/lib/supabase)를 쓰지 않고 따로 만드는 까닭:
//  - 공용(@supabase/ssr)은 PKCE 고정이라 메일을 요청한 그 브라우저에서만 링크가 열린다.
//    PC 에서 요청하고 휴대폰 메일 앱에서 여는 일이 흔해서, 어느 브라우저에서나 열리는 implicit 방식으로 보낸다.
//  - 세션을 저장하지 않는다(persistSession: false): 링크를 여는 것만으로는 로그인되지 않고, 이미 로그인한 계정도 바뀌지 않는다.
import { createClient } from "@supabase/supabase-js"

export function createResetClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: {
      flowType: "implicit",
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      storageKey: "elemaster-password-reset",
    },
  })
}

/** 회원가입과 같은 기준. */
export const MIN_PASSWORD = 6

export type RequestResult = "sent" | "invalid" | "busy" | "network"

/** 재설정 메일 요청 결과를 화면에 보일 것으로 바꾼다.
 *  가입 여부가 드러나지 않게, 가입한 주소일 때만 나는 오류(같은 주소로 1분 안에 다시 요청 = over_email_send_rate_limit, 메일 발송 실패 등)는
 *  없는 주소일 때(오류 없음)와 똑같이 "sent" 로 본다. 주소와 상관없이 나는 오류만 따로 알린다. */
export function requestResult(error: { name?: string; status?: number; code?: string } | null): RequestResult {
  if (!error) return "sent"
  if (error.name === "AuthRetryableFetchError" && !error.status) return "network"
  if (error.code === "validation_failed" || error.code === "email_address_invalid") return "invalid"
  if (error.code === "over_request_rate_limit") return "busy"
  return "sent"
}

/** 메일 링크가 붙여 준 주소 뒤 # 값에서 재설정용 토큰을 꺼낸다. 만료·이미 쓴 링크(#error=…)나 다른 링크면 null. */
export function recoveryTokens(hash: string): { access_token: string; refresh_token: string } | null {
  const p = new URLSearchParams(hash.replace(/^#/, ""))
  const access_token = p.get("access_token")
  const refresh_token = p.get("refresh_token")
  return p.get("type") === "recovery" && access_token && refresh_token ? { access_token, refresh_token } : null
}
