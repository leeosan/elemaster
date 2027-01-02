"use client"
import Link from "next/link"
import { useDone } from "./done"

type Item = { slug: string; name: string; teaser: string; memo?: true }

/** 과목별 주제 목록. 끝낸 주제는 이 브라우저의 기록으로 표시한다. */
export default function LessonList({ groups }: { groups: { subject: string; items: Item[] }[] }) {
  const done = useDone(), all = groups.flatMap((g) => g.items), n = all.filter((l) => done.has(l.slug)).length
  const next = n > 0 ? all.find((l) => !done.has(l.slug)) : undefined
  return (
    <>
      <nav aria-label="과목" className="mt-5 flex flex-wrap gap-2">
        {groups.map((g, i) => <a key={g.subject} href={`#s${i + 1}`} className="border border-line bg-paper rounded px-3 py-1.5 text-[14px] hover:border-wood">{g.subject} <span className="text-muted tabular">{g.items.length}</span></a>)}
      </nav>
      {n > 0 && (
        <p className="mt-4 text-[15px]">전체 {all.length}개 중 <b className="tabular">{n}개</b>를 끝냈습니다.
          {next && <> 다음은 <Link href={`/principles/${next.slug}`} prefetch={false} className="text-rust underline">{next.name}</Link>입니다.</>}</p>
      )}
      {groups.map((g, i) => (
        <section key={g.subject} id={`s${i + 1}`} className="mt-7 scroll-mt-20">
          <h2 className="text-[18px] font-bold">{g.subject}</h2>
          <ul className="mt-2 bg-paper border border-line rounded divide-y divide-line">
            {g.items.map((l) => (
              <li key={l.slug}>
                <Link href={`/principles/${l.slug}`} prefetch={false} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-board">
                  <span className="min-w-0">
                    <span className="block text-[17px] font-semibold leading-snug">{l.name}{l.memo && <span className="ml-2 inline-block rounded border border-rust px-1.5 text-[12px] leading-[1.5] text-rust align-[2px]">외우기</span>}</span>
                    <span className="block mt-0.5 text-[14px] leading-snug text-muted">{l.teaser}</span>
                  </span>
                  {done.has(l.slug) && <span className="shrink-0 rounded bg-[#E6F0E0] px-2 py-0.5 text-[13px] font-semibold text-[#256428]">끝냄</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
