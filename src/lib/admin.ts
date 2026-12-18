// 관리자 판별 (2026-12-18 보안 정리: 여섯 파일에 흩어져 있던 상수를 한 곳으로).
// 화면(클라이언트)의 관리자 표시는 편의용이고, 실제 권한 확인은 서버 경로(src/lib/supabase-server.ts requireAdmin)와 DB RLS 가 한다.
export const ADMIN_EMAIL = "jaetech01@gmail.com"

export function isAdminEmail(email: string | null | undefined): boolean {
  return !!email && email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
}
