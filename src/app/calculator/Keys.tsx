import type { ReactNode } from "react"

// fx-991CW 키 그림. 글자는 실제 키에 적힌 것, SHIFT 로 쓰는 기능은 실제처럼 키 왼쪽 위에 작게 적는다.
const Slot = () => <span className="inline-block size-[0.6em] border border-dashed border-current" />
const FACE: Record<string, ReactNode> = {
  frac: <span className="inline-flex flex-col items-center gap-[2px]"><Slot /><span className="h-px w-[1em] bg-current" /><Slot /></span>,
  "√": <span className="inline-flex items-center gap-0.5">√<Slot /></span>,
  "^": <span className="inline-flex items-start">x<span className="text-[9px]"><Slot /></span></span>,
  e10: <span className="inline-flex items-start">×10<span className="text-[9px]"><Slot /></span></span>,
  "-": "−",
}
const SAY: Record<string, string> = { frac: "분수", "√": "루트", "^": "거듭제곱", e10: "곱하기 10의 거듭제곱", "-": "빼기", "▼": "아래", "▶": "오른쪽", "(": "여는 괄호", ")": "닫는 괄호", "×": "곱하기", "+": "더하기", "x²": "제곱", "|": "또는" }
/** SHIFT 를 누른 다음의 키: [키, 바뀐 기능] */
const SHIFT: Record<string, [key: string, does: string]> = {
  S7: ["7", "π"], S9: ["9", "i"], "S-": ["-", "(−)"], "S=": ["EXE", "≈"], "S(": ["(", "="], "S)": [")", ","], S4: ["4", "A"],
  Scos: ["cos", "cos⁻¹"], Ssin: ["sin", "sin⁻¹"], Stan: ["tan", "tan⁻¹"],
}
const say = (k: string) => SAY[k] ?? k

const Cap = ({ k, top }: { k: string; top?: string }) => (
  <span className="inline-flex flex-col items-start justify-end">
    {top && <span className="pl-0.5 text-[12px] font-bold leading-4 text-rust">{top}</span>}
    <span className={`inline-flex h-9 min-w-9 items-center justify-center rounded-md px-2 text-[15px] font-semibold leading-none ${k === "SHIFT" ? "bg-amp text-ink" : "bg-wood text-onwood"}`}>{FACE[k] ?? k}</span>
  </span>
)

export default function Keys({ keys }: { keys: string }) {
  const out: ReactNode[] = [], words: string[] = []
  const add = (node: ReactNode, word: string) => { out.push(<li key={out.length} className="inline-flex items-end">{node}</li>); words.push(word) }
  for (const t of keys.split(" ")) {
    if (t === "|") add(<span className="px-1 pb-2 text-[14px] text-muted">또는</span>, "또는")
    else if (t.startsWith("[")) {
      const name = t.slice(1, -1).replaceAll("_", " ")
      add(<span className="inline-flex min-h-9 items-center rounded-md border-2 border-wood bg-white px-2 text-[14px] font-semibold">{name}</span>, `화면에서 ${name} 고르고 OK`)
    } else if (SHIFT[t]) {
      const [k, does] = SHIFT[t]
      add(<span className="inline-flex items-end gap-1"><Cap k="SHIFT" /><Cap k={k} top={does} /></span>, `시프트 ${say(k)}, ${does}`)
    } else if (/^[\d.]+$/.test(t)) add(<span className="inline-flex gap-1">{[...t].map((c, i) => <Cap key={i} k={c} />)}</span>, t)
    else add(<Cap k={t} />, say(t))
  }
  return <><span className="sr-only">{words.join(", ")}</span><ol aria-hidden className="flex flex-wrap gap-x-1.5 gap-y-2">{out}</ol></>
}

/** 계산기 화면: 왼쪽 위에 식, 오른쪽 아래에 답 */
export const Screen = ({ lines: [input, result] }: { lines: [string, string] }) => (
  <div className="mt-3 rounded border-2 border-wood bg-[#DDE5D3] px-3 py-2 text-[#1E2619] tabular">
    <p className="text-[14px] leading-snug">{input}</p>
    {result && <p className="mt-1 text-right text-[20px] font-bold leading-snug">{result}</p>}
  </div>
)
