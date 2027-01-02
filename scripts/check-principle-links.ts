// 기출 → 3분 원리 표(src/lib/principle-links.ts) 점검: 수업·이름, 겹침, 공개 기출(2018년까지, 폐기 아님)인지, 이은 수, 다시 묻는 날 계산.
// 쓰는 법: npx tsx scripts/check-principle-links.ts  (.env.local 의 공개 주소·공개 키로 읽기만 한다)
import { config } from "dotenv"
import { LINKED } from "../src/lib/principle-links"
import { LESSONS } from "../src/lib/principles"
import { DAILY, dueStage, leftToday, stageOf } from "../src/lib/review-due"
config({ path: ".env.local", quiet: true })

const bad: string[] = [], past = LINKED.flatMap((l) => l.past), ai = LINKED.flatMap((l) => l.ai)
for (const l of LINKED) {
  const lesson = LESSONS.find((x) => x.slug === l.slug)
  if (!lesson || lesson.name !== l.name) bad.push(`${l.slug}: 수업이 없거나 이름이 다름`)
  for (const p of lesson?.pages ?? []) if (p.k === "past" && !p.ai && !p.own && !l.past.includes(p.id)) bad.push(`${l.slug}: 수업 안의 기출 ${p.id} 이 표에 없음`)
}
for (const [name, ids] of [["기출", past], ["AI", ai]] as const) if (new Set(ids).size !== ids.length) bad.push(`${name} 번호 겹침`)

const at = (d: number, h = 12) => new Date(2027, 0, d, h), iso = at(1, 23).toISOString(), row = (d?: number) => ({ solved_at: iso, reviewed_at: d ? at(d).toISOString() : null })
const want = (name: string, got: unknown, exp: unknown) => { if (got !== exp) bad.push(`${name}: ${got}, 바르면 ${exp}`) }
want("2일 뒤", stageOf(iso, at(3)), 0); want("3일째 새벽", stageOf(iso, at(4, 0)), 1); want("6일 뒤", stageOf(iso, at(7)), 1); want("7일 뒤", stageOf(iso, at(8)), 2)
want("3일 지남", dueStage(row(), at(4)), 1); want("5일에 맞힘", dueStage(row(5), at(6)), 0); want("5일에 맞히고 7일", dueStage(row(5), at(8)), 2)
want("9일에 맞힘", dueStage(row(9), at(30)), 0); want("전에 맞혔다가 또 틀림", dueStage({ solved_at: at(10).toISOString(), reviewed_at: at(5).toISOString() }, at(13)), 1)
want("다시 풀기에서 또 틀림", dueStage({ solved_at: at(5).toISOString(), reviewed_at: at(5).toISOString() }, at(8)), 1)
want("오늘 몫", leftToday([row(5), row(5), row(4), row()], at(5)), DAILY - 2); want("오늘 몫 다 씀", leftToday(Array(DAILY + 3).fill(row(5)), at(5)), 0)

async function main() {
  const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/questions?select=id,subject&year=lte.2018&is_deprecated=eq.false&order=id&limit=1000`
  const open = new Map<number, string>()
  for (let from = 0; ; from += 1000) {   // 한 번에 1,000줄까지만 온다
    const r = await fetch(`${url}&offset=${from}`, { headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! } })
    const rows = (await r.json()) as { id: number; subject: string }[]
    for (const x of rows) open.set(x.id, x.subject)
    if (rows.length < 1000) break
  }
  for (const id of past) if (!open.has(id)) bad.push(`기출 ${id}: 공개된 문제가 아님`)
  for (const s of [...new Set(LESSONS.map((l) => l.subject))]) {
    const ids = [...open].filter(([, x]) => x === s).map(([id]) => id), n = ids.filter((id) => past.includes(id)).length
    console.log(`${s}: 공개 기출 ${ids.length}개 가운데 이은 것 ${n}, 못 이은 것 ${ids.length - n}`)
  }
  for (const l of LESSONS) if (!LINKED.some((x) => x.slug === l.slug)) bad.push(`${l.slug}: 이은 문제가 없음`)
  console.log(`모두 ${open.size}개 가운데 ${past.length} · 수업 ${LINKED.length}개 · 권할 AI 문제 ${ai.length}개`)
  console.log(bad.length ? bad.join("\n") : "모두 맞음")
  process.exitCode = bad.length ? 1 : 0
}
main()
