// 필답 섞어 풀기(2026-12-25 사용자: "응 필답 섞어 풀기 만들고")의 뽑는 규칙과 맞음·틀림 기록. 화면은 app/pildap/mix, 저장은 api/pildap/marks.
import type { Often, Q } from "@/lib/pildap"
import { shuffle } from "@/lib/random-exam"

/** 한 번에 푸는 문제 수: 실제 필답도 한 회에 10문제 */
export const SIZE = 10
/** 문제("80-5")마다 마지막으로 표시한 것과 그때 */
export type Marks = Record<string, { ok: boolean; at: number }>
export const keyOf = ({ r, n }: Q) => `${r}-${n}`

/** 시험에 나온 비율대로 유형을 뽑고, 유형마다 한 문제를 고른다. 18회 가운데 11번 나온 유형은 열 번 뽑으면 여섯 번쯤 들어간다.
 *  유형 안에서는 안 풀어 본 문제부터, 다 풀었으면 푼 지 오래된 문제부터. */
export function pickMix<T extends Q & { often: Often[] }>(pool: readonly T[], marks: Marks, random: () => number = Math.random): T[] {
  const kinds = new Map<string, T[]>()
  for (const q of pool) for (const k of q.often.length > 0 ? q.often.map((o) => o.what) : [keyOf(q)]) kinds.set(k, [...(kinds.get(k) ?? []), q])
  let rest = shuffle([...kinds.values()], random), left = Math.min(SIZE, rest.length)
  const step = () => rest.reduce((s, k) => s + k.length, 0) / left
  // 제 몫이 한 문제를 넘는 유형(계산문제만 뽑을 때의 %Z)은 꼭 넣고, 나머지로 다시 나눈다
  const picked: T[][] = []
  for (let big; (big = rest.filter((k) => k.length >= step())).length > 0; left -= big.length) {
    picked.push(...big)
    rest = rest.filter((k) => !big.includes(k))
  }
  // 유형을 나온 횟수만큼의 길이로 한 줄로 잇고, 같은 간격으로 짚는다
  const gap = step()
  let at = random() * gap
  for (const k of rest) {
    if (at < k.length) { picked.push(k); at += gap }
    at -= k.length
  }
  const out = new Set<T>()
  for (const k of picked) {
    const [q] = shuffle(k.filter((x) => !out.has(x)), random).sort((a, b) => (marks[keyOf(a)]?.at ?? 0) - (marks[keyOf(b)]?.at ?? 0))
    if (q) out.add(q)
  }
  return shuffle([...out], random)
}

/** 틀림으로 표시한 문제, 푼 지 오래된 것부터 */
export const wrongOf = <T extends Q>(pool: readonly T[], marks: Marks): T[] =>
  pool.filter((q) => marks[keyOf(q)]?.ok === false).sort((a, b) => marks[keyOf(a)].at - marks[keyOf(b)].at)
