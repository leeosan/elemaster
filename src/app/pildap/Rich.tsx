import Bars from "@/app/components/Bars"

/** 필답 글 한 줄: I_n 은 아래 첨자로, Ā 는 윗줄로 그린다. */
export default function Rich({ text }: { text: string }) {
  return <>{text.split(/_(.)/u).map((s, i) => (i % 2 ? <sub key={i}>{s}</sub> : <Bars key={i} text={s} />))}</>
}
