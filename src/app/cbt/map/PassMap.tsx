"use client"
import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { EMPTY, FULL, GOAL, LANDS, ROUNDS, daysLeft, gainOf, nextLand, parseSave, scoreOf, skipDays, stateOf, type LandInfo, type Save } from "@/lib/pass-map"
import { BTN, BTN_MAIN, CARD, LandMap, REGIONS, regionOf } from "./LandMap"
import Play from "./Play"

// 60점 합격 지도 (2027-01-02, 맛보기): 지도 → 땅 누름 → 짧은 풀이(Play) → 내 땅 → 추정 점수가 오름.
//  - 규칙·점수는 src/lib/pass-map.ts, 문제는 pass-map-questions.ts(공개 기출만). 기록은 이 브라우저에만.
//  - 풀이 화면은 주소 ?land=번호 로 연다(휴대폰 뒤로 가기를 누르면 지도로 돌아오게).
const LS = "elemaster_pass_map_machine_v1"
const HOUR = 3_600_000

export default function PassMap({ concepts }: { concepts: Record<number, string | null> }) {
  const [save, setSave] = useState<Save | null>(null)
  const [now, setNow] = useState(0)
  const [picked, setPicked] = useState<LandInfo | null>(null)
  const [round, setRound] = useState(0)   // 같은 땅을 다시 풀 때 풀이 화면을 새로 시작
  const param = Number(useSearchParams().get("land")), playing = LANDS.find((l) => l.id === param) ?? null

  // 저장은 브라우저에만 있어서 처음 그린 뒤에 읽는다. 켜 둔 채 날이 바뀌면 다시 센다.
  useEffect(() => {
    const read = () => { setSave(parseSave(localStorage.getItem(LS))); setNow(Date.now()) }
    read()
    const t = setInterval(() => setNow(Date.now()), HOUR)
    window.addEventListener("storage", read)   // 다른 탭에서 푼 것
    return () => { clearInterval(t); window.removeEventListener("storage", read) }
  }, [])

  const update = (f: (s: Save, now: number) => Save) => {
    const at = Date.now()
    const next = f(parseSave(localStorage.getItem(LS)), at)
    try { localStorage.setItem(LS, JSON.stringify(next)) } catch { /* 저장 공간 없음: 이 화면에서만 이어진다 */ }
    setSave(next); setNow(at)
  }
  const open = (l: LandInfo) => {
    setPicked(null); setRound((n) => n + 1)
    const url = `/cbt/map?land=${l.id}`
    if (playing) window.history.replaceState(null, "", url); else window.history.pushState(null, "", url)
    window.scrollTo({ top: 0 })
  }
  const toMap = () => { window.history.replaceState(null, "", "/cbt/map"); window.scrollTo({ top: 0 }) }

  if (!save) return <p className="py-16 text-center text-muted">불러오는 중...</p>
  if (playing) return (
    <Play key={`${playing.id}-${round}`} land={playing} save={save} now={now} concept={concepts[playing.id]} update={update} onOpen={open} onMap={toMap} />
  )

  const score = scoreOf(save, now), next = nextLand(save, now)
  const mine = LANDS.filter((l) => save.lands[l.id]), faded = mine.filter((l) => stateOf(save.lands[l.id], now) === "faded")
  return (
    <main className="max-w-xl mx-auto px-4 pt-5 pb-10 space-y-4">
      <header>
        <p className="text-[13px] font-semibold text-muted">전기기능장 필기 · 맛보기</p>
        <h1 className="mt-0.5 text-[24px] font-bold">60점 합격 지도: 전기기기</h1>
      </header>

      <ScoreBar score={score} mine={mine.length} />

      {next ? (
        <section className="flex items-center gap-3 rounded border-2 border-amp bg-paper p-3 pl-4" aria-label="다음 한 수">
          <p className="min-w-0 flex-1 leading-snug">
            <span className="text-[13px] font-semibold text-rust">다음 한 수: 가장 많이 오르는 {save.lands[next.id] ? "흐려진 땅" : "땅"}</span>
            <b className="mt-0.5 block text-[16px]">{next.name}</b>
          </p>
          <button onClick={() => open(next)} className={BTN_MAIN + " shrink-0"}>풀기 <span className="tabular">+{gainOf(next, save, now).toFixed(1)}점</span></button>
        </section>
      ) : <p className={CARD + " p-4 text-[15px]"}><b>모든 땅이 내 땅입니다.</b> 흐려지는 땅이 생기면 여기에 알려 드립니다.</p>}

      <section aria-label="지도">
        <p className="text-[13px] text-muted">땅이 클수록 시험에 자주 나온 주제입니다. 아무 땅이나 눌러도 됩니다.</p>
        <LandMap save={save} now={now} next={next} onPick={setPicked} />
        <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[13px]">
          {REGIONS.map((r, i) => {
            const all = LANDS.filter((l) => regionOf(l.id) === i), got = all.filter((l) => save.lands[l.id]).length
            return (
              <li key={r.name} className="flex items-center gap-1.5">
                <span aria-hidden className="h-3 w-3 rounded-sm" style={{ background: r.color }} />
                {r.name} <span className="tabular text-muted">{got}/{all.length}</span>{got === all.length && <b className="text-rust">완성</b>}
              </li>
            )
          })}
        </ul>
        {faded.length > 0 && <p className="mt-2 text-center text-[14px] font-semibold text-rust">줄무늬로 흐려진 땅 {faded.length}곳: 두 문제만 맞히면 돌아옵니다.</p>}
      </section>

      <details className={CARD + " p-4 text-[14px] leading-relaxed"}>
        <summary className="cursor-pointer font-semibold">추정 점수는 어떻게 셈하나요?</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
          <li>필기 60문제 가운데 전기기기는 약 12문제이므로 100점 가운데 {FULL}점 몫으로 봅니다.</li>
          <li>이 {FULL}점을 주제마다 지난 {ROUNDS}회 시험에 나온 횟수대로 나눴습니다.</li>
          <li>내 땅은 80%, 흐려진 땅은 50%, 아직 못 얻은 땅은 찍어서 25%를 맞힌다고 봅니다. 그래서 처음 점수는 5점이고 모두 얻으면 16점입니다.</li>
          <li>실제 시험 점수를 약속하는 숫자가 아닙니다.</li>
        </ul>
        <p className="mt-2 text-muted">기록은 이 브라우저에만 저장됩니다.</p>
      </details>

      <Trial onSkip={() => update((s) => skipDays(s, 4))} onReset={() => update(() => EMPTY)} disabled={mine.length === 0} />
      {picked && <Sheet land={picked} save={save} now={now} onClose={() => setPicked(null)} onGo={() => open(picked)} />}
    </main>
  )
}

