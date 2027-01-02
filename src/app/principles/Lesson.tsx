"use client"
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Bars from "@/app/components/Bars"
import { OptionText, QuestionBody } from "@/app/components/ExamText"
import { MEMO_STEPS, STEPS, type Ask, type Cover, type Lesson as LessonData, type Past, type Read } from "@/lib/principles/types"
import { calcKind } from "@/lib/calculator-links"
import { linkedLesson } from "@/lib/principle-links"
import { BackToQuestion, CalcLink, SimilarQuestions, cameFrom } from "./AfterLesson"
import { markDone } from "./done"
import type { PastQuestion } from "./load"

// 3분 원리 수업 화면: 한 화면에 한 단계. 예상·기출·한 번 더는 답을 골라야 넘어간다. 점수·시간은 세지 않고, 끝낸 주제만 적는다(done.ts).
//  - 기출을 틀리면 까닭이 있는 단계로 보내고, 거기서 [풀던 문제로] 로 돌아온다.

type Props = { lesson: LessonData; past: Record<string, PastQuestion>; figs: Record<string, React.ReactNode>; concept: string; video: string | null; next: { slug: string; name: string } }
const MAIN = "flex-1 min-h-12 px-4 rounded bg-wood text-onwood text-[16px] font-semibold hover:brightness-125 disabled:opacity-40"
const SUB = "min-h-12 px-4 rounded border border-wood text-[16px] font-semibold hover:bg-board"
const NUM = ["①", "②", "③", "④"]

const Rich = ({ text }: { text: string }) => <>{text.split("**").map((s, i) => (i % 2 ? <b key={i}><Bars text={s} /></b> : <Bars key={i} text={s} />))}</>

