// 서버 전용 Supabase 도우미 (route handler 에서만 import).
// 2026-12-18 보안 정리: 관리자·회원 확인을 서버에서 한다 (화면의 확인은 편의용일 뿐).
import { createServerClient } from "@supabase/ssr"
import { createClient as createPlainClient, type User } from "@supabase/supabase-js"
import { cookies } from "next/headers"
import { isAdminEmail } from "@/lib/admin"

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

/** 요청 쿠키의 로그인 세션으로 만든 클라이언트 (RLS = 그 사용자 권한). */
export async function sessionClient() {
  const cookieStore = await cookies()
  return createServerClient(URL, ANON, {
    cookies: {
      getAll() { return cookieStore.getAll() },
      // 토큰이 만료돼 서버에서 갱신되면 새 쿠키를 응답에 실어 브라우저와 어긋나지 않게 한다 (route handler 에서는 set 가능).
      setAll(list) {
        try { list.forEach(({ name, value, options }) => cookieStore.set(name, value, options)) } catch { /* 서버 컴포넌트에서 부르면 무시 */ }
      },
    },
  })
}

/** 로그인한 사용자 (없으면 null). getUser 는 Supabase 인증 서버에 토큰을 확인한다. */
export async function getSessionUser(): Promise<User | null> {
  const supabase = await sessionClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user ?? null
}

/** 관리자면 그 사용자, 아니면 null.
 *  DB 의 admins 표(is_admin(), docs/db/2026-12-18-security.sql ②)로 확인한다.
 *  ② 를 실행하기 전(함수 없음)에만 예전 이메일 확인으로 대신한다. */
export async function requireAdmin(): Promise<User | null> {
  return (await checkAdmin()).user
}

/** requireAdmin 과 같은 확인, 거절 까닭까지: 401 = 로그인 안 됨, 403 = 관리자 아님. */
export async function checkAdmin(): Promise<{ user: User | null; status: 200 | 401 | 403 }> {
  const supabase = await sessionClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { user: null, status: 401 }
  const { data, error } = await supabase.rpc("is_admin")
  if (!error) return data === true ? { user, status: 200 } : { user: null, status: 403 }
  const missing = error.code === "PGRST202" || error.code === "42883" || /is_admin/.test(error.message ?? "")
  return missing && isAdminEmail(user.email) ? { user, status: 200 } : { user: null, status: 403 }
}

/** 로그인 없는(anon) 클라이언트: 예전 route 가 쓰던 권한과 같다. */
export function anonClient() {
  return createPlainClient(URL, ANON, { auth: { persistSession: false } })
}

/** service role 클라이언트: RLS 를 건너뛰므로 requireAdmin 을 통과한 뒤에만 쓴다. */
export function serviceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY 없음")
  return createPlainClient(URL, key, { auth: { persistSession: false } })
}
