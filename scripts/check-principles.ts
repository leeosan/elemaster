// 3분 원리 점검: 차례(1→5)·그림 열쇠·필수개념 이름·기출(2018년까지, DB 정답과 같은지, 두 주제에 겹치지 않는지).
// 쓰는 법: npx tsx scripts/check-principles.ts  (.env.local 의 공개 주소·공개 키로 읽기만 한다)
import { config } from "dotenv"
import { LESSONS } from "../src/lib/principles"
import { FIGURES } from "../src/app/principles/figures"
import { CONCEPTS } from "../src/lib/concepts"
config({ path: ".env.local", quiet: true })

let owns = 0
const bad: string[] = [], used = new Set<string>(), ids = new Map<number, { slug: string; answer: number }>(), ais: typeof ids = new Map(), slugs = new Set<string>()
for (const l of LESSONS) {
  const fail = (m: string) => bad.push(`${l.slug}: ${m}`)
  if (slugs.has(l.slug)) fail("주소 겹침"); slugs.add(l.slug)
  if (!CONCEPTS.find((c) => c.slug === l.concept[0])?.topics.some((t) => t.name === l.concept[1])) fail(`필수개념 없음 ${l.concept}`)
  const steps = l.pages.map((p) => p.step)
  if ((l.pages.at(-1)!.k === "read" || l.pages.at(-1)!.k === "cover") || [...new Set(steps)].join("") !== "12345" || steps.some((s, i) => i > 0 && s < steps[i - 1])) fail(`단계 차례 ${steps.join("")}`)
  const pasts = l.pages.filter((p) => p.k === "past")
  if (pasts.length < 2 || pasts.length > 3) fail(`문제 ${pasts.length}개`)
  if (l.memo && (!l.source || !l.pages.some((p) => p.k === "cover") || !l.pages.some((p) => p.k === "read" && p.rows))) fail("외우는 주제: 출처·묶음표·가림판이 있어야 함")
  for (const p of l.pages) {
    if (p.k === "cover") continue
    for (const f of p.k === "past" ? [] : p.k === "ask" ? [p.fig, p.after] : [p.fig]) if (f) { used.add(f); if (!FIGURES[f]) fail(`그림 없음 ${f}`) }
    if (p.k === "ask" && !p.options[p.answer]) fail("답 번호")
    if (p.k === "read") for (const t of p.text) if (t.split("**").length % 2 === 0) fail(`** 짝 안 맞음: ${t}`)
    if (p.k === "past") {
      if (l.pages[p.back]?.k !== "read") fail(`back ${p.back}`)
      if (p.own) { owns++; if (p.own.options.length !== 4 || !p.own.options[p.answer - 1]) fail("연습 문제 보기"); continue }
      const m = p.ai ? ais : ids
      if (m.has(p.id)) fail(`문제 ${p.id} 이 ${m.get(p.id)!.slug} 와 겹침`)
      m.set(p.id, { slug: l.slug, answer: p.answer })
    }
  }
  if (!l.pages.some((p) => p.k === "read" && p.fig)) fail("그림이 하나도 없음")
}
for (const f of Object.keys(FIGURES)) if (!used.has(f)) bad.push(`안 쓰는 그림 ${f}`)

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  const r = await fetch(`${url}/rest/v1/questions?select=id,answer&year=lte.2018&id=in.(${[...ids.keys()]})`, { headers: { apikey: key } })
  const rows = new Map(((await r.json()) as { id: number; answer: number }[]).map((x) => [x.id, x.answer]))
  for (const [id, x] of ids) if (rows.get(id) !== x.answer) bad.push(`${x.slug}: 기출 ${id} 정답 ${x.answer}, DB ${rows.get(id) ?? "없음"}`)
  // 새로 쓴 문제는 서버 키로만 읽힌다. 키가 없으면 대조할 목록을 적어 준다(SQL 편집기에서 대조).
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (service) {
    const a = await fetch(`${url}/rest/v1/ai_exams_v2?select=id,answer&verified=eq.true&id=in.(${[...ais.keys()]})`, { headers: { apikey: service, Authorization: `Bearer ${service}` } })
    const got = new Map(((await a.json()) as { id: number; answer: number }[]).map((x) => [x.id, x.answer]))
    for (const [id, x] of ais) if (got.get(id) !== x.answer) bad.push(`${x.slug}: AI ${id} 정답 ${x.answer}, DB ${got.get(id) ?? "없음"}`)
  } else console.log("AI 문제 대조 안 함(서버 키 없음): " + [...ais].map(([id, x]) => `(${id},${x.answer})`).join(","))
  console.log(`주제 ${LESSONS.length}개, 기출 ${ids.size} + AI ${ais.size} + 연습 ${owns}문제, 그림 ${used.size}개`)
  console.log(bad.length ? bad.join("\n") : "모두 맞음")
  process.exitCode = bad.length ? 1 : 0
}
main()
