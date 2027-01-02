import { linkOf } from "@/lib/principle-links"

/** 답을 본 뒤 해설 아래: 이 기출이 이어지는 3분 원리 (2027-01-02 lee, 지금은 전기기기만). 틀렸으면 큰 단추, 맞혔으면 작은 링크. 이은 원리가 없으면 그리지 않는다.
 *  풀던 시험이 사라지지 않게 새 창으로 연다. rel=opener 라야 수업의 [풀던 문제로 돌아가기]가 그 창을 닫을 수 있다(같은 사이트). */
export default function PrincipleLink({ questionId, wrong, className = "mb-4" }: { questionId: number; wrong: boolean; className?: string }) {
  const link = linkOf(questionId)
  if (!link) return null
  const href = `/principles/${link.slug}?from=${questionId}`
  if (!wrong) return <p className={`${className} text-[14px]`}><a href={href} target="_blank" rel="opener" className="inline-block py-1 text-rust underline underline-offset-2">3분 원리: {link.name}</a></p>
  return (
    <a href={href} target="_blank" rel="opener" className={`${className} block rounded bg-wood px-4 py-3 text-onwood hover:brightness-125`}>
      <span className="block text-[16px] font-bold">3분 원리로 이해하기</span>
      <span className="block text-[14px]">{link.name} (새 창)</span>
    </a>
  )
}
