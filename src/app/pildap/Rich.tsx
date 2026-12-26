import Bars from "@/app/components/Bars"

/** 필답·PLC 글 한 줄: I_n 은 아래 첨자로, Ā 는 윗줄로 그린다. PB_A 같은 단자 이름은 그대로 둔다. */
export default function Rich({ text }: { text: string }) {
  return <>{text.split(/((?:PB|PL|SS)_[A-E])/).map((s, i) => (i % 2 ? s : <Marks key={i} text={s} />))}</>
}
const Marks = ({ text }: { text: string }) => <>{text.split(/_(.)/u).map((s, i) => (i % 2 ? <sub key={i}>{s}</sub> : <Bars key={i} text={s} />))}</>
