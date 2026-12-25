"use client"
import Link from "next/link"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { createClient } from "@/lib/supabase"
import { withNext } from "@/lib/next-path"
import SimVideoLink from "@/app/components/SimVideoLink"
import Xg5000Guide from "./Xg5000Guide"

// 실기 3D 배선 시뮬레이터 데모 (ElecMasterSim WebGL). 2026-12-21 사용자: 회원 전용 — 로그인 안 하면 시뮬레이터 칸 대신 안내 + [로그인]·[회원가입](끝나면 여기로).
// 빌드 파일도 src/proxy.ts 가 로그인 쿠키를 검사해 막는다(페이지만 막으면 빌드 주소로 직접 받을 수 있음).
// Unity 파일은 public/simulator/<BUILD>/Build/ (Brotli, 헤더는 next.config.ts, 빌드마다 새 번호 폴더 = 1년 캐시와 섞이지 않음).
// 틀(index.html)은 저장 주소를 지키려고 처음 올린 build124 폴더에 그대로 둔다(PAGE_DIR): Unity WebGL 은 브라우저 저장을
// 페이지 폴더 주소마다 따로 두기 때문(2026-12-23 시험, 그 index.html 머리 주석). 새 빌드는 Build 폴더를 더하고
// BUILD·BUILD_DATE 와 틀의 buildUrl·글 번호를 바꾼다. PAGE_DIR 은 바꾸지 않는다(바꾸면 회원들의 연습 저장·실전 기록이 안 보임).
const BUILD = "build131"
const BUILD_DATE = "2026-12-26"
const BUILD_MB = 13
const PAGE_DIR = "build124"
const SRC = `/simulator/${PAGE_DIR}/index.html`
const PC_SPEC: [string, string, string, string, string][] = [
  ["권장", "10·11", "최근 5년 안의 i5·라이젠 5급", "16GB", "Intel Iris Xe급 이상"],
  ["최소", "10", "4코어", "8GB", "내장 그래픽 (화면이 느릴 수 있습니다)"],
]
const STEPS = ["제어판 스케치", "넘버링", "소켓 배선", "배관", "외부 기구 결선", "본체 결합", "시운전·채점"]

const noSubscribe = () => () => {}

type Diag = { file: string; line: string; ok: boolean }

async function runDiag(): Promise<Diag[]> {
  const want: Record<string, string> = { "webgl.wasm.br": "application/wasm", "webgl.framework.js.br": "application/javascript", "webgl.data.br": "application/octet-stream" }
  const out: Diag[] = []
  for (const [file, type] of Object.entries(want)) {
    try {
      const r = await fetch(`/simulator/${BUILD}/Build/${file}`, { method: "HEAD", cache: "no-store" })
      const enc = r.headers.get("content-encoding") ?? "(없음)"
      const ct = r.headers.get("content-type") ?? "(없음)"
      out.push({ file, ok: r.ok && enc === "br" && ct.startsWith(type), line: `${r.status} · content-encoding: ${enc} · content-type: ${ct} · cache: ${r.headers.get("cache-control") ?? "-"}` })
    } catch (e) {
      out.push({ file, ok: false, line: `받기 실패: ${String(e)}` })
    }
  }
  return out
}

