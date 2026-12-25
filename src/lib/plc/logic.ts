// 접점 연결을 글 한 줄로 적은 식 (2026-12-25 "이미지 → PLC"). 그림에서 읽은 회로를 이 식으로 주고받고, 화면에서도 이 식으로 고친다.
//   · * &  직렬      + |  병렬      / !  b접점(이름 앞)      ( )  묶음
//   T1.t = 한시접점(타이머가 다 센 뒤 바뀜), T1 = 순시접점, @1 = 여러 줄이 같이 쓰는 공통선
// 예: "@1·LS1·(PB1 + K1)·/K3"

export type Contact = { k: "c"; name: string; nc: boolean; timed: boolean }
export type Group = { k: "s" | "p"; kids: Logic[] }   // s = 직렬, p = 병렬. 빈 직렬 = 접점 없이 바로 이어짐
export type Logic = Contact | Group

/** 식을 읽지 못함: 화면에 그대로 보이는 글. */
export class LogicError extends Error {}

const NAME = /^@?[A-Z0-9가-힣_][A-Z0-9가-힣_#-]*/
export const cleanName = (s: string) => s.toUpperCase().replace(/\s+/g, "")
export const isName = (s: string) => NAME.exec(s)?.[0] === s

/** 같은 묶음끼리는 펴고, 하나뿐인 묶음은 벗긴다. */
export function group(k: "s" | "p", kids: Logic[]): Logic {
  const flat = kids.flatMap((x) => (x.k === k ? x.kids : [x]))
  return flat.length === 1 ? flat[0] : { k, kids: flat }
}

/** /( … ) 는 a·b 와 직렬·병렬을 서로 바꿔 푼다. */
const invert = (n: Logic): Logic => (n.k === "c" ? { ...n, nc: !n.nc } : group(n.k === "s" ? "p" : "s", n.kids.map(invert)))

export function parseLogic(text: string): Logic {
  const s = text.toUpperCase()
  let i = 0
  const peek = () => { while (i < s.length && /\s/.test(s[i])) i++; return s[i] ?? "" }
  const is = (set: string) => { const c = peek(); return c !== "" && set.includes(c) }
  const list = (k: "s" | "p", marks: string, next: () => Logic): Logic => {
    const kids = [next()]
    while (is(marks)) { i++; kids.push(next()) }
    return group(k, kids)
  }
  const or = (): Logic => list("p", "+|", and)
  const and = (): Logic => list("s", "·*&", unit)
  const unit = (): Logic => {
    let nc = false
    while (is("/!")) { nc = !nc; i++ }
    if (is("(")) {
      i++
      const n = or()
      if (!is(")")) throw new LogicError("괄호가 닫히지 않았습니다")
      i++
      return nc ? invert(n) : n
    }
    const name = NAME.exec(s.slice(i))?.[0]
    if (!name) throw new LogicError(peek() ? `'${peek()}' 자리에 접점 이름이 있어야 합니다` : "식이 끝까지 적히지 않았습니다")
    i += name.length
    const timed = s.startsWith(".T", i)
    if (timed) i += 2
    return { k: "c", name, nc, timed }
  }
  if (!peek()) return { k: "s", kids: [] }
  const n = or()
  if (peek()) throw new LogicError(is(")") ? "여는 괄호가 없습니다" : `'${s.slice(i, i + 6)}' 앞에 · 또는 + 가 빠졌습니다`)
  return n
}

export function formatLogic(n: Logic): string {
  if (n.k === "c") return (n.nc ? "/" : "") + n.name + (n.timed ? ".t" : "")
  if (n.k === "p") return n.kids.map(formatLogic).join(" + ")
  return n.kids.map((x) => (x.k === "p" ? `(${formatLogic(x)})` : formatLogic(x))).join("·")
}

export const contactsOf = (n: Logic): Contact[] => (n.k === "c" ? [n] : n.kids.flatMap(contactsOf))

export function evalLogic(n: Logic, closed: (c: Contact) => boolean): boolean {
  if (n.k === "c") return closed(n)
  return n.k === "s" ? n.kids.every((x) => evalLogic(x, closed)) : n.kids.some((x) => evalLogic(x, closed))
}

/** path 자리의 접점·묶음을 바꾼다. null 을 돌려주면 지운다. */
export function editLogic(n: Logic, path: number[], change: (x: Logic) => Logic | null): Logic {
  const at = (x: Logic, p: number[]): Logic | null => {
    if (p.length === 0) return change(x)
    if (x.k === "c") return x
    const kids = x.kids.flatMap((kid, i) => { const y = i === p[0] ? at(kid, p.slice(1)) : kid; return y ? [y] : [] })
    return kids.length ? group(x.k, kids) : null
  }
  return at(n, path) ?? { k: "s", kids: [] }
}