export default function Lesson({ lesson, past, figs, concept, video, next }: Props) {
  const { pages } = lesson, steps = lesson.memo ? MEMO_STEPS : STEPS
  const [at, setAt] = useState(0)
  const [picks, setPicks] = useState<Record<number, number>>({})   // 화면마다 마지막으로 고른 보기(0부터)
  const [shown, setShown] = useState<Record<number, boolean>>({})  // 기출에서 [답 보기] 를 누른 화면
  const [from, setFrom] = useState<number | null>(null)            // 다시 보러 오기 전에 풀던 기출
  const [origin, setOrigin] = useState<number | null>(null)        // 틀리고 온 기출(주소의 ?from=)
  // 미리 만들어 둔 화면이라 주소의 ?from= 은 브라우저에서만 읽는다
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setOrigin(cameFrom(lesson.slug)) }, [lesson.slug])
  const top = useRef<HTMLHeadingElement>(null), nav = useRef<HTMLDivElement>(null)
  const page = pages[at], picked = picks[at], last = at === pages.length - 1

  const go = (i: number) => {
    setAt(i)
    requestAnimationFrame(() => { window.scrollTo({ top: 0 }); top.current?.focus({ preventScroll: true }) })
  }
  const pick = (i: number) => setPicks((p) => ({ ...p, [at]: i }))
  // 고르면 아래에 나온 설명이 휴대폰 화면 밖에 있을 수 있어 보이는 곳까지 내린다(이미 보이면 움직이지 않음)
  const answered = (page.k === "ask" || page.k === "past") && picked !== undefined
  useEffect(() => { if (answered) nav.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }) }, [answered, picked, shown])

  const question = page.k !== "past" ? undefined : page.own ? { text: page.own.q, image: null, options: page.own.options, answer: page.answer } : past[`${page.ai ? "a" : "q"}${page.id}`]
  const solved = page.k === "past" && !!question && (shown[at] || picked === question.answer - 1)
  const open = page.k === "read" || page.k === "cover" || (page.k === "ask" ? picked !== undefined : solved || !question)
  const finished = last && open
  useEffect(() => { if (finished) markDone(lesson.slug) }, [finished, lesson.slug])
  const sameStep = pages.filter((p) => p.step === page.step), nth = sameStep.indexOf(page) + 1
  const first = pages[0], practice = !!linkedLesson(lesson.slug)
  const calcs = practice ? [...new Set([...pages.flatMap((p) => (p.k === "past" ? [calcKind(p)] : [])), origin ? calcKind({ id: origin }) : undefined])].filter((k) => k !== undefined) : []

  return (
    <main className="max-w-xl mx-auto px-4 pt-4 pb-6">
      <div className="flex items-baseline justify-between gap-3 text-[14px]">
        <Link href="/principles" className="text-rust underline">3분 원리</Link>
        <span className="text-muted">{lesson.name}</span>
      </div>
      {origin !== null && !finished && <div className="mt-2"><BackToQuestion className="min-h-11 text-[14px] text-rust underline" /></div>}
      <ol aria-label="단계" className="mt-3 grid grid-cols-5 gap-1.5">
        {steps.map((s, i) => (
          <li key={s} aria-current={page.step === i + 1 ? "step" : undefined}
            className={`border-t-4 pt-1 text-[12px] sm:text-[13px] text-center whitespace-nowrap ${i + 1 === page.step ? "border-rust font-bold" : i + 1 < page.step ? "border-amp text-muted" : "border-line text-muted"}`}>{s}</li>
        ))}
      </ol>

      <section className="mt-4 bg-paper border border-line rounded p-4 sm:p-5">
        <h1 ref={top} tabIndex={-1} className="text-[14px] font-semibold text-rust outline-none">
          {page.step}단계. {steps[page.step - 1]}{sameStep.length > 1 && ` (${nth}/${sameStep.length})`}
        </h1>
        {page.k === "ask" && <AskView p={page} picked={picked} pick={pick} figs={figs} />}
        {page.k === "read" && <ReadView p={page} figs={figs} note={at === 1 && first.k === "ask" && picks[0] !== undefined
          ? picks[0] === first.answer ? `예상이 맞았습니다. ${first.why}` : `고른 답은 "${first.options[picks[0]]}"입니다. ${first.why}` : undefined} />}
        {page.k === "cover" && <CoverView p={page} />}
        {page.k === "past" && (question
          ? <PastView p={page} q={question} picked={picked} pick={pick} solved={solved} reveal={() => setShown((s) => ({ ...s, [at]: true }))}
              backStep={pages[page.back].step} review={() => { setFrom(at); go(page.back) }} />
          : <p className="mt-3 text-[16px]">문제를 불러오지 못했습니다. 그냥 넘어가도 됩니다.</p>)}
      </section>

      {last && open && (
        <section className="mt-4 text-[15px]">
          <p className="font-semibold">{lesson.name}, 여기까지입니다.</p>
          {practice && <SimilarQuestions slug={lesson.slug} from={origin} />}
          <div className="mt-3 flex flex-wrap gap-2">
            {origin !== null && <BackToQuestion className="px-4 py-2.5 rounded bg-wood text-onwood font-semibold" />}
            <Link href={`/principles/${next.slug}`} className={`px-4 py-2.5 rounded font-semibold ${origin !== null ? "border border-wood" : "bg-wood text-onwood"}`}>다음 원리: {next.name}</Link>
            <Link href={concept} className="px-4 py-2.5 rounded border border-wood font-semibold">필수개념에서 정리 보기</Link>
            {video && <Link href={video} className="px-4 py-2.5 rounded border border-wood font-semibold">이 주제 영상 보기</Link>}
          </div>
          {calcs.map((k) => <div key={k}><CalcLink kind={k} /></div>)}
          {lesson.source && <p className="mt-3 text-[13px] leading-relaxed text-muted">값의 출처: {lesson.source}</p>}
        </section>
      )}

      <div ref={nav} className="mt-4 flex gap-2 scroll-mb-4">
        {from !== null && page.k !== "past"
          ? <button className={MAIN} onClick={() => { setFrom(null); go(from) }}>풀던 문제로 돌아가기</button>
          : <>
              {at > 0 && <button className={SUB} onClick={() => go(at - 1)}>이전</button>}
              {!last && <button className={MAIN} disabled={!open} onClick={() => go(at + 1)}>{open ? "다음" : page.k === "ask" ? "답을 고르면 넘어갑니다" : "문제를 풀면 넘어갑니다"}</button>}
            </>}
      </div>
    </main>
  )
}

