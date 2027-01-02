"use client"
import { useState } from "react"
import Link from "next/link"
import { leaveDevice, takeDevice, useDone } from "./done"

type Item = { slug: string; name: string; teaser: string; memo?: true }

/** 과목별 주제 목록. 끝낸 주제 표시는 회원이면 계정, 아니면 이 브라우저의 기록(done.ts). */
export default function LessonList({ groups }: { groups: { subject: string; items: Item[] }[] }) {
  const { done, who, offer, waiting, lost } = useDone(), all = groups.flatMap((g) => g.items), n = all.filter((l) => done.has(l.slug)).length
  const next = n > 0 ? all.find((l) => !done.has(l.slug)) : undefined
  return (
    <>
      <nav aria-label="과목" className="mt-5 flex flex-wrap gap-2">
        {groups.map((g, i) => <a key={g.subject} href={`#s${i + 1}`} className="border border-line bg-paper rounded px-3 py-1.5 text-[14px] hover:border-wood">{g.subject} <span className="text-muted tabular">{g.items.length}</span></a>)}
      </nav>
      {offer.length > 0 && <TakeDevice n={offer.length} />}
      {n > 0 && (
        <p className="mt-4 text-[15px]">전체 {all.length}개 중 <b className="tabular">{n}개</b>를 끝냈습니다.
          {next && <> 다음은 <Link href={`/principles/${next.slug}`} prefetch={false} className="text-rust underline">{next.name}</Link>입니다.</>}</p>
      )}
      {who === "guest" && n > 0 && <p className="mt-1 text-[14px] text-muted">끝냄 표시는 이 기기에만 저장됩니다. <Link href="/login?next=/principles" className="text-rust underline">로그인</Link>하면 어느 기기에서나 보입니다.</p>}
      {lost && <p role="status" className="mt-1 text-[14px] text-muted">내 끝냄 기록을 불러오지 못했습니다. 공부는 그대로 할 수 있고, 새로고침하면 다시 불러옵니다.</p>}
      {waiting > 0 && !lost && <p role="status" className="mt-1 text-[14px] text-muted">{waiting}개는 아직 계정에 저장하지 못했습니다. 이 기기에 적어 두었다가 다음에 열 때 다시 저장합니다.</p>}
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

/** 로그인했는데 이 기기에 비회원 때 표시가 있으면 한 번 묻는다. 자동으로 옮기지 않는다. */
function TakeDevice({ n }: { n: number }) {
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(false)
  const B = "min-h-11 px-4 rounded text-[15px] font-semibold disabled:opacity-50"
  return (
    <section aria-label="이 기기의 끝냄 표시" className="mt-4 rounded border border-line bg-paper p-4">
      <p className="text-[16px] font-semibold leading-snug">이 기기의 끝냄 표시를 내 기록으로 가져올까요?</p>
      <p className="mt-1 text-[14px] leading-relaxed text-muted">로그인하지 않고 끝낸 주제가 {n}개 있습니다. 내가 끝낸 것이 아니면 가져오지 마세요.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button disabled={busy} className={`${B} bg-wood text-onwood`} onClick={async () => { setBusy(true); setFailed(false); if (!(await takeDevice())) setFailed(true); setBusy(false) }}>{busy ? "가져오는 중" : "가져오기"}</button>
        <button disabled={busy} className={`${B} border border-wood`} onClick={leaveDevice}>가져오지 않기</button>
      </div>
      {failed && <p role="alert" className="mt-2 text-[14px] text-[#B3261E]">저장하지 못했습니다. 잠시 뒤 다시 눌러 주세요.</p>}
    </section>
  )
}
