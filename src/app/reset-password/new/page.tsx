"use client"
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { createClient } from "@/lib/supabase"
import { createResetClient, MIN_PASSWORD, recoveryTokens } from "@/lib/password-reset"

type Step = "checking" | "form" | "badLink" | "offline" | "done"

export default function NewPasswordPage() {
  const [reset] = useState(createResetClient)
  const started = useRef(false)
  const [step, setStep] = useState<Step>("checking")
  const [account, setAccount] = useState({ id: "", email: "" })
  const [password, setPassword] = useState("")
  const [again, setAgain] = useState("")
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (started.current) return // 개발 모드의 두 번 실행 막기 (토큰은 한 번만 읽음)
    started.current = true
    async function open() {
      const tokens = recoveryTokens(window.location.hash)
      if (!tokens) { setStep("badLink"); return }
      const { data, error } = await reset.auth.setSession(tokens)
      if (error?.name === "AuthRetryableFetchError") { setStep("offline"); return } // 토큰을 주소에 남겨 새로고침으로 다시 열 수 있게
      window.history.replaceState(window.history.state, "", window.location.pathname) // 토큰을 주소·방문 기록에서 지움
      if (error || !data.user) { setStep("badLink"); return }
      setAccount({ id: data.user.id, email: data.user.email ?? "" })
      setStep("form")
    }
    open()
  }, [reset])

  async function save() {
    if (password.length < MIN_PASSWORD) { setError(`비밀번호는 ${MIN_PASSWORD}자 이상 입력해주세요`); return }
    if (password !== again) { setError("두 비밀번호가 서로 다릅니다"); return }
    setLoading(true)
    setError("")
    const { error } = await reset.auth.updateUser({ password })
    if (error) {
      if (error.code === "same_password") setError("지금 쓰는 비밀번호와 다른 비밀번호를 입력해주세요")
      else if (error.code === "weak_password") setError("너무 쉬운 비밀번호입니다. 더 길게, 글자와 숫자를 섞어주세요")
      else if (error.name === "AuthRetryableFetchError") setError("연결하지 못했습니다. 잠시 뒤에 다시 시도해주세요")
      else if (error.name === "AuthSessionMissingError" || error.status === 401 || error.status === 403) setStep("badLink")
      else setError("비밀번호를 바꾸지 못했습니다. 잠시 뒤에 다시 시도해주세요")
      setLoading(false)
      return
    }
    // 비밀번호를 바꿨으니 예전에 로그인해 둔 곳은 모두 로그아웃. 이 브라우저도 같은 계정이면 쿠키까지 지운다(다른 계정이면 그대로).
    await reset.auth.signOut({ scope: "global" })
    const site = createClient()
    const { data } = await site.auth.getSession()
    if (data.session?.user.id === account.id) await site.auth.signOut({ scope: "local" })
    setStep("done")
    setLoading(false)
  }

  return (
    <>
      <h1 className="text-2xl font-bold text-blue-600 text-center mb-6">새 비밀번호 정하기</h1>
      {step === "checking" && <p role="status" className="text-center text-sm text-gray-500">링크를 확인하는 중입니다...</p>}
      {step === "offline" && (
        <div className="space-y-4 text-sm text-gray-700">
          <p role="alert" className="bg-red-50 text-red-600 rounded-lg p-4">연결하지 못했습니다. 인터넷 연결을 확인해주세요.</p>
          <button type="button" onClick={() => window.location.reload()} className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700">다시 시도</button>
        </div>
      )}
      {step === "badLink" && (
        <div className="space-y-4 text-sm text-gray-700">
          <p role="alert" className="bg-red-50 text-red-600 rounded-lg p-4 leading-relaxed">링크가 만료되었거나 이미 사용되었습니다. 메일을 다시 받아주세요.</p>
          <Link href="/reset-password" className="block text-center w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700">재설정 메일 다시 받기</Link>
        </div>
      )}
      {step === "form" && (
        <form noValidate onSubmit={e => { e.preventDefault(); save() }} className="space-y-4">
          <p className="text-sm text-gray-600 text-center break-words"><b>{account.email}</b> 계정의 비밀번호를 바꿉니다.</p>
          {error && <div role="alert" className="bg-red-50 text-red-600 text-sm p-3 rounded-lg">{error}</div>}
          <input type="email" autoComplete="username" value={account.email} readOnly hidden />
          <div>
            <div className="flex justify-between mb-1">
              <label htmlFor="new-pw" className="text-sm font-semibold text-gray-700">새 비밀번호</label>
              <button type="button" onClick={() => setShowPw(!showPw)} className="text-sm text-gray-500 hover:text-gray-700">{showPw ? "숨기기" : "보기"}</button>
            </div>
            <input id="new-pw" type={showPw ? "text" : "password"} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} placeholder={`${MIN_PASSWORD}자 이상`} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
          </div>
          <div>
            <label htmlFor="new-pw2" className="block text-sm font-semibold text-gray-700 mb-1">새 비밀번호 확인</label>
            <input id="new-pw2" type={showPw ? "text" : "password"} autoComplete="new-password" value={again} onChange={e => setAgain(e.target.value)} placeholder="한 번 더 입력" className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50">{loading ? "바꾸는 중..." : "비밀번호 바꾸기"}</button>
        </form>
      )}
      {step === "done" && (
        <div className="space-y-4 text-sm text-gray-700">
          <p role="status" className="bg-blue-50 rounded-lg p-4 leading-relaxed">비밀번호를 바꿨습니다. 새 비밀번호로 로그인해주세요. 다른 기기에서는 모두 로그아웃됩니다.</p>
          <Link href="/login" className="block text-center w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700">로그인하기</Link>
        </div>
      )}
    </>
  )
}
