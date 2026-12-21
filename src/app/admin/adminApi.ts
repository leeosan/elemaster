// 관리자 화면 → 서버 경로(/api/admin/*) 부르기. 2026-12-18
// 응답이 없거나 실패하면 언제나 오류를 던진다(화면이 "불러오는 중" 에 멈추지 않게, 시간 상한 있음).

export class AdminApiError extends Error {
  constructor(message: string, public status: number) { super(message) }
}

async function call<T>(url: string, init: RequestInit, timeoutMs: number): Promise<T> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeoutMs)
  let res: Response
  try {
    res = await fetch(url, { ...init, cache: "no-store", signal: ctrl.signal })
  } catch (e) {
    clearTimeout(timer)
    if ((e as Error)?.name === "AbortError") throw new AdminApiError(`${Math.round(timeoutMs / 1000)}초 안에 서버 응답이 없습니다`, 0)
    throw new AdminApiError("서버에 연결하지 못했습니다(네트워크)", 0)
  }
  let body: { ok?: boolean; data?: T; error?: string; users?: unknown; success?: boolean } | null = null
  try { body = await res.json() } catch { /* 본문 없음 */ } finally { clearTimeout(timer) }
  if (!res.ok || body?.ok === false) {
    throw new AdminApiError(body?.error || `서버 응답 ${res.status}`, res.status)
  }
  return (body?.data ?? body) as T
}

/** /api/admin/op 의 작업 하나 (작업 이름은 서버 OPS 목록). */
export function adminOp<T = unknown>(op: string, args: Record<string, unknown> = {}, timeoutMs = 20000): Promise<T> {
  return call<T>("/api/admin/op", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ op, args }),
  }, timeoutMs)
}

/** 회원 목록 (/api/admin/users). */
export async function adminUsers<T = unknown>(): Promise<T[]> {
  const body = await call<{ users?: T[] }>("/api/admin/users", { method: "GET" }, 20000)
  return body.users ?? []
}

/** 회원 삭제 (/api/admin/delete-user). */
export function adminDeleteUser(userId: string): Promise<unknown> {
  return call("/api/admin/delete-user", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId }),
  }, 20000)
}

/** 문제 편집 그림 올리기 → 공개 주소. */
export async function adminUpload(file: File, questionId: number): Promise<string> {
  const form = new FormData()
  form.append("file", file)
  form.append("questionId", String(questionId))
  const data = await call<{ url: string }>("/api/admin/upload", { method: "POST", body: form }, 60000)
  return data.url
}

/** 자료 관리: 인스타 썸네일 올리기 → 공개 주소 (2026-12-21). */
export async function adminUploadMediaThumb(file: File): Promise<string> {
  const form = new FormData()
  form.append("file", file)
  form.append("purpose", "media")
  const data = await call<{ url: string }>("/api/admin/upload", { method: "POST", body: form }, 60000)
  return data.url
}

/** 잡은 오류를 화면 글로. */
export const errText = (e: unknown) => (e instanceof Error ? e.message : String(e))
