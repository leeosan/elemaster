"use client"
import { useEffect, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { nextFromLocation, withNext } from "@/lib/next-path"
import { createResetClient, requestResult, type RequestResult } from "@/lib/password-reset"

const noSubscribe = () => () => {}
const RESEND_SECONDS = 60 // Supabase 가 같은 주소로 다시 보내 주는 간격

const ERRORS: Record<Exclude<RequestResult, "sent">, string> = {
  invalid: "이메일 주소를 다시 확인해주세요",
  busy: "요청이 너무 많습니다. 잠시 뒤에 다시 시도해주세요",
  network: "연결하지 못했습니다. 인터넷 연결을 확인하고 다시 시도해주세요",
}

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("")
  const [sentTo, setSentTo] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [wait, setWait] = useState(0)
  const next = useSyncExternalStore(noSubscribe, nextFromLocation, () => "/")
  const loginHref = withNext("/login", next)

  useEffect(() => {
    if (wait <= 0) return
    const t = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])

  async function send(address: string) {
    if (!address) { setError("이메일을 입력해주세요"); return }
    setLoading(true)
    setError("")
    const { error } = await createResetClient().auth.resetPasswordForEmail(address, {
      redirectTo: `${window.location.origin}/reset-password/new`,
    })
    const result = requestResult(error)
    if (result === "sent") { setSentTo(address); setWait(RESEND_SECONDS) }
    else setError(ERRORS[result])
    setLoading(false)
  }

  return (
    <>
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-blue-600">비밀번호 찾기</h1>
        {!sentTo && <p className="text-gray-500 text-sm mt-2">가입한 이메일로 새 비밀번호를 정하는 링크를 보내드립니다.</p>}
      </div>
      {error && <div role="alert" className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4">{error}</div>}
      {sentTo ? (
        <div className="space-y-4 text-sm text-gray-700">
          <p role="status" className="bg-blue-50 rounded-lg p-4 leading-relaxed break-words">
            <b>{sentTo}</b> 이메일로 가입한 계정이 있으면 메일이 도착합니다. 메일의 링크를 눌러 새 비밀번호를 정해주세요.
          </p>
          <p className="text-gray-500">몇 분이 지나도 오지 않으면 스팸함과 이메일 주소를 확인해주세요.</p>
          <button type="button" onClick={() => send(sentTo)} disabled={loading || wait > 0} className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50">
            {loading ? "보내는 중..." : wait > 0 ? `${wait}초 뒤에 다시 보낼 수 있습니다` : "메일 다시 보내기"}
          </button>
          <button type="button" onClick={() => { setSentTo(""); setError(""); setWait(0) }} className="w-full py-2 text-gray-600 hover:underline">다른 이메일로 받기</button>
        </div>
      ) : (
        <form noValidate onSubmit={e => { e.preventDefault(); send(email.trim()) }} className="space-y-4">
          <div>
            <label htmlFor="reset-email" className="block text-sm font-semibold text-gray-700 mb-1">이메일</label>
            <input id="reset-email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="이메일 입력" className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50">{loading ? "보내는 중..." : "재설정 메일 받기"}</button>
        </form>
      )}
      <div className="mt-6 bg-gray-50 rounded-lg p-4 text-sm text-gray-600 leading-relaxed">
        <b className="text-gray-700">카카오·구글로 가입하셨나요?</b><br />
        비밀번호 없이 로그인 화면의 카카오·구글 버튼으로 로그인하시면 됩니다.
      </div>
      <p className="mt-6 text-center text-sm"><Link href={loginHref} className="text-blue-600 font-semibold hover:underline">로그인으로 돌아가기</Link></p>
    </>
  )
}
