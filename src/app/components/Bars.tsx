// 논리식의 윗줄(Ā, B̄ …): 화면 글꼴에 합쳐 쓰는 윗줄 글자가 없어 줄이 옆으로 밀려 보인다 → 글자 위에 직접 긋는다.
// 글자마다 따로 긋고 사이를 띄움: ĀB̄ 와 (AB 전체의 윗줄)은 뜻이 다르다.
const BAR = /([A-Za-z])[\u0304\u0305]|([\u0100\u0101])/g

export default function Bars({ text }: { text: string | null | undefined }) {
  if (!text) return null
  const out: React.ReactNode[] = []
  let at = 0
  for (const m of text.matchAll(BAR)) {
    out.push(text.slice(at, m.index), <span key={m.index} className="overline mx-px">{m[1] ?? (m[2] === "\u0100" ? "A" : "a")}</span>)
    at = m.index + m[0].length
  }
  return <>{out}{text.slice(at)}</>
}
