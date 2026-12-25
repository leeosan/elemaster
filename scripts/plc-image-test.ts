// "이미지 → PLC" 변환 시험 (AI·로그인·DB 안 씀, 1초): npx tsx scripts/plc-image-test.ts
//  - 확인된 공개문제 10장(exam-circuits.json)을 PLC 로 바꿔 단계 시험(exam-steps.json)을 모두 해 본다.
//  - src/lib/plc 를 고치면 이것부터 돌린다. 안내 글(guide.ts)을 바꾸면 Claude 채팅에서 실제 그림으로도 다시 재야 한다(이 시험은 AI 를 부르지 않는다).
import CIRCUITS from "../src/lib/plc/exam-circuits.json"
import STEPS from "../src/lib/plc/exam-steps.json"
import { compare, guessExam, inspect, isOn, runExam, sameMoves, type Step } from "../src/lib/plc/check"
import { formatLogic, parseLogic } from "../src/lib/plc/logic"
import { buildProgram, checkAddr, lineText, type Mode, type Reading } from "../src/lib/plc/program"
import { readAnswer } from "../src/lib/plc/reading"
import { Plc } from "../src/lib/plc/runtime"

let failed = 0
const check = (what: string, ok: boolean, more: unknown = "") => { if (!ok) failed++; console.log(ok ? "맞음" : "틀림", what, ok ? "" : more) }
const make = (rungs: [string, string][], more: Partial<Reading> = {}): Reading => ({ kind: "ladder", title: "", rungs: rungs.map(([c, logic]) => ({ coils: c.split(" ").filter(Boolean), logic, x: null, y: null })), timers: [], counters: [], unsure: [], ...more })
const errors = (r: Reading, own = {}) => buildProgram(r, own).errors.map((e) => e.text)

const exams = STEPS as Record<string, Step[]>
const readings = Object.fromEntries(Object.entries(CIRCUITS as unknown as Record<string, [string, string][]>).map(([no, rows]) => {
  const r = make(rows)
  return [no, { ...r, timers: r.rungs.flatMap((x) => x.coils).filter((c) => /^T\d*$/.test(c)).map((name) => ({ name, seconds: 3 })) }]
}))

// 간단히 만들면 3번의 4곳만 릴레이와 다르고(접점이 한꺼번에 바뀌지 않아서), 릴레이처럼 만들면 모두 같다
for (const [mode, want] of [["short", 4], ["relay", 0]] as [Mode, number][]) {
  let all = 0, wrong = 0
  for (const [no, r] of Object.entries(readings)) {
    const p = buildProgram(r, {}, mode), res = runExam(p, r, exams[no])
    all += res.reduce((n, s) => n + s.count, 0); wrong += res.reduce((n, s) => n + s.wrong.length, 0)
    if (mode === "short") continue
    const seen = inspect(p, r).findings.map((f) => f.level)
    check(`공개문제 ${no}번을 알아보고 이상한 움직임이 없다`, guessExam(r, exams, (s) => runExam(p, r, s)) === no && !seen.includes("bad"), seen)
    check(`공개문제 ${no}번: 간단히 만들어도 되는지 가린다`, sameMoves(buildProgram(r, {}, "short"), p) === (no !== "3"))
  }
  check(`${mode}: 2285곳 가운데 ${want}곳만 다르다`, all === 2285 && wrong === want, { all, wrong })
}

const seven = readings["7"]
const turned: Reading = { ...seven, rungs: seven.rungs.map((x) => { const n = parseLogic(x.logic); return { ...x, coils: x.coils.map((c) => c.replace("@", "@9")), logic: formatLogic(n.k === "c" ? n : { k: n.k, kids: [...n.kids].reverse() }).replaceAll("@", "@9") } }) }
check("적는 차례와 공통선 이름이 달라도 뜻이 같으면 같다", compare(seven, turned).length === 0)
check("b접점 하나를 a 로 읽으면 찾는다", compare(seven, { ...turned, rungs: turned.rungs.map((x) => (x.coils.includes("MC3") ? { ...x, logic: x.logic.replace("/", "") } : x)) }).map((d) => d.coil).join() === "MC3,PL3")

