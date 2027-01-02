"use client"
import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import Bars from "@/app/components/Bars"
import { OptionText, QuestionImage } from "@/app/components/ExamText"
import RelatedMedia from "../RelatedMedia"
import { shuffle } from "@/lib/random-exam"
import { FULL, GOAL, gainOf, goalOf, markTried, nextLand, orderPlay, scoreOf, stateOf, winLand, type LandInfo, type Save } from "@/lib/pass-map"
import { loadLand, loadNote, type MapQuestion } from "@/lib/pass-map-questions"
import { BTN, BTN_MAIN, CARD, LandFill } from "./LandMap"

// 땅 한 곳 풀이. 얻기 = 5문제 중 4개, 되찾기(흐려진 땅) = 두 문제 맞힐 때까지.
// 틀리면 그 자리에서 풀이와 관련 영상을 펼친다. 맞히면 풀이는 접어 두고 바로 다음으로.
const NUMS = [1, 2, 3, 4] as const
type Props = {
  land: LandInfo; save: Save; now: number; concept: string | null
  update: (f: (s: Save, now: number) => Save) => void; onOpen: (l: LandInfo) => void; onMap: () => void
}

export default function Play({ land, save, now, concept, update, onOpen, onMap }: Props) {
  // 시작할 때의 모습을 잡아 둔다(푸는 동안 기록이 바뀌어도 규칙과 문제 차례는 그대로)
  const [start] = useState(() => ({ save, had: stateOf(save.lands[land.id], now) === "mine", mode: stateOf(save.lands[land.id], now) === "faded" ? "keep" as const : "take" as const, score: scoreOf(save, now) }))
  const [list, setList] = useState<MapQuestion[] | null>(null)
  const [err, setErr] = useState(false)
  const [at, setAt] = useState(0)
  const [chosen, setChosen] = useState<number | null>(null)
  const [right, setRight] = useState(0)
  const [wrong, setWrong] = useState(0)
  const [end, setEnd] = useState<"won" | "lost" | null>(null)
  const top = useRef<HTMLDivElement>(null)

  const load = useCallback(() => {
    loadLand(land.id).then((all) => {
      const by = new Map(all.map((q) => [q.id, q]))
      setList(orderPlay(shuffle(all.map((q) => q.id)), start.save.tried).map((id) => by.get(id)!))
    }).catch((e) => { console.error("[합격 지도]", e); setErr(true) })
  }, [land.id, start])
  useEffect(load, [load])

  const back = <button onClick={onMap} className="-ml-1 px-1 py-2 text-[14px] text-rust underline">지도로</button>
  const wrap = (body: React.ReactNode) => <main className="max-w-xl mx-auto px-4 pt-3 pb-10 space-y-4">{body}</main>
  if (err) return wrap(<>{back}<div role="alert" className={CARD + " p-6 text-center"}><p className="mb-4">문제를 불러오지 못했습니다.</p><button onClick={() => { setErr(false); load() }} className={BTN}>다시 시도</button></div></>)
  if (!list) return wrap(<>{back}<p className="py-16 text-center text-muted">문제를 불러오는 중...</p></>)
  if (list.length === 0) return wrap(<>{back}<p className={CARD + " p-6"}>이 땅에는 아직 풀 수 있는 기출이 없습니다.</p></>)

  const { size, need } = goalOf(start.mode, list.length), spare = size - need   // 틀려도 되는 수
  if (end) return wrap(<End land={land} won={end === "won"} had={start.had} mode={start.mode} right={right} size={size} need={need} from={start.score} save={save} now={now} onOpen={onOpen} onMap={onMap} />)

  const q = list[at % list.length], ok = chosen === q.answer
  const won = right >= need, lost = start.mode === "take" && wrong > spare
  const choose = (n: number) => {
    if (chosen !== null) return
    const hit = n === q.answer
    setChosen(n)
    if (hit) setRight(right + 1); else setWrong(wrong + 1)
    const wins = hit && right + 1 >= need
    update((s, t) => { const m = markTried(s, q.id, hit, t); return wins ? winLand(m, land.id, t) : m })
  }
  const next = () => {
    if (won) setEnd("won"); else if (lost) setEnd("lost"); else { setAt(at + 1); setChosen(null) }
    top.current?.scrollIntoView()
  }
  return wrap(
    <>
      <div ref={top} className="flex scroll-mt-20 items-center gap-3">
        <LandFill id={land.id} ratio={right / need} className={"h-20 w-20 shrink-0 " + (chosen !== null && !ok ? "motion-safe:animate-[map-shake_.35s]" : "")} />
        <div className="min-w-0 flex-1">
          <h1 className="text-[17px] font-bold leading-snug">{land.name}</h1>
          <p className="mt-1 text-[14px] tabular" aria-live="polite">
            {won ? "땅이 다 찼습니다" : <>{need - right}문제 더 맞히면 {start.mode === "keep" ? "돌아옵니다" : "내 땅"}</>}
          </p>
          {start.mode === "take" && <p className="text-[13px] text-muted">{lost ? "틀릴 수 있는 수를 넘었습니다" : spare - wrong > 0 ? "한 번은 틀려도 됩니다" : "이제 틀리면 처음부터입니다"}</p>}
        </div>
        {back}
      </div>

      <article className={CARD + " p-4"}>
        <p className="text-[13px] text-muted tabular">{q.year}년 제{q.round}회 기출</p>
        <p className="mt-1.5 whitespace-pre-wrap break-words text-[16px] font-medium leading-relaxed"><Bars text={q.question_text} /></p>
        <QuestionImage src={q.image_url} />
      </article>

      <div className="space-y-2">
        {NUMS.map((n) => {
          const look = chosen === null ? "border-line bg-paper active:border-wood" : n === q.answer ? "border-green-700 bg-green-50 text-green-800 font-semibold" : n === chosen ? "border-red-600 bg-red-50 text-red-700" : "border-line bg-paper text-muted"
          return (
            <button key={n} onClick={() => choose(n)} disabled={chosen !== null} className={"block w-full break-words rounded border-2 px-4 py-3 text-left text-[15px] " + look}>
              {n}. <OptionText text={q[`option_${n}`]} />{chosen !== null && (n === q.answer || n === chosen) && <span className="whitespace-nowrap"> ({n === q.answer ? "정답" : "내 답"})</span>}
            </button>
          )
        })}
      </div>

      {chosen !== null && (
        <>
          <div className="sticky bottom-0 z-10 -mx-4 flex items-center gap-3 border-t border-line bg-board px-4 py-3">
            <p role="status" className={"flex-1 text-[16px] font-bold " + (ok ? "text-green-800" : "text-red-700")}>{ok ? "맞았습니다" : `틀렸습니다. 정답은 ${q.answer}번`}</p>
            <button onClick={next} className={BTN_MAIN}>{won || lost ? "결과 보기" : "다음 문제"}</button>
          </div>
          <Why key={q.id} id={q.id} open={!ok} concept={concept} />
        </>
      )}
    </>,
  )
}

