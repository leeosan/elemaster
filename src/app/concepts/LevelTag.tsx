import { LEVEL_LABEL, type Concept } from "@/lib/concepts"

/** 출제 빈도 표시: 꼭 · 자주 · 가끔 */
export default function LevelTag({ level }: { level: Concept["level"] }) {
  return <span className={"shrink-0 text-[13px] font-semibold px-2 py-0.5 rounded border " + (level === 3 ? "bg-amp border-amp text-ink" : "border-line text-muted")}>{LEVEL_LABEL[level]}</span>
}
