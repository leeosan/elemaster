import type { ReactNode } from "react"

// fx-991CW 키 그림. 카시오 공식 설명서의 키 그림대로: 둥근 키, SHIFT·HOME 같은 키는 글자가 아니라 기호. SHIFT 로 쓰는 기능은 키 왼쪽 위에 작게.
const Ic = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">{children}</svg>
const Full = ({ x, y, s }: { x: number; y: number; s: number }) => <rect x={x} y={y} width={s} height={s} fill="currentColor" stroke="none" />
const FACE: Record<string, ReactNode> = {
  SHIFT: <Ic><path d="M12 3l7 8h-4v9H9v-9H5z" fill="currentColor" stroke="none" /></Ic>,
  HOME: <Ic><path d="M4 11.5L12 4l8 7.5V19H4z" /></Ic>,
  SETTINGS: <Ic><path d="M3 6h18M3 12h18M3 18h18" /><g fill="currentColor" stroke="none"><circle cx={15} cy={6} r={2.6} /><circle cx={9} cy={12} r={2.6} /><circle cx={15} cy={18} r={2.6} /></g></Ic>,
  CATALOG: <Ic><path d="M12 8L3 5v12l9 3 9-3V5zM12 8v12" /></Ic>,
  VARIABLE: <Ic><path d="M1 8h6M5 5.5L7.5 8 5 10.500M8 16H2M4 13.500L1.5 16 4 18.500M11 5h12v14H11v-3M11 8V5" strokeWidth={1.6} /><path d="M14 9l6 6M20 9l-6 6" strokeWidth={1.8} /></Ic>,
  frac: <Ic><rect x={6} y={2.5} width={12} height={6.5} fill="currentColor" stroke="none" /><path d="M2 12h20" /><rect x={7} y={15.5} width={10} height={5.5} strokeWidth={1.6} /></Ic>,
  "√": <Ic><path d="M2 13l3 6L9 5h13" /><Full x={12} y={9} s={9} /></Ic>,
  "x²": <Ic><Full x={3} y={9} s={11} /><path d="M17 5.500c0-3 5-3 4.5 0C21.2 7.5 17 9 17 10.500h5" strokeWidth={1.6} /></Ic>,
  "^": <Ic><Full x={3} y={9} s={11} /><rect x={16.5} y={3.5} width={5} height={5} strokeWidth={1.6} /></Ic>,
  e10: <span className="inline-flex items-start text-[13px]">×10<span className="ml-px size-[5px] bg-current" /></span>,
  "▼": <Ic><path d="M5 9l7 7 7-7" /></Ic>, "▶": <Ic><path d="M9 5l7 7-7 7" /></Ic>,
  x: <i className="font-serif text-[18px]">x</i>, "-": "−",
}
/** 기호만 그려진 키의 이름. 그림 옆에 적는다 */
const NAMED = ["HOME", "SETTINGS", "CATALOG", "VARIABLE"]
const SAY: Record<string, string> = { frac: "분수", "√": "루트", "^": "거듭제곱", e10: "곱하기 10의 거듭제곱", "-": "빼기", "▼": "아래", "▶": "오른쪽", "(": "여는 괄호", ")": "닫는 괄호", "×": "곱하기", "+": "더하기", "x²": "제곱", "|": "또는" }
/** SHIFT 를 누른 다음의 키: [키, 바뀐 기능] */
const SHIFT: Record<string, [key: string, does: string]> = {
  S7: ["7", "π"], S9: ["9", "i"], "S-": ["-", "(−)"], "S=": ["EXE", "≈"], "S(": ["(", "="], "S)": [")", ","], S4: ["4", "A"],
  Scos: ["cos", "cos⁻¹"], Ssin: ["sin", "sin⁻¹"], Stan: ["tan", "tan⁻¹"],
}
const say = (k: string) => SAY[k] ?? k

const Cap = ({ k, top }: { k: string; top?: string }) => (
  <span className="inline-flex flex-col items-start justify-end">
    {top && <span className="text-[13px] font-bold leading-4 text-rust">{top}</span>}
    <span className="inline-flex items-center gap-1">
      <span className={`inline-flex h-10 min-w-10 items-center justify-center rounded-full text-[15px] font-semibold leading-none ${k === "FORMAT" ? "px-2 text-[12px]" : ""} ${k === "SHIFT" ? "bg-amp text-ink" : "bg-wood text-onwood"}`}>{FACE[k] ?? k}</span>
      {NAMED.includes(k) && <span className="text-[13px] font-semibold text-muted">{k}</span>}
    </span>
  </span>
)

export default function Keys({ keys }: { keys: string }) {
  const out: ReactNode[] = [], words: string[] = []
  const add = (node: ReactNode, word: string) => { out.push(<li key={out.length} className="inline-flex items-end">{node}</li>); words.push(word) }
  for (const t of keys.split(" ")) {
    if (t === "|") add(<span className="px-1 pb-2.5 text-[14px] text-muted">또는</span>, "또는")
    else if (t.startsWith("[")) {
      const name = t.slice(1, -1).replaceAll("_", " ")
      add(<span className="inline-flex min-h-10 items-center rounded-md border-2 border-wood bg-white px-2 text-[14px] font-semibold">{name}</span>, `화면에서 ${name} 고르고 OK`)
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