export default function SimulatorPage() {
  const [started, setStarted] = useState(false)
  const [ready, setReady] = useState(false)
  const [loadError, setLoadError] = useState("")
  // 서버 그림에서는 false, 브라우저에서 기기 확인 (하이드레이션 어긋남 없이)
  const mobile = useSyncExternalStore(noSubscribe, () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent), () => false)
  const [userId, setUserId] = useState<string | null | undefined>(undefined)
  const [diag, setDiag] = useState<Diag[] | null>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    createClient().auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null))
    const onMsg = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return
      if (e.data?.type === "ELEMASTER_SIM_READY") setReady(true)
      if (e.data?.type === "ELEMASTER_SIM_ERROR") setLoadError(String(e.data.message ?? ""))
    }
    window.addEventListener("message", onMsg)
    if (new URLSearchParams(window.location.search).has("diag")) runDiag().then(setDiag)
    return () => window.removeEventListener("message", onMsg)
  }, [])

  // 열면 칸이 커진다(아래 className): 위에 PC 사양·XG5000 칸이 있어 화면 가운데로 옮겨 준다
  useEffect(() => { if (started) boxRef.current?.scrollIntoView({ block: "center" }) }, [started])

  const fullscreen = () => { frameRef.current?.requestFullscreen?.().catch(() => {}) }

  return (
    <main className="min-h-screen bg-board text-ink">
      <div className="max-w-6xl mx-auto px-4 pt-5 pb-8">
        <p className="text-[13px] font-semibold tracking-wide text-muted">실기 · 3D 배선 시뮬레이터</p>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-2">
          <h1 className="text-[28px] sm:text-[32px] font-bold leading-tight">전기기능장 실기 판넬을 3D 로 배선해 봅니다</h1>
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold px-2 py-0.5 rounded border border-rust text-rust bg-paper tabular">
            데모 · {BUILD} · {BUILD_DATE}
          </span>
        </div>

        <ol className="mt-3 flex flex-wrap gap-x-1 gap-y-1 text-[14px] text-muted">
          {STEPS.map((s, i) => (
            <li key={s} className="whitespace-nowrap">
              <span className="text-ink font-semibold tabular">{"①②③④⑤⑥⑦"[i]}</span> {s}{i < STEPS.length - 1 && <span className="mx-1 text-line">→</span>}
            </li>
          ))}
        </ol>
        {/* PC 창에서 두 줄 안: 한 줄 늘면 1280x593 창에서 [시뮬레이터 열기] 가 첫 화면 밖으로 밀린다(2026-12-25 재 봄). */}
        <p className="mt-3 text-[15px] leading-relaxed">
          공개문제 1~10번을 위 순서대로 단계마다 연습하는 시뮬레이터입니다. <b>PLC 연결도 됩니다</b>: 내 PC 의 XG5000 시뮬레이터와 이어 직접 짠 래더로 돌려 봅니다.
          아직 만드는 중인 <b>데모</b>라 화면·기능이 바뀌거나 멈출 수 있고, 저장한 연습이 다음 판에서 열리지 않을 수 있습니다. 써 보시고 아래 [의견 보내기]로 알려 주세요.
        </p>
        <p className="mt-2 text-[14px] text-muted tabular">회원 전용 · PC 크롬·엣지 권장 · 처음 열 때 약 {BUILD_MB}MB 를 받습니다 · 휴대폰·태블릿은 지원하지 않습니다 · <SimVideoLink>유튜브 1분 영상 보기</SimVideoLink></p>

        {/* 열기 전에는 시뮬레이터 칸을 낮게 두어 [시뮬레이터 열기]·[로그인] 이 첫 화면에 보이게 한다. 좁은 화면(휴대폰)에서는 PC 사양·XG5000 칸을 그 아래로 보낸다. */}
        <div className="flex flex-col">
          <div className="order-last md:order-none">
            <PcSpec />
            <Xg5000Guide member={userId === undefined ? undefined : userId !== null} />
          </div>

          {mobile && (
            <div className="mt-4 border border-rust bg-paper px-4 py-3 text-[14px] rounded">
              휴대폰·태블릿에서는 화면이 작고 마우스 조작이 맞지 않아 제대로 쓰기 어렵습니다. PC 에서 열어 주세요.
            </div>
          )}

          {diag && (
            <div className="mt-4 border border-line bg-paper px-4 py-3 text-[13px] rounded font-mono">
              <p className="font-sans font-semibold mb-1">헤더 확인 (?diag)</p>
              {diag.map(d => <p key={d.file} className={d.ok ? "text-green-800" : "text-red-700"}>{d.ok ? "맞음" : "다름"} · {d.file} · {d.line}</p>)}
            </div>
          )}

          <div ref={boxRef} className={`mt-4 relative w-full bg-wood rounded overflow-hidden border border-wood ${started ? "aspect-[16/10] max-h-[78vh]" : "min-h-[130px] flex flex-col items-center justify-center gap-2.5 px-6 py-4 text-center text-onwood"}`}>
            {userId === undefined ? (
              <p className="text-onwood/80 text-[14px]">로그인 확인 중…</p>
            ) : userId === null ? (
              <>
                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5">
                  <p className="text-[20px] font-bold">회원만 이용할 수 있습니다</p>
                  <div className="flex gap-3">
                    <Link href={withNext("/login", "/simulator")} className="bg-amp text-ink font-bold text-[16px] px-6 py-2.5 rounded hover:brightness-105">로그인</Link>
                    <Link href={withNext("/signup", "/simulator")} className="bg-paper text-ink font-bold text-[16px] px-6 py-2.5 rounded hover:bg-white">회원가입</Link>
                  </div>
                </div>
                <p className="text-[14px] text-onwood/80">로그인하면 이 화면으로 돌아와 바로 열 수 있습니다. 회원가입은 무료입니다.</p>
              </>
            ) : started ? (
              <iframe
                ref={frameRef}
                src={SRC}
                title={`ElecMasterSim ${BUILD} 데모`}
                className="absolute inset-0 w-full h-full"
                allow="fullscreen"
                allowFullScreen
              />
            ) : (
              <>
                <button onClick={() => setStarted(true)}
                  className="bg-amp text-ink font-bold text-[17px] px-6 py-3 rounded hover:brightness-105">
                  시뮬레이터 열기
                </button>
                <span className="text-[13px] text-onwood/80 tabular">약 {BUILD_MB}MB · 누르면 받기 시작합니다</span>
              </>
            )}
          </div>

          {userId && <div className="mt-3 flex flex-wrap items-center gap-3 text-[14px]">
            <button onClick={fullscreen} disabled={!started}
              className="px-3 py-1.5 rounded border border-wood text-ink bg-paper disabled:opacity-40">
              전체 화면
            </button>
            <span className="text-muted">
              {!started ? "열기를 누르면 시작합니다." : loadError ? `열지 못함: ${loadError}` : ready ? "준비됨. 판넬을 한 번 누른 뒤 단축키를 쓸 수 있습니다." : "받는 중…"}
            </span>
          </div>}
        </div>

        {userId && <Feedback userId={userId} started={started} />}

        <section className="mt-10 border-t border-line pt-5 text-[14px] text-muted leading-relaxed">
          <p>공개문제 1~10번을 모두 연습할 수 있고, ⑦ 시운전에서 XG5000 시뮬레이터와 PLC 연결이 됩니다(실물 PLC 에는 연결하지 않습니다). 채점은 PLC 입출력 결선까지 하고, PLC 프로그램의 동작은 채점하지 않습니다.</p>
        </section>
      </div>
    </main>
  )
}

