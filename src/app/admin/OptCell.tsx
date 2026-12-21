// 보기 셀: 이미지 마크다운(![](url))이면 이미지로, 아니면 텍스트로 표시 (page.tsx·RewriteTab.tsx 가 같이 씀)
import Bars from "@/app/components/Bars"

export default function OptCell({ text }: { text: string | null | undefined }) {
  if (!text) return <>-</>
  const m = typeof text === "string" ? text.match(/^!\[[^\]]*\]\(([^)]+)\)$/) : null
  if (m) return <img src={m[1]} alt="보기" className="inline-block max-h-12 align-middle" />
  return <Bars text={text} />
}
