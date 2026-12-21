// 논리식의 윗줄(Ā, B̄ …): 화면 글꼴에 합쳐 쓰는 윗줄 글자가 없어 줄이 옆으로 밀려 보인다 → 글자 위에 직접 긋는다.
// 글자마다 따로 긋고 사이를 띄움: ĀB̄ 와 (AB 전체의 윗줄)은 뜻이 다르다. 닫는 괄호 뒤에 붙은 것은 괄호 묶음 전체에 긋는다((X⊕Y)̄, 괄호 두 겹까지). 윗줄이 둘이면 이중 부정.
const BAR = /(\((?:[^()]|\([^()]*\))*\)|[A-Za-z][\u0304\u0305]?|[\u0100\u0101])[\u0304\u0305]|([\u0100\u0101])/g
const HAS_BAR = /[\u0304\u0305\u0100\u0101]/

export default function Bars({ text }: { text: string | null | undefined }) {
  if (!text) return null
  const out: React.ReactNode[] = []
  let at = 0
  for (const m of text.matchAll(BAR)) {
    const inner = m[1] ?? (m[2] === "\u0100" ? "A" : "a")
    // 안에 또 윗줄이 있으면 바깥 줄을 한 칸 위에 긋는다
    const cls = HAS_BAR.test(inner) ? "inline-block border-t border-current pt-0.5 leading-tight mx-px" : "overline mx-px"
    out.push(text.slice(at, m.index), <span key={m.index} className={cls}><Bare text={inner} /></span>)
    at = m.index + m[0].length
  }
  return <>{out}{text.slice(at)}</>
}

const Bare = ({ text }: { text: string }) => (HAS_BAR.test(text) ? <Bars text={text} /> : <>{text}</>)
