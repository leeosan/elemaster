// 2019년 이후 기출 → 새로 쓴 문제: 회차 하나씩 원본 뽑기·검사·저장 (2026-12-21). AI 호출 없음.
//   node scripts/rewrite_round.mjs dump 2025 78            원본을 짧게 보임
//   node scripts/rewrite_round.mjs check 2025 78 글파일    검사만
//   node scripts/rewrite_round.mjs save 2025 78 글파일     검사에 걸린 것이 없을 때만 ai_exams_v2 에 비공개로 저장
//   node scripts/rewrite_round.mjs status                  회차별 저장·공개 수
// ★ 저장소가 공개라 문제 글파일(원본·새 문제)은 git 에 넣지 않는다.
// 저장: set_number = 연도*100+회차, question_order = 원본 문제 번호(→ 원본과 이어짐), verified = 공개(false = 비공개), similarity_score = 원본과 겹침(0~1).
// 글파일 한 문제:  @번호 | 개념 | 하·중·상  /  Q 문제  /  O 정답  /  X 오답 ×3  /  C 검산식(JS) 또는 "-"(값을 외우는 문제)  /  E 풀이(여러 줄)
import fs from "node:fs"

const TAG = "claude-rewrite"
const STEM_MAX = 0.5, RUN_MAX = 16, SAME_OPT_MAX = 1   // 원본 문장 겹침 비율·이어서 같은 글자 수·같은 보기 수
const OTHER_MAX = 0.6                                  // 다른 기출·다른 새 문제와의 겹침(길이까지 보는 Dice)
const env = Object.fromEntries(fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8").replace(/^\uFEFF/, "").split(/\r?\n/)
  .filter((l) => /^[A-Z]/.test(l)).map((l) => { const i = l.indexOf("="); return [l.slice(0, i), l.slice(i + 1).trim().replace(/^"|"$/g, "")] }))
const KEY = env.SUPABASE_SERVICE_ROLE_KEY

