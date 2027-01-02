// 이 기기에서 이미 푼 문제(2027-01-02): 원리를 마친 뒤 권하는 "비슷한 문제"에서 뺀다. DB 에는 맞힌 문제의 기록이 없어 브라우저에만 둔다.
//  - 3분 원리에 이어진 문제(principle-links.ts)만 적으므로 길어지지 않는다. 회원의 오답은 서버가 따로 뺀다(/api/principles/practice).
import { LINKED, practiceKeys } from "@/lib/principle-links"

const KEY = "elemaster_practice_seen_v1"
const KNOWN = new Set(LINKED.flatMap(practiceKeys))

export function seenQuestions(): Set<string> {
  try { return new Set((localStorage.getItem(KEY) ?? "").split(",").filter((k) => KNOWN.has(k))) } catch { return new Set() }
}
/** keys = q기출번호 · a새로 쓴 문제 번호 */
export function markSeen(keys: string[]) {
  const seen = seenQuestions(), before = seen.size
  for (const k of keys) if (KNOWN.has(k)) seen.add(k)
  if (seen.size > before) try { localStorage.setItem(KEY, [...seen].join(",")) } catch { /* 저장 못 함 */ }
}