for (const mode of ["short", "relay"] as Mode[]) {
  const p = buildProgram(make([["@1", "/PB0*SS1"], ["C1", "@1*PB1"], ["MC1", "C1"]], { counters: [{ name: "C1", count: 3, reset: "/@1" }] }), {}, mode), plc = new Plc(p.lines), at = (n: string) => p.devices.get(n)!
  const push = (n: string) => { plc.set(at(n).addr, true); plc.settle(); plc.set(at(n).addr, false); plc.settle(); return isOn(plc, at("MC1")) }
  plc.set(at("SS1").addr, true)
  check(`카운터 ${mode}: 세 번째에 켜지고 되돌리면 꺼진다`, [push("PB1"), push("PB1"), push("PB1"), push("PB0")].join() === "false,false,true,false")
}
check("서로 막는 둘은 조건이 같은 순간에 맞아도 하나만 켜진다", (() => {
  const p = buildProgram(make([["MC1", "SS1*/MC2"], ["MC2", "SS1*/MC1"]]), {}, "relay"), plc = new Plc(p.lines)
  plc.set("P0000", true)
  for (let i = 0; i < 10; i++) { plc.scan(); if (!plc.get("P0040") || plc.get("P0041")) return false }
  return true
})())
check("돌고 도는 공통선", errors(make([["@1", "@2*PB1"], ["@2", "@1+PB2"], ["MC1", "@1"]])).length === 2)
check("겹친 코일, 이름 없는 코일, 없는 공통선", errors(make([["MC1", "PB1"], ["MC1", "PB2"], ["", "PB3"], ["MC2", "@7"]])).length === 3)
check("같은 주소", errors(make([["MC1", "PB1"], ["MC2", "PB2"]]), { MC1: "P0040", MC2: "P0040" }).length === 1)
check("고친 주소", buildProgram(make([["MC1", "PB1+K1"], ["K1", "PB2"]]), { PB1: "P0007", K1: "M0123" }).lines.map(lineText).join("/") === "LOAD P0007/OR M0123/OUT P0040/LOAD P0000/OUT M0123/END")
check("주소 적는 법", (["p7", "P000B", "41", "M1F"].map((a) => JSON.stringify(checkAddr("input", a))).join() + JSON.stringify(checkAddr("timer", "t1"))).replace(/"error":"[^"]*"/, "x") === '{"addr":"P0007"},{"addr":"P000B"},{x},{"addr":"M001F"}{"addr":"T0001"}')
for (const [s, want] of [["PB1 + ", null], ["(PB1 + K1·K2", null], ["PB1 K1", null], ["PB1)", null], ["/(PB1 + K1)·K2", "/PB1·/K1·K2"], ["", ""], ["@1&T1.t|!K2", "@1·T1.t + /K2"]] as const) {
  let got: string | null
  try { got = formatLogic(parseLogic(s)) } catch { got = null }
  check(`식 ${JSON.stringify(s)}`, got === want, got)
}
const answer = readAnswer('설명\n```json\n{"kind":"ladder","title":" 가 ","rungs":[{"coils":["mc 1","T1"],"logic":"PB1*(","x":50,"y":-3}],"unsure":[{"coil":"MC1","note":""}]}\n```', { width: 100, height: 100 })
check("글에 싸인 답도 읽고, 못 읽는 식은 그대로 두고, 시간 없는 타이머를 표시한다", JSON.stringify(answer) === '{"kind":"ladder","title":"가","rungs":[{"coils":["MC1","T1"],"logic":"PB1*(","x":50,"y":null}],"timers":[{"name":"T1","seconds":3,"guess":true}],"counters":[],"unsure":[]}', answer)

console.log(failed ? `${failed}개 틀림` : "모두 맞음")
process.exit(failed ? 1 : 0)