function ScoreBar({ score, mine }: { score: number; mine: number }) {
  const pct = (v: number) => `${(v / FULL) * 100}%`
  return (
    <section className={CARD + " p-4"} aria-label="추정 점수">
      <p className="flex items-baseline justify-between gap-3">
        <span><span className="text-[14px] text-muted">추정 점수 </span><b className="text-[30px] leading-none tabular">{score.toFixed(1)}</b><span className="text-[14px] text-muted tabular"> / {FULL}점</span></span>
        <span className="shrink-0 text-[14px] tabular">내 땅 <b>{mine}</b>/{LANDS.length}</span>
      </p>
      <div className="relative mt-3 h-3 rounded-full bg-board" aria-hidden>
        <div className="h-full rounded-full bg-amp transition-[width] duration-700" style={{ width: pct(score) }} />
        <div className="absolute -top-1 h-5 w-[3px] -translate-x-1/2 bg-wood" style={{ left: pct(GOAL) }} />
      </div>
      <p className="mt-2 text-[13px] text-muted">
        {score >= GOAL ? `전기기기에서 합격선(60%)인 ${GOAL}점을 넘었습니다.` : `세로줄이 합격선(60%)인 ${GOAL}점입니다. ${(GOAL - score).toFixed(1)}점 남았습니다.`}
      </p>
    </section>
  )
}

function Sheet({ land, save, now, onClose, onGo }: { land: LandInfo; save: Save; now: number; onClose: () => void; onGo: () => void }) {
  const o = save.lands[land.id], state = stateOf(o, now), gain = gainOf(land, save, now)
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    window.addEventListener("keydown", esc)
    return () => window.removeEventListener("keydown", esc)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={land.name} onClick={(e) => e.stopPropagation()} className="w-full max-w-xl rounded-t-2xl bg-paper p-5 pb-7">
        <p className="text-[13px] font-semibold" style={{ color: REGIONS[regionOf(land.id)].color }}>{REGIONS[regionOf(land.id)].name}</p>
        <h2 className="mt-0.5 text-[20px] font-bold">{land.name}</h2>
        <p className="mt-2 text-[15px] leading-relaxed">
          지난 {ROUNDS}회 시험에 <b className="tabular">{land.count}문제</b> 나왔습니다.{" "}
          {state === "none" ? "많아야 다섯 문제입니다. 한 번까지 틀려도 내 땅이 됩니다." : state === "faded" ? "오래 안 봐서 흐려졌습니다. 두 문제만 맞히면 돌아옵니다." : `내 땅입니다. ${daysLeft(o, now)}일 뒤에 흐려집니다.`}
        </p>
        <div className="mt-4 flex gap-2">
          <button onClick={onClose} className={BTN}>닫기</button>
          <button autoFocus onClick={onGo} className={BTN_MAIN + " flex-1"}>
            {state === "none" ? `땅 얻기 (약 +${gain.toFixed(1)}점)` : state === "faded" ? `되찾기 (약 +${gain.toFixed(1)}점)` : "한 번 더 풀기"}
          </button>
        </div>
      </div>
    </div>
  )
}

/** 맛보기 동안만: 며칠 기다리지 않고 흐려진 땅을 보게 하고, 처음부터 다시 할 수 있게 */
function Trial({ onSkip, onReset, disabled }: { onSkip: () => void; onReset: () => void; disabled: boolean }) {
  const [ask, setAsk] = useState(false)
  return (
    <section className="border-t border-line pt-4 text-[13px] text-muted" aria-label="맛보기 도구">
      <p>맛보기 도구: 기다리지 않고 흐려진 땅을 볼 수 있습니다.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button onClick={() => { onSkip(); window.scrollTo({ top: 0, behavior: "smooth" }) }} disabled={disabled} className="rounded border border-line bg-paper px-3 py-2 text-ink disabled:opacity-40">4일 지난 것처럼 보기</button>
        {ask
          ? <button onClick={() => { onReset(); setAsk(false) }} className="rounded border border-red-600 bg-paper px-3 py-2 font-semibold text-red-700">정말 기록 지우기</button>
          : <button onClick={() => setAsk(true)} className="rounded border border-line bg-paper px-3 py-2 text-ink">처음부터 다시</button>}
      </div>
    </section>
  )
}