async function rest(path, init = {}) {
  const r = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/${path}`, { ...init, headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", ...init.headers } })
  const t = await r.text()
  if (!r.ok) throw new Error(`DB ${r.status} ${t}`)
  return t ? JSON.parse(t) : null
}
async function all(path) {
  const out = []
  for (let o = 0; ; o += 1000) { const p = await rest(`${path}&limit=1000&offset=${o}`); out.push(...p); if (p.length < 1000) return out }
}

// ── 겹침 ──────────────────────────────────────────────
/** 빈칸·문장부호를 빼고 숫자는 모두 # 로(숫자만 바꾼 문장도 같은 문장으로 봄). */
const norm = (s) => String(s ?? "").toLowerCase().replace(/[\d.,]*\d/g, "#").replace(/[^\p{L}#%]/gu, "")
const optKey = (s) => String(s ?? "").toLowerCase().replace(/(\d),(?=\d)/g, "$1").replace(/(?<!\d)\.|\.(?!\d)|[\s[\],·:]/g, "")   // 소수점·괄호는 남김(3.0 ≠ 30)
const grams = (s) => { const g = new Set(); for (let i = 0; i + 3 <= s.length; i++) g.add(s.slice(i, i + 3)); return g }
const shared = (a, b) => { let n = 0; for (const x of a) if (b.has(x)) n++; return n }
const overlap = (a, b) => (a.size && b.size ? shared(a, b) / Math.min(a.size, b.size) : 0)   // 원본용: 짧은 쪽이 얼마나 들어 있나(엄격)
const dice = (a, b) => (a.size && b.size ? (2 * shared(a, b)) / (a.size + b.size) : 0)
function longestRun(a, b) {
  let best = 0, at = 0, prev = new Array(b.length + 1).fill(0)
  for (let i = 1; i <= a.length; i++) {
    const cur = new Array(b.length + 1).fill(0)
    for (let j = 1; j <= b.length; j++) if (a[i - 1] === b[j - 1] && (cur[j] = prev[j - 1] + 1) > best) { best = cur[j]; at = i }
    prev = cur
  }
  return [best, a.slice(at - best, at)]
}

// ── 숫자 보기 ─────────────────────────────────────────
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹"
/** 보기 첫머리의 값: 1,200 · 1.5×10^3 · 1.5×10³ · 5√3 · √3 · 100π · 2/3. 숫자로 시작하지 않으면 null. */
function num(s) {
  const t = String(s).replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => "^" + [...m].map((c) => (c === "⁻" ? "-" : SUP.indexOf(c))).join("")).replace(/(\d),(?=\d{3})/g, "$1").trim()
  const m = t.match(/^(?:약\s*)?([-−+]?\d+(?:\.\d+)?)?\s*(?:×\s*10\^(-?\d+))?\s*(√\d+)?\s*(π)?(?:\s*\/\s*(\d+))?/)
  if (!m || (!m[1] && !m[3] && !m[4])) return null
  return Number((m[1] ?? "1").replace("−", "-")) * 10 ** Number(m[2] ?? 0) * (m[3] ? Math.sqrt(Number(m[3].slice(1))) : 1) * (m[4] ? Math.PI : 1) / Number(m[5] ?? 1)
}
const near = (a, b) => Math.abs(a - b) <= Math.max(Math.abs(b) * 0.015, 1e-12)

// ── 글파일 ────────────────────────────────────────────
function parse(text) {
  const out = []
  let cur = null, last = null
  for (const line of text.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    if (line.startsWith("@")) {
      const [n, concept = "", level = ""] = line.slice(1).split("|").map((x) => x.trim())
      cur = { n: Number(n), concept, level, Q: "", O: [], X: [], C: null, E: "" }; last = null; out.push(cur); continue
    }
    const m = cur && line.match(/^([QOXCE]) (.*)$/)
    if (m) {
      const v = m[2].trim(); last = m[1]
      if (last === "O" || last === "X") cur[last].push(v); else cur[last] = v
    } else if (cur && (last === "Q" || last === "E")) cur[last] += "\n" + line.trimEnd()
    else if (line.trim() && cur) (cur.bad ??= []).push(line)
  }
  for (const q of out) { q.Q = q.Q.trim(); q.E = q.E.trim() }
  return out
}
/** 보기 순서: 모두 숫자면 작은 값부터, 아니면 문제마다 정해진 뒤섞기(다시 돌려도 같음). */
function arrange(set, q) {
  const opts = [...q.O, ...q.X], v = opts.map(num)
  let idx = [0, 1, 2, 3]
  if (v.every((x) => x !== null)) idx.sort((a, b) => v[a] - v[b])
  else {
    let s = (set * 131 + q.n * 7919) >>> 0
    const rnd = () => { s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0; return s / 2 ** 32 }
    for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]] }
  }
  return { opts: idx.map((i) => opts[i]), answer: idx.indexOf(0) + 1 }
}

async function check(year, round, file) {
  const set = year * 100 + round
  const qs = parse(fs.readFileSync(file, "utf8"))
  const [orig, others] = await Promise.all([
    all("questions?select=id,year,round,question_number,subject,question_text,option_1,option_2,option_3,option_4&order=id"),
    all(`ai_exams_v2?select=set_number,question_order,question_text&generated_by=eq.${TAG}&set_number=neq.${set}&order=id`),
  ])
  const src = new Map(orig.filter((o) => o.year === year && o.round === round).map((o) => [o.question_number, o]))
  const pool = [
    ...orig.map((o) => ({ name: `기출 ${o.year}-${o.round}-${o.question_number}`, id: o.id, g: grams(norm(o.question_text)), text: o.question_text })),
    ...others.map((o) => ({ name: `새 문제 ${o.set_number}-${o.question_order}`, g: grams(norm(o.question_text)), text: o.question_text })),
  ]
  const bad = [], note = [], seen = new Set(), rows = []
  for (const q of qs) {
    const s = src.get(q.n), E = (m) => bad.push(`@${q.n} ${m}`)
    if (!s) { E("원본에 없는 번호"); continue }
    if (seen.has(q.n)) E("번호가 두 번"); seen.add(q.n)
    if (q.bad) E("읽지 못한 줄: " + q.bad.join(" / "))
    if (!q.Q || q.O.length !== 1 || q.X.length !== 3) { E(`모양 틀림(정답 ${q.O.length}·오답 ${q.X.length})`); continue }
    if (!["하", "중", "상"].includes(q.level) || !q.concept || q.concept.length > 100) E("개념·난이도 칸")
    if (q.E.length < 40) E("풀이가 짧음")
    if (/[①②③④]|(정답|보기|답)\s*[은는]?\s*[1-4]\s*번/.test(q.E)) E("풀이에 보기 번호가 있음(보기 순서는 저장할 때 바뀜)")
    const { opts, answer } = arrange(set, q)
    if (new Set(opts.map(optKey)).size !== 4) E("같은 보기가 있음")
    const v = opts.map(num), right = num(q.O[0])
    if (q.C && q.C !== "-") {
      let c; try { c = Function("M", `with(M){return (${q.C})}`)(Math) } catch (e) { E("검산식 오류 " + e.message) }
      if (typeof c === "number") {
        if (right === null || !near(right, c)) E(`검산 ${c} ≠ 정답 ${q.O[0]}`)
        for (const x of q.X) { const w = num(x); if (w !== null && near(w, c)) E(`오답 ${x} 도 검산값과 같음`) }
      }
    } else if (!q.C && v.every((x) => x !== null)) E("숫자 보기인데 검산식(C)이 없음")

    const a = norm(q.Q), b = norm(s.question_text), g = grams(a)
    const ratio = overlap(g, grams(b)), [run, runText] = longestRun(a, b)
    const so = [s.option_1, s.option_2, s.option_3, s.option_4].map(optKey), same = opts.filter((o) => so.includes(optKey(o)))
    if (ratio > STEM_MAX) E(`원본과 문장 겹침 ${ratio.toFixed(2)}: ${q.Q.slice(0, 40)} ↔ ${s.question_text.slice(0, 40)}`)
    if (run >= RUN_MAX) E(`원본과 ${run}글자가 이어서 같음: ${runText}`)
    if (same.length > SAME_OPT_MAX) E(`원본과 같은 보기 ${same.length}개: ${same.join(" / ")}`)
    let top = null
    for (const p of pool) { if (p.id === s.id) continue; const r = dice(g, p.g); if (r > OTHER_MAX && (!top || r > top.r)) top = { r, p } }
    if (top) E(`다른 문제와 겹침 ${top.r.toFixed(2)} ${top.p.name}: ${top.p.text.slice(0, 50)}`)
    if (!top && ratio > 0.4 && ratio <= STEM_MAX) note.push(`@${q.n} ${ratio.toFixed(2)}`)
    rows.push({
      set_number: set, question_order: q.n, question_text: q.Q, option_1: opts[0], option_2: opts[1], option_3: opts[2], option_4: opts[3], answer,
      explanation: q.E, subject: s.subject, difficulty: q.level, concept_tag: q.concept, generated_by: TAG, similarity_score: Number(ratio.toFixed(2)), verified: false,
    })
  }
  const missing = [...src.keys()].filter((n) => !seen.has(n))
  const dist = [1, 2, 3, 4].map((n) => rows.filter((r) => r.answer === n).length)
  const avg = rows.reduce((n, r) => n + r.similarity_score, 0) / Math.max(1, rows.length)
  console.log(`${year}-${round}: ${rows.length}/${src.size}문제 · 원본 겹침 평균 ${avg.toFixed(2)}·최대 ${Math.max(0, ...rows.map((r) => r.similarity_score))} · 검산식 ${qs.filter((q) => q.C && q.C !== "-").length} · 정답 자리 ${dist.join("/")}`)
  if (missing.length) console.log("빠진 번호:", missing.join(","))
  if (note.length) console.log("조금 높음(통과):", note.join(" · "))
  console.log(bad.length ? `걸린 것 ${bad.length}\n` + bad.join("\n") : "걸린 것 없음")
  return { set, rows, ok: bad.length === 0 && missing.length === 0 }
}

const [cmd, y, r, file] = process.argv.slice(2), year = Number(y), round = Number(r)
if (cmd === "dump") {
  const qs = await all(`questions?select=question_number,subject,question_text,option_1,option_2,option_3,option_4,answer,image_url&year=eq.${year}&round=eq.${round}&order=question_number`)
  for (const q of qs) console.log(`${q.question_number}|${q.subject}|답${q.answer}${q.image_url ? "|그림" : ""}|${q.question_text.replace(/\s+/g, " ")} ①${q.option_1} ②${q.option_2} ③${q.option_3} ④${q.option_4}`)
} else if (cmd === "check") {
  if (!(await check(year, round, file)).ok) process.exitCode = 1
} else if (cmd === "save") {
  const { set, rows, ok } = await check(year, round, file)
  if (!ok) { console.log("→ 저장하지 않음"); process.exit(1) }
  const old = await all(`ai_exams_v2?select=id,verified&generated_by=eq.${TAG}&set_number=eq.${set}&order=id`)
  if (old.some((o) => o.verified)) { console.log("→ 이 회차에 이미 공개한 문제가 있어 덮어쓰지 않음"); process.exit(1) }
  await rest("ai_exams_v2", { method: "POST", body: JSON.stringify(rows) })   // 새것을 먼저 넣고 예전 것을 지움
  if (old.length) await rest(`ai_exams_v2?id=in.(${old.map((o) => o.id)})`, { method: "DELETE" })
  const now = await all(`ai_exams_v2?select=id,verified&generated_by=eq.${TAG}&set_number=eq.${set}&order=id`)
  console.log(`→ 저장 ${now.length}문제(비공개 ${now.filter((x) => !x.verified).length})${old.length ? ` · 예전 ${old.length}줄 지움` : ""}`)
} else if (cmd === "status") {
  const rows = await all(`ai_exams_v2?select=set_number,verified,answer,similarity_score&generated_by=eq.${TAG}&order=set_number`), m = new Map()
  for (const x of rows) { const e = m.get(x.set_number) ?? { n: 0, pub: 0, sim: 0 }; e.n++; e.pub += x.verified ? 1 : 0; e.sim += Number(x.similarity_score); m.set(x.set_number, e) }
  for (const [k, e] of m) console.log(`${Math.floor(k / 100)}-${k % 100}: ${e.n}문제 · 공개 ${e.pub} · 겹침 평균 ${(e.sim / e.n).toFixed(2)}`)
  console.log("합계", rows.length)
} else console.log("dump | check | save | status")