/** 보기 단추. mark: 맞음·틀림 표시(아직 모르면 null) */
function Option({ on, mark, onClick, disabled, children }: { on: boolean; mark: "o" | "x" | null; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  const look = mark === "o" ? "border-[#2E7D32] bg-[#E6F0E0]" : mark === "x" ? "border-[#B3261E] bg-[#F8E4E0]" : on ? "border-rust bg-blue-50" : "border-line hover:border-wood"
  return (
    <button onClick={onClick} disabled={disabled} aria-pressed={on} className={`flex w-full min-h-12 items-center justify-between gap-3 rounded border-2 px-3 py-2 text-left text-[16px] leading-snug ${look}`}>
      <span className="min-w-0">{children}</span>
      {mark && <span className={`shrink-0 text-[14px] font-bold ${mark === "o" ? "text-[#256428]" : "text-[#B3261E]"}`}>{mark === "o" ? "맞음" : "아님"}</span>}
    </button>
  )
}

function AskView({ p, picked, pick, figs }: { p: Ask; picked?: number; pick: (i: number) => void; figs: Props["figs"] }) {
  const done = p.step === 5 && picked !== undefined   // 예상해 보기의 답은 다음 화면에서 이유와 함께
  return (
    <>
      {p.lead && <p className="mt-2 text-[16px] leading-[1.7]"><Rich text={p.lead} /></p>}
      <p className="mt-2 text-[19px] font-bold leading-snug text-pretty"><Bars text={p.q} /></p>
      {p.fig && figs[p.fig]}
      <div className="mt-4 space-y-2">
        {p.options.map((o, i) => <Option key={o} on={picked === i} disabled={done} mark={done ? (i === p.answer ? "o" : i === picked ? "x" : null) : null} onClick={() => pick(i)}><Bars text={o} /></Option>)}
      </div>
      <div aria-live="polite">{done && <><p className="mt-4 text-[16px] leading-[1.7]"><Bars text={p.why} /></p>{p.after && figs[p.after]}</>}</div>
    </>
  )
}

function ReadView({ p, note, figs }: { p: Read; note?: string; figs: Props["figs"] }) {
  return (
    <>
      <h2 className="mt-1 text-[20px] font-bold leading-snug"><Bars text={p.title} /></h2>
      {note && <p className="mt-2 rounded bg-blue-50 px-3 py-2 text-[15px] leading-relaxed">{note}</p>}
      {p.fig && figs[p.fig]}
      {p.text.map((t) => <p key={t} className="mt-3 text-[16px] leading-[1.7]"><Rich text={t} /></p>)}
      {p.rows && (
        <dl className="mt-4 rounded bg-blue-50 px-4 py-1">
          {p.rows.map(([n, v]) => <div key={n} className="flex items-baseline justify-between gap-4 py-2 border-b border-line last:border-0"><dt className="text-[15px] leading-snug">{n}</dt><dd className="text-right text-[17px] font-bold leading-snug">{v}</dd></div>)}
        </dl>
      )}
      {p.formula && (
        <dl className="mt-4 rounded bg-blue-50 px-4 py-1">
          {p.formula.map(([f, note]) => (
            <div key={f} className="py-2 border-b border-line last:border-0">
              <dt className="text-[18px] font-bold"><Bars text={f} /></dt>
              <dd className="text-[14px] leading-relaxed text-muted"><Bars text={note} /></dd>
            </div>
          ))}
        </dl>
      )}
    </>
  )
}

/** 가림판: 값을 가려 두고 떠올린 다음 하나씩 열어 본다. 맞았는지는 세지 않는다. */
function CoverView({ p }: { p: Cover }) {
  const [seen, setSeen] = useState<number[]>([])
  return (
    <>
      <h2 className="mt-1 text-[20px] font-bold leading-snug">가린 값을 떠올려 보세요</h2>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">먼저 소리 내어 말해 본 다음 눌러서 확인하세요.</p>
      <ul className="mt-3 space-y-2">
        {p.rows.map(([n, v], i) => (
          <li key={n}>
            <button onClick={() => setSeen((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]))} aria-expanded={seen.includes(i)}
              className="flex w-full min-h-12 items-center justify-between gap-3 rounded border-2 border-line px-3 py-2 text-left hover:border-wood">
              <span className="min-w-0 text-[16px] leading-snug">{n}</span>
              <span aria-live="polite" className={`max-w-[55%] shrink-0 rounded px-2 py-1 text-right text-[16px] font-bold leading-snug ${seen.includes(i) ? "bg-[#E6F0E0] text-[#256428]" : "bg-wood text-onwood"}`}>{seen.includes(i) ? v : "눌러서 확인"}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

function PastView({ p, q, picked, pick, solved, reveal, backStep, review }: {
  p: Past; q: PastQuestion; picked?: number; pick: (i: number) => void; solved: boolean; reveal: () => void; backStep: number; review: () => void
}) {
  const calc = calcKind(p), right = q.answer - 1, wrong = picked !== undefined && !solved
  return (
    <>
      <p className="mt-1 mb-2 text-[13px] text-muted">{p.own ? "연습 문제 (직접 만든 것)" : q.round ? `제${q.round}회 기출` : "AI가 최신 기출을 바탕으로 새로 쓴 문제"}</p>
      <div className="[&_p]:!text-[17px] [&_p]:!text-ink"><QuestionBody text={q.text} image={q.image} /></div>
      <div className="space-y-2">
        {q.options.map((o, i) => (
          <Option key={i} on={picked === i} disabled={solved} mark={solved && i === right ? "o" : picked === i && i !== right ? "x" : null} onClick={() => pick(i)}>
            <span className="mr-2">{NUM[i]}</span><OptionText text={o} />
          </Option>
        ))}
      </div>
      <div aria-live="polite">
        {wrong && (
          <div className="mt-4 rounded bg-blue-50 px-3 py-3 text-[16px] leading-[1.7]">
            <p><Bars text={p.hint} /></p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={review} className="min-h-11 px-4 rounded bg-wood text-onwood text-[15px] font-semibold">{backStep}단계 다시 보기</button>
              <button onClick={reveal} className="min-h-11 px-4 rounded border border-wood text-[15px] font-semibold">답 보기</button>
            </div>
          </div>
        )}
        {solved && <p className="mt-4 text-[16px] leading-[1.7]"><Bars text={p.why} /></p>}
        {solved && calc && <CalcLink kind={calc} />}
      </div>
    </>
  )
}