function PcSpec() {
  const cell = "border border-line px-1.5 sm:px-2.5 py-0.5 text-left"
  const short = `${cell} whitespace-nowrap`
  return (
    <table className="mt-3 text-[14px] border-collapse tabular break-keep">
      <thead>
        <tr className="text-muted">
          <th className={`${short} font-bold text-ink`}>PC 사양</th>
          {["Windows", "CPU", "메모리", "그래픽"].map(h => <th key={h} className={`${short} font-semibold`}>{h}</th>)}
        </tr>
      </thead>
      <tbody>
        {PC_SPEC.map(([name, ...rest]) => (
          <tr key={name}>
            <th className={`${short} font-semibold`}>{name}</th>
            {rest.map((v, i) => <td key={v} className={i % 2 ? cell : short}>{v}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Feedback({ userId, started }: { userId: string | null | undefined; started: boolean }) {
  const [text, setText] = useState("")
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle")
  const [msg, setMsg] = useState("")

  const send = async () => {
    if (!text.trim()) return
    setState("sending")
    try {
      const res = await fetch("/api/sim-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          build: BUILD,
          message: text.trim(),
          screen: `${window.innerWidth}x${window.innerHeight}@${window.devicePixelRatio}`,
          started,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok) { setState("done"); setText(""); setMsg("고맙습니다. 의견이 저장됐습니다.") }
      else { setState("error"); setMsg(data.error || "보내지 못했습니다. 잠시 뒤 다시 시도해 주세요.") }
    } catch {
      setState("error"); setMsg("보내지 못했습니다. 잠시 뒤 다시 시도해 주세요.")
    }
  }

  return (
    <section id="feedback" className="mt-8 border border-line bg-paper rounded px-5 py-4">
      <h2 className="text-[18px] font-bold">의견 보내기</h2>
      <p className="mt-1 text-[14px] text-muted">
        막힌 곳·틀린 동작·바랐던 기능을 적어 주세요. 빌드 번호({BUILD})와 화면 크기·브라우저는 같이 저장됩니다.
      </p>
      {userId === undefined ? (
        <p className="mt-3 text-[14px] text-muted">확인 중…</p>
      ) : userId === null ? (
        <p className="mt-3 text-[15px]">
          의견은 로그인한 회원만 보낼 수 있습니다. <Link href="/login" className="text-rust font-semibold underline underline-offset-2">로그인</Link>
          {" "}· <Link href="/signup" className="text-rust underline underline-offset-2">회원가입</Link>
        </p>
      ) : (
        <div className="mt-3">
          <textarea value={text} onChange={e => { setText(e.target.value); if (state !== "sending") setState("idle") }} maxLength={2000} rows={4}
            placeholder="예: ④ 배관에서 새들을 옮기면 관이 따라오지 않습니다."
            className="w-full border border-line rounded px-3 py-2 text-[15px] bg-white focus:border-rust outline-none" />
          <div className="mt-2 flex items-center gap-3">
            <button onClick={send} disabled={state === "sending" || !text.trim()}
              className="bg-wood text-onwood font-semibold px-4 py-2 rounded disabled:opacity-40">
              {state === "sending" ? "보내는 중…" : "보내기"}
            </button>
            <span className="text-[13px] text-muted tabular">{text.length}/2000</span>
            {msg && state !== "idle" && <span className={`text-[14px] ${state === "error" ? "text-red-700" : "text-green-800"}`}>{msg}</span>}
          </div>
        </div>
      )}
    </section>
  )
}