function Why({ id, open, concept }: { id: number; open: boolean; concept: string | null }) {
  const [shown, setShown] = useState(open)
  const [note, setNote] = useState<string | null | undefined>(undefined)
  useEffect(() => {
    let alive = true
    loadNote(id).catch(() => null).then((t) => { if (alive) setNote(t) })
    return () => { alive = false }
  }, [id])
  if (!shown) return <button onClick={() => setShown(true)} className="w-full py-2 text-[14px] text-rust underline">풀이 보기</button>
  return (
    <>
      <section className={CARD + " p-4 text-[15px] leading-relaxed"} aria-label="풀이">
        <p className="whitespace-pre-wrap break-words">{note === undefined ? "풀이를 불러오는 중..." : note ? <Bars text={note} /> : "저장된 풀이가 없습니다."}</p>
        {concept && <p className="mt-3"><Link href={concept} target="_blank" className="text-rust underline">이 주제 개념 정리 읽기</Link></p>}
      </section>
      {open && <RelatedMedia questionId={id} max={2} />}
    </>
  )
}

function End({ land, won, had, mode, right, size, need, from, save, now, onOpen, onMap }: {
  land: LandInfo; won: boolean; had: boolean; mode: "take" | "keep"; right: number; size: number; need: number; from: number; save: Save; now: number
  onOpen: (l: LandInfo) => void; onMap: () => void
}) {
  const to = scoreOf(save, now), shown = useCount(won ? from : to, to), next = nextLand(save, now)
  const pct = (v: number) => `${(v / FULL) * 100}%`
  return (
    <section className={CARD + " p-6 text-center"}>
      <LandFill id={land.id} ratio={won ? 1 : right / need} className={"mx-auto h-44 w-full " + (won ? "motion-safe:animate-[map-pop_.5s]" : "")} />
      <h1 className="mt-4 text-[22px] font-bold" role="status">{won ? (had || mode === "keep" ? "땅을 지켰습니다" : "내 땅이 됐습니다") : had ? "이번에는 모자랐습니다" : "아직 얻지 못했습니다"}</h1>
      <p className="mt-1 text-[15px] text-muted">{land.name}</p>
      {won ? (
        <>
          <p className="mt-5 text-[14px] text-muted">전기기기 추정 점수</p>
          <p className="tabular"><b className="text-[40px] leading-tight">{shown.toFixed(1)}</b><span className="text-muted"> / {FULL}점</span>{to - from >= 0.05 && <b className="ml-2 text-rust">+{(to - from).toFixed(1)}</b>}</p>
          <div className="relative mx-auto mt-2 h-3 max-w-xs rounded-full bg-board" aria-hidden>
            <div className="h-full rounded-full bg-amp" style={{ width: pct(shown) }} />
            <div className="absolute -top-1 h-5 w-[3px] -translate-x-1/2 bg-wood" style={{ left: pct(GOAL) }} />
          </div>
          <p className="mt-2 text-[13px] text-muted">{from < GOAL && to >= GOAL ? `합격선 ${GOAL}점을 넘었습니다!` : to >= GOAL ? `합격선 ${GOAL}점을 넘긴 상태입니다.` : `합격선까지 ${(GOAL - to).toFixed(1)}점 남았습니다.`}</p>
          {next && <button onClick={() => onOpen(next)} className={BTN_MAIN + " mt-6 w-full"}><span className="block text-[13px] font-normal opacity-85">다음 한 수 · 약 +{gainOf(next, save, now).toFixed(1)}점</span>{next.name}</button>}
        </>
      ) : (
        <>
          <p className="mt-4 text-[15px] leading-relaxed">{size}문제 가운데 {need}문제를 맞혀야 합니다. 다시 하면 방금 틀린 문제부터 나옵니다.{had && " 이미 얻은 땅은 그대로입니다."}</p>
          <button onClick={() => onOpen(land)} className={BTN_MAIN + " mt-6 w-full"}>다시 도전</button>
        </>
      )}
      <button onClick={onMap} className={BTN + " mt-2 w-full"}>지도 보기</button>
    </section>
  )
}

/** from 에서 to 까지 1초 동안 올라가는 숫자 (움직임 줄이기 설정이면 바로 to) */
function useCount(from: number, to: number) {
  const [v, setV] = useState(from)
  useEffect(() => {
    const ms = from === to || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1000, t0 = performance.now()
    let id = requestAnimationFrame(function step(t) {
      const k = ms === 0 ? 1 : Math.min(1, Math.max(0, t - t0) / ms)
      setV(from + (to - from) * (1 - (1 - k) ** 3))
      if (k < 1) id = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(id)
  }, [from, to])
  return v
}
