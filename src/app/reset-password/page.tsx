"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { createClient, type SupabaseClient } from "@supabase/supabase-js"

// 비밀번호 찾기 (2026-12-26): 로그인 화면의 "비밀번호 찾기" 가 가리키는 이 페이지가 없어 404 였다.
//  ① 이메일을 적으면 Supabase 가 링크를 메일로 보낸다 → ② 링크를 누르면 이 주소로 돌아와(#access_token=…) 새 비밀번호를 정한다.
// 사이트 공용 클라이언트(lib/supabase.ts)는 PKCE 방식이라 링크를 요청한 브라우저에서만 열린다. PC 에서 요청하고 휴대폰 메일 앱에서
// 여는 일이 흔해서, 이 페이지만 어느 기기에서 열어도 되는 implicit 방식의 클라이언트를 따로 쓴다.
// 링크로 얻은 세션은 이 탭(sessionStorage)에만 두고 비밀번호를 바꾸면 끊는다(로그인 쿠키에는 넣지 않음).
// 메일이 나가려면 Supabase 대시보드에 돌아올 주소(Redirect URLs)와 메일 서버(SMTP)가 있어야 한다. SMTP 가 없으면 Supabase 팀원 주소로만 나간다.

let client: SupabaseClient | undefined
/** 이 페이지 전용 인증 클라이언트. 브라우저에서만(effect·단추) 부른다. */
function recoveryAuth() {
  client ??= createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: {
      flowType: "implicit",
      detectSessionInUrl: false,
      autoRefreshToken: false,
      storage: window.sessionStorage,
      storageKey: "elemaster-reset-password",
    },
  })
  return client.auth
}

// Supabase Auth 오류 코드 → 화면 글
const ERRORS: Record<string, string> = {
  over_email_send_rate_limit: "메일을 잇달아 보낼 수 없습니다. 1분쯤 뒤에 다시 눌러 주세요.",
  email_address_invalid: "이메일 주소를 확인해 주세요.",
  same_password: "지금 쓰는 비밀번호와 같습니다. 다른 비밀번호를 입력해 주세요.",
  weak_password: "너무 쉬운 비밀번호입니다. 더 길게, 글자와 숫자를 섞어 주세요.",
}

const INPUT = "w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
const BUTTON = "block w-full py-3 bg-blue-600 text-white text-center rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
const TEXT_BUTTON = "block w-full text-sm text-blue-600 font-semibold hover:underline"

export default function ResetPasswordPage() {
  const [step, setStep] = useState<"check" | "ask" | "sent" | "new" | "done">("check")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // 메일의 링크로 왔으면 새 비밀번호 칸, 아니면 이메일 칸
  useEffect(() => {
    async function enter() {
      const hash = new URLSearchParams(window.location.hash.slice(1))
      const access_token = hash.get("access_token")
      const refresh_token = hash.get("refresh_token")
      const { data: { session } } = access_token && refresh_token
        ? await recoveryAuth().setSession({ access_token, refresh_token })
        : await recoveryAuth().getSession()
      // 토큰이 주소와 방문 기록에 남지 않게 지운다
      if (window.location.hash) window.history.replaceState(null, "", window.location.pathname)
      if (session) {
        setEmail(session.user.email ?? "")
        setStep("new")
        return
      }
      if (access_token || hash.has("error")) setError("링크가 만료됐거나 이미 쓴 링크입니다. 링크를 다시 받아 주세요.")
      setStep("ask")
    }
    enter().catch(() => setStep("ask"))
  }, [])

  async function sendLink() {
    setLoading(true)
    setError("")
    const { error } = await recoveryAuth().resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` })
    if (error) setError(ERRORS[error.code ?? ""] ?? "메일을 보내지 못했습니다. 잠시 뒤 다시 해 주세요.")
    else setStep("sent")
    setLoading(false)
  }

  async function changePassword() {
    setLoading(true)
    setError("")
    const { error } = await recoveryAuth().updateUser({ password })
    if (error) setError(ERRORS[error.code ?? ""] ?? "비밀번호를 바꾸지 못했습니다. 다시 눌러 보고, 안 되면 링크를 다시 받아 주세요.")
    else {
      await recoveryAuth().signOut({ scope: "local" }) // 다른 기기의 로그인은 비밀번호가 바뀔 때 서버가 끊는다
      setStep("done")
    }
    setLoading(false)
  }

  function askAgain() {
    setError("")
    setStep("ask")
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-blue-600">⚡ EleMaster</h1>
          <p className="text-gray-500 text-sm mt-1">{step === "new" ? "새 비밀번호 정하기" : "비밀번호 찾기"}</p>
        </div>
        {error && <div role="alert" className="bg-red-50 text-red-500 text-sm p-3 rounded-lg mb-4">{error}</div>}

        {step === "check" && <p className="text-center text-sm text-gray-500">확인 중...</p>}

        {step === "ask" && (
          <form className="space-y-4" onSubmit={e => { e.preventDefault(); sendLink() }}>
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1">가입한 이메일</label>
              <input id="email" type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="이메일 입력" className={INPUT} />
            </div>
            <button disabled={loading} className={BUTTON}>{loading ? "보내는 중..." : "비밀번호 바꾸는 링크 받기"}</button>
            <p className="text-sm text-gray-500">카카오나 구글로 가입했으면 비밀번호가 없습니다. 로그인 화면에서 카카오·구글 단추를 눌러 주세요.</p>
          </form>
        )}

        {step === "sent" && (
          <div className="space-y-4 text-center text-sm text-gray-700">
            <p role="status"><b>{email}</b><br />가입된 이메일이면 비밀번호 바꾸는 링크가 곧 도착합니다. 메일의 링크를 눌러 주세요.</p>
            <p className="text-gray-500">몇 분이 지나도 없으면 스팸함을 확인해 주세요.</p>
            <button type="button" onClick={askAgain} className={TEXT_BUTTON}>이메일 확인하고 다시 보내기</button>
          </div>
        )}

        {step === "new" && (
          <form className="space-y-4" onSubmit={e => { e.preventDefault(); changePassword() }}>
            <div>
              <label htmlFor="account" className="block text-sm font-semibold text-gray-700 mb-1">이메일</label>
              <input id="account" type="email" readOnly autoComplete="username" value={email} className={`${INPUT} bg-gray-100 text-gray-500`} />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-1">새 비밀번호</label>
              <div className="relative">
                <input id="password" type={showPw ? "text" : "password"} required minLength={6} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="6자 이상" className={`${INPUT} pr-16`} />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">{showPw ? "숨기기" : "보기"}</button>
              </div>
            </div>
            <button disabled={loading} className={BUTTON}>{loading ? "바꾸는 중..." : "비밀번호 바꾸기"}</button>
            <button type="button" onClick={askAgain} className={TEXT_BUTTON}>링크 다시 받기</button>
          </form>
        )}

        {step === "done" ? (
          <div className="space-y-4">
            <p role="status" className="text-center text-sm text-gray-700">비밀번호를 바꿨습니다. 새 비밀번호로 로그인해 주세요.</p>
            <Link href="/login" className={BUTTON}>로그인</Link>
          </div>
        ) : (
          <p className="mt-6 text-center"><Link href="/login" className="text-sm text-gray-500 hover:text-gray-700">로그인으로 돌아가기</Link></p>
        )}
      </div>
    </div>
  )
}
