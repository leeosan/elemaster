// 공학용계산기 입력법 점검: 적어 둔 키 차례를 그대로 계산해 화면 값과 대조한다. 3분 원리에 붙인 문제 번호도 본다.
// 쓰는 법: npx tsx scripts/check-calculator.ts
import { CALC_TYPES } from "../src/lib/calculator"
import { calcKeys } from "../src/lib/calculator-links"
import { LESSONS } from "../src/lib/principles"

type Z = [re: number, im: number]
const mul = ([a, b]: Z, [c, d]: Z): Z => [a * c - b * d, a * d + b * c]
const div = (p: Z, [c, d]: Z): Z => { const m = c * c + d * d, [x, y] = mul(p, [c, -d]); return [x / m, y / m] }
const DEG = 180 / Math.PI
/** 계산기처럼 읽는다: 분수·루트·지수 칸은 ▼ ▶ 나 끝에서 닫히고, 함수는 여는 괄호를 달고 나온다 */
function evaluate(keys: string, x = 0): Z {
  const t = keys.split(" ").filter((k) => !k.startsWith("[")); let i = 0
  const need = (k: string) => { if (t[i++] !== k) throw new Error(`${k} 가 있어야 할 자리에 ${t[i - 1]}`) }
  const slot = () => { const v = sum(); if (t[i] === "▶") i++; return v }
  const sum = (): Z => { let v = term(); while (t[i] === "+" || t[i] === "-") { const s = t[i++] === "+" ? 1 : -1, w = term(); v = [v[0] + s * w[0], v[1] + s * w[1]] } return v }
  const atom = (): Z | undefined => {
    const k = t[i]
    if (k !== undefined && /^[\d.]+$/.test(k)) { i++; return [Number(k), 0] }
    switch (k) {
      case "S7": i++; return [Math.PI, 0]
      case "S9": i++; return [0, 1]
      case "x": i++; return [x, 0]
      case "S-": { i++; const v = atom()!; return [-v[0], -v[1]] }
      case "√": i++; return [Math.sqrt(slot()[0]), 0]
      case "frac": { i++; const a = sum(); need("▼"); return div(a, slot()) }
      case "(": { i++; const v = sum(); need(")"); return v }
      case "tan": { i++; const v = sum(); need(")"); return [Math.tan(v[0] / DEG), 0] }
      case "Scos": { i++; const v = sum(); need(")"); return [Math.acos(v[0]) * DEG, 0] }
    }
  }
  const term = (): Z => {
    let v = atom(); if (!v) throw new Error(`읽을 수 없는 키 ${t[i]}`)
    for (;;) {
      if (t[i] === "×") { i++; v = mul(v, atom()!) }
      else if (t[i] === "e10") { i++; v = mul(v, [10 ** slot()[0], 0]) }
      else { const w = atom(); if (!w) return v; v = mul(v, w) }   // 곱하기 생략: 2π, 8i, 12x
    }
  }
  let v = sum()
  if (t[i] === "S(") { i++; const r = sum(); v = [v[0] - r[0], v[1] - r[1]] }   // 방정식: 왼쪽 - 오른쪽
  if (!["S=", "EXE"].includes(t[i]) || i !== t.length - 1) throw new Error(`끝나지 않은 식 ${t.slice(i).join(" ")}`)
  return v
}
const show = (n: number) => String(Number(n.toPrecision(10)))
const bad: string[] = []
const same = (kind: string, got: string, want: string) => { console.log(`${kind}: ${got}`); if (got !== want) bad.push(`${kind}: 계산 ${got}, 화면 ${want}`) }
for (const { kind, runs } of CALC_TYPES) {
  if (kind === "solver") { same(kind, show(evaluate(runs[0].keys, Number(runs[1].screen[1]))[0]), "0"); continue }
  for (const r of runs) {
    if (r.keys === "FORMAT [Polar_Coord]") { const [a, b] = evaluate(runs[0].keys); same(kind, `${show(Math.hypot(a, b))}∠${show(Math.atan2(b, a) * DEG)}`, r.screen[1]); continue }
    const [a, b] = evaluate(r.keys)
    same(kind, b ? `${show(a)}${b < 0 ? "-" : "+"}${show(Math.abs(b))}i` : show(a), r.screen[1])
  }
}
const used = new Set(LESSONS.flatMap((l) => l.pages).flatMap((p) => (p.k === "past" && !p.own ? [`${p.ai ? "a" : "q"}${p.id}`] : [])))
for (const k of calcKeys()) if (!used.has(k)) bad.push(`3분 원리에 없는 문제 ${k}`)
console.log(`유형 ${CALC_TYPES.length}개, 링크 ${calcKeys().length}문제`)
console.log(bad.length ? bad.join("\n") : "모두 맞음")
process.exitCode = bad.length ? 1 : 0
