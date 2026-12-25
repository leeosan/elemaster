import { A, BLUE, Box, Coil, Diode, Dot, Earth, GREEN, INK, L, PAPER, RED, Res, Ring, RUST, SOFT, Sub, T, Trafo } from "@/app/components/draw"
import type { Drawn } from "./auto"
import { deltaV, pair, phasors, powerTriangle, pumpBody, residual, sag } from "./calc"

// 필답 문제 글(DB pildap_questions)의 "@이름 | 값 | 값" 이 부르는 그림. 그림 속 값은 글에서 받는다(문제 내용은 저장소에 두지 않는다).
// 값 안의 // = 줄 바꿈, I_n = 아래 첨자, 빈 값 = 그 부분을 그리지 않음.
type TextP = { x: number; y: number; c?: string; a?: "start" | "middle" | "end"; s?: number; b?: boolean }
/** 값 글: 여러 줄, 아래 첨자 */
const V = ({ t = "", y, ...p }: TextP & { t?: string }) => <>{t.split("//").map((s, i) => <T key={i} {...p} y={y + i * 18}>{s.trim().split(/_(.)/u).map((q, j) => (j % 2 ? <Sub key={j}>{q}</Sub> : q))}</T>)}</>
const Bolt = ({ x, y }: { x: number; y: number }) => <polygon points={[[5, -16], [-7, 3], [-1, 3], [-5, 16], [8, -4], [2, -4]].map(([a, b]) => `${x + a},${y + b}`).join(" ")} fill={RED} />
const Dash = ({ x, y, w, h, t }: { x: number; y: number; w: number; h: number; t?: string }) => <g><rect x={x} y={y} width={w} height={h} fill={PAPER} stroke={SOFT} strokeWidth={1.5} strokeDasharray="5 4" />{t && <T x={x + w / 2} y={y + h / 2 + 5} c={SOFT} b>{t}</T>}</g>
const Term = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r={3.5} fill={PAPER} stroke={INK} strokeWidth={2} />
/** SCR: 다이오드에 게이트 */
const Scr = ({ x, y, deg }: { x: number; y: number; deg: number }) => <g><Diode x={x} y={y} deg={deg} /><g transform={`translate(${x} ${y}) rotate(${deg})`}><polyline points="6,3 13,12 20,12" fill="none" stroke={RUST} strokeWidth={2} /></g></g>

export const ASKED: Record<string, (v: string[]) => Drawn> = {
  /** 단선도: 1차 모선 | 주차단기(비우면 없음) | 변압기 | 2차 모선 | 2차 차단기("×"로 시작하면 단락) */
  feed: ([src, cb1, tr, bus, cb2 = ""]) => {
    const X = 76, a = cb1 ? 82 : 34, b = a + 60, short = cb2.startsWith("×")
    return {
      h: b + 82, alt: `단선도: ${[src, cb1, tr, bus, cb2].filter(Boolean).join(", ")}`,
      body: <><L p={[34, 20, 118, 20]} w={4} /><V x={130} y={25} a="start" t={src} />
        <L p={[X, 20, X, a]} />{cb1 && <><Box x={X - 19} y={38} w={38} h={26}>CB</Box><V x={130} y={56} a="start" t={cb1} /></>}
        <Trafo x={X} y={a + 13} r={13} /><V x={130} y={a + 27 - (tr.includes("//") ? 9 : 0)} a="start" t={tr} /><L p={[X, a + 43, X, b]} />
        <L p={[34, b, 118, b]} w={4} /><V x={130} y={b + 5} a="start" t={bus} />
        {short ? <><L p={[X, b, X, b + 32]} /><Bolt x={X} y={b + 48} /><V x={130} y={b + 52} a="start" c={RED} b t={cb2.slice(1)} /></> : <><L p={[X, b, X, b + 20]} /><Box x={X - 19} y={b + 20} w={38} h={26} c={RUST}>CB</Box><A p={[X, b + 46, X, b + 74]} /><V x={130} y={b + 38} a="start" c={RUST} b t={cb2} /></>}</>,
    }
  },
  /** 변압기 두 대가 나란한 단선도: 선로 | 왼쪽 변압기 | 오른쪽 변압기 | 차단기 */
  twin: ([line, t1, t2, cb]) => ({
    h: 226, alt: `단선도: 선로 ${line}, 나란한 변압기 ${t1}, ${t2}, 그 아래 ${cb}`,
    body: <><L p={[130, 16, 230, 16]} w={4} /><L p={[180, 16, 180, 26]} /><Res x={180} y={26} w={34} v /><L p={[180, 60, 180, 72]} /><V x={196} y={40} a="start" t={line} /><Dot x={180} y={72} /><L p={[124, 94, 124, 72, 236, 72, 236, 94]} /><Trafo x={124} y={106} r={12} /><Trafo x={236} y={106} r={12} /><V x={102} y={108} a="end" t={t1} /><V x={258} y={108} a="start" t={t2} />
      <L p={[124, 134, 124, 154, 236, 154, 236, 134]} /><Dot x={180} y={154} /><L p={[180, 154, 180, 166]} /><Box x={161} y={166} w={38} h={26} c={RUST}>CB</Box><A p={[180, 192, 180, 220]} /><V x={210} y={184} a="start" c={RUST} b t={cb} /></>,
  }),
  /** 3상 전파 정류회로: "빈칸" 이면 네모만, 아니면 다이오드 여섯 개 */
  rect3: ([mode]) => ({
    h: 186, alt: mode === "빈칸" ? "Y로 이은 3상 전원 v_an, v_bn, v_cn과 직류 출력 V_DC 사이가 비어 있는 그림" : "3상 전파 정류회로: 줄마다 다이오드 두 개가 위를 향하고, 각 상이 두 다이오드 사이로 들어간다",
    body: <><Earth x={18} y={95} /><L p={[18, 95, 34, 95]} /><L p={[34, 46, 34, 144]} /><Dot x={34} y={95} /><Dash x={104} y={18} w={186} h={154} t={mode === "빈칸" ? "여기를 완성" : undefined} />
      {[46, 95, 144].map((y, i) => <g key={y}><L p={[34, y, 104, y]} /><Ring x={62} y={y} r={12} s={18}>~</Ring><V x={52} y={y - 19} s={13} t="v" /><T x={56} y={y - 16} s={13} a="start">{["an", "bn", "cn"][i]}</T></g>)}
      <L p={[290, 70, 316, 70]} /><L p={[290, 120, 316, 120]} /><Term x={318} y={70} /><Term x={318} y={120} /><T x={318} y={60} b>+</T><T x={318} y={142} b>−</T><V x={322} y={100} a="start" t="V" /><T x={332} y={104} s={13} a="start">DC</T>
      {mode !== "빈칸" && <><L p={[156, 32, 274, 32, 274, 70, 290, 70]} /><L p={[156, 158, 274, 158, 274, 120, 290, 120]} />{[156, 204, 252].map((x, i) => <g key={x}><L p={[x, 32, x, 158]} /><Diode x={x} y={52} deg={-90} /><Diode x={x} y={138} deg={-90} />{i > 0 && <><Dot x={x} y={32} /><Dot x={x} y={158} /></>}</g>)}
        <L p={[104, 46, 118, 46, 118, 78, 156, 78]} c={RUST} /><L p={[104, 95, 204, 95]} c={BLUE} /><L p={[104, 144, 118, 144, 118, 112, 252, 112]} c={GREEN} /><Dot x={156} y={78} c={RUST} /><Dot x={204} y={95} c={BLUE} /><Dot x={252} y={112} c={GREEN} /></>}</>,
  }),
  /** 단상 전파 정류회로: 권수비 | 빈칸·다이오드·SCR */
  rect1: ([ratio, mode]) => {
    const El = mode === "SCR" ? Scr : Diode
    return {
      h: 190, alt: mode === "빈칸" ? `권수비 ${ratio} 변압기와 저항 R 사이의 정류회로 자리가 비어 있는 그림` : `권수비 ${ratio} 변압기 2차에 ${mode} 네 개를 마름모로 이은 단상 전파 정류회로`,
      body: <><Term x={16} y={40} /><Term x={16} y={150} /><L p={[20, 40, 54, 40, 54, 65]} /><L p={[20, 150, 54, 150, 54, 125]} /><Coil x={54} y={65} n={5} v /><Coil x={78} y={65} n={5} v flip /><L p={[78, 65, 78, 40, 112, 40]} /><L p={[78, 125, 78, 150, 112, 150]} /><A p={[16, 52, 16, 138]} both w={1.5} c={SOFT} /><V x={24} y={100} a="start" t="v₁" /><T x={66} y={28} b>{ratio}</T><T x={66} y={176} s={13} c={SOFT}>변압기</T>
        <Dash x={112} y={20} w={178} h={150} t={mode === "빈칸" ? "여기를 완성" : undefined} /><L p={[290, 60, 326, 60, 326, 72]} /><Res x={326} y={72} w={46} v /><L p={[326, 118, 326, 130, 290, 130]} /><T x={341} y={101} a="start" b>R</T><T x={341} y={66} b>+</T><T x={341} y={134} b>−</T>
        {mode !== "빈칸" && <><L p={[112, 40, 204, 40]} /><L p={[112, 150, 204, 150]} /><L p={[149, 95, 204, 40, 259, 95, 204, 150, 149, 95]} /><El x={176.5} y={67.5} deg={-45} /><El x={231.5} y={67.5} deg={45} /><El x={176.5} y={122.5} deg={45} /><El x={231.5} y={122.5} deg={-45} />{[[204, 40], [204, 150], [259, 95], [149, 95]].map(([x, y]) => <Dot key={`${x}${y}`} x={x} y={y} />)}<L p={[259, 95, 274, 95, 274, 60, 290, 60]} c={RED} /><L p={[149, 95, 149, 162, 282, 162, 282, 130, 290, 130]} c={BLUE} /></>}</>,
    }
  },
  pump: ([H, Q]) => ({ h: 222, alt: `아래 수조의 물을 펌프로 높이 ${H}, 분당 ${Q} 퍼 올리는 그림`, body: pumpBody(H, Q) }),
  /** 전력 삼각형: 유효전력 | 처음 무효전력 | 개선 뒤 무효전력 | 개선 뒤 역률 */
  triangle: ([P, Q, Q2, pf]) => ({ h: 268, alt: `유효전력 ${P}[kW]는 그대로이고 무효전력을 ${Q}에서 ${Q2}[kvar]로 줄인다`, body: powerTriangle(+P, +Q, +Q2, pf) }),
  /** 세 상 전류의 벡터: a | b | c */
  phasors: ([a, b, c]) => ({ h: 172, alt: `a상 ${a}, b상 ${b}, c상 ${c}암페어 벡터를 이어 그린 그림. 처음 자리로 돌아오지 못하고 남은 만큼이 중성선 전류`, body: <g transform="translate(50 -58)">{phasors(+a, +b, +c)}</g> }),
  /** 변압기 하나에 부하 여럿: 변압기 | 부하… */
  split: ([tr, ...loads]) => {
    const xs = loads.map((_, i) => 180 + (i - (loads.length - 1) / 2) * 84)
    return { h: 152, alt: `${tr}이 ${loads.join(", ")}에 전력을 공급하는 그림`, body: <><L p={[180, 6, 180, 20]} /><Trafo x={180} y={33} r={13} /><V x={204} y={46} a="start" b t={tr} /><L p={[180, 63, 180, 80]} /><Dot x={180} y={80} /><L p={[xs[0], 80, xs[xs.length - 1], 80]} />{xs.map((x, i) => <g key={x}><A p={[x, 80, x, 118]} /><V x={x} y={138} b t={loads[i]} /></g>)}</> }
  },
  /** 간선 하나에 변압기 둘: 간선 | 변압기 | 변압기 | 수용가 | 수용가 */
  two: ([line, t1, t2, a, b]) => ({ h: 176, alt: `${line}에서 ${t1}, ${t2}로 갈라져 ${a}, ${b}에 공급하는 그림`, body: <><L p={[180, 6, 180, 34]} /><Dot x={180} y={34} /><L p={[104, 34, 256, 34]} /><V x={180} y={54} t={line} />{[[104, t1, a, 78, "end"], [256, t2, b, 282, "start"]].map(([x, t, w, tx, an]) => <g key={String(x)}><L p={[+x, 34, +x, 70]} /><Trafo x={+x} y={82} r={12} /><V x={+tx} y={95} a={an as "end"} b t={String(t)} /><A p={[+x, 110, +x, 144]} /><V x={+x} y={164} t={String(w)} /></g>)}</> }),
  /** 하루 부하: "시간 전력" 을 차례로. 마지막 값은 "평균 숫자" 로 적으면 평균선 */
  day: (v) => {
    const avg = v.find((s) => s.startsWith("평균")), S = v.filter((s) => s !== avg).map((s) => s.split(/\s+/).map(Number)), max = Math.max(...S.map(([, k]) => k)), all = S.reduce((n, [h]) => n + h, 0)
    const X = (h: number) => 40 + (h / all) * 290, Y = (k: number) => 160 - (k / max) * 120, mean = avg && +avg.slice(2)
    return { h: 196, alt: `하루 부하: ${S.map(([h, k]) => `${h}시간 ${k}[kW]`).join(", ")}`, body: <><L p={[40, 20, 40, 160, 340, 160]} c={SOFT} w={1.5} /><T x={8} y={30} a="start" s={13} c={SOFT}>[kW]</T>{S.map(([h, k], i) => { const from = S.slice(0, i).reduce((n, [q]) => n + q, 0); return <g key={i}><rect x={X(from)} y={Y(k)} width={X(from + h) - X(from) - 2} height={160 - Y(k)} fill={k === max ? "#F3B98A" : "#FBE3CC"} /><T x={X(from + h / 2)} y={Y(k) - 6} b s={13}>{k}</T><T x={X(from + h / 2)} y={180} s={13} c={SOFT}>{h}시간</T></g> })}{mean && <><L p={[40, Y(mean), 332, Y(mean)]} c={BLUE} d /><T x={336} y={Y(mean) - 6} a="end" c={BLUE} b s={13}>평균 {mean}</T></>}</> }
  },
  /** 송전단과 수전단: 보내는 전압 | 선로 | 받는 전압 | 부하 */
  send: ([vs, line, vr, load]) => ({ h: 118, alt: `송전단 ${vs}, 선로 ${line}, 수전단 ${vr}, 부하 ${load}`, body: <><L p={[52, 20, 52, 84]} w={4} /><L p={[238, 20, 238, 84]} w={4} /><L p={[52, 52, 106, 52]} /><Res x={106} y={52} w={34} /><L p={[140, 52, 154, 52]} /><Coil x={154} y={52} n={3} r={5} /><L p={[184, 52, 238, 52]} /><A p={[238, 52, 276, 52]} /><T x={52} y={14} s={13} c={SOFT}>송전단</T><T x={238} y={14} s={13} c={SOFT}>수전단</T><V x={52} y={104} b t={vs} /><V x={238} y={104} b t={vr} /><V x={145} y={80} t={line} /><V x={284} y={48 - (load.split("//").length - 1) * 9 + 9} a="start" s={13} t={load} /></> }),
  /** 선 셋 사이의 부하: "AB M 2.5 0.8" 처럼 [어디 사이, M·H, 전력, 역률] 을 차례로, "ABC" 는 3상 부하 */
  loads: (v) => {
    const it = v.map((s) => s.split(/\s+/)), one = it.filter(([w]) => w.length === 2), tri = it.find(([w]) => w.length === 3), Y: Record<string, number> = { A: 24, B: 104, C: 184 }
    return {
      h: 208, alt: `A, B, C 세 선 사이의 부하: ${it.map(([w, k, p, c]) => `${w.split("").join("-")} ${k} ${p}[kW] 역률 ${c}`).join(", ")}`,
      body: <>{Object.entries(Y).map(([k, y]) => <g key={k}><L p={[22, y, 288, y]} w={2.5} /><T x={11} y={y + 5} b>{k}</T></g>)}
        {one.map(([w, k, p, c], i) => { const x = 40 + i * 45, a = Y[w[0]], b = Y[w[1]], m = w === "AC" ? 144 : (a + b) / 2; return <g key={i}><L p={[x, a, x, b]} /><Dot x={x} y={a} /><Dot x={x} y={b} /><Ring x={x} y={m - 8} r={13}>{k}</Ring><rect x={x - 19} y={m + 7} width={38} height={29} fill={PAPER} /><T x={x} y={m + 19} s={13} b>{p}</T><T x={x} y={m + 33} s={13} c={SOFT}>{c}</T></g> })}
        {tri && <><L p={[288, 24, 324, 86]} /><L p={[288, 184, 324, 122]} /><Ring x={324} y={104} r={20} s={15}>{tri[1]}</Ring><T x={330} y={146} s={13} b>{tri[2]}</T><T x={330} y={162} s={13} c={SOFT}>{tri[3]}</T></>}</>,
      note: "동그라미 아래 위쪽 숫자가 전력[kW], 아래쪽 숫자가 역률입니다. M은 전동기, H는 전열기입니다.",
    }
  },
  residual: () => ({ h: 246, alt: "세 상의 변류기 2차가 각각 계전기 A₁, A₂, A₃를 지나 하나로 모이고, 모인 선에 계전기 A가 달린 회로", body: residual(true) }),
  /** 처진 전선: 경간 | 이도 | 아래 글 */
  sag: ([S, D, t]) => ({ h: 190, alt: `경간 ${S}, 이도 ${D}인 가공전선. ${t}`, body: sag(S, D, t) }),
  /** 나란한 변압기: 용량 | %Z | 용량 | %Z | 부하 | 분담 | 분담(문제에서는 비움) */
  pair: ([a, az, b, bz, load, x = "", y = ""]) => ({ h: 232, alt: `나란한 변압기 ${a} ${az}, ${b} ${bz}가 ${load}에 공급하는 그림`, body: pair([a, az, +x || 0], [b, bz, +y || 0], load) }),
  deltaV: ([a1, a2, b1, b2]) => ({ h: 168, alt: `Δ결선은 ${a1}, V결선은 ${b1}로 같은 부하에 공급`, body: deltaV(a1, a2, b1, b2) }),
  /** 부하중심: "거리 전류" 를 차례로, "중심 40.31" 은 답에서만 */
  center: (v) => {
    const mid = v.find((s) => s.startsWith("중심")), Q = v.filter((s) => s !== mid).map((s) => s.split(/\s+/).map(Number)), end = Math.max(...Q.map(([m]) => m)), x = (m: number) => 40 + (m / end) * 276, c = mid && +mid.slice(2)
    return { h: c ? 172 : 150, alt: `공급점에서 ${Q.map(([m, i]) => `${m}[m]에 ${i}[A]`).join(", ")}인 부하${c ? `, 부하중심은 ${c}[m]` : ""}`, body: <><Box x={16} y={36} w={24} h={28} f="#F0A04B" /><T x={12} y={26} a="start" s={13}>공급점</T><L p={[40, 50, x(end), 50]} w={4} />{Q.map(([m, i]) => <g key={m}><Dot x={x(m)} y={50} r={5} /><A p={[x(m), 50, x(m), 112]} c={RUST} w={2.5} /><T x={x(m)} y={134} c={RUST} b>{i}[A]</T><T x={x(m)} y={36} s={13}>{m}[m]</T></g>)}{c && <><polygon points={`${x(c)},56 ${x(c) - 11},76 ${x(c) + 11},76`} fill={BLUE} /><L p={[x(c), 76, x(c), 146]} c={BLUE} d w={1.5} /><T x={x(c)} y={164} c={BLUE} b>중심 {c}[m]</T></>}</> }
  },
}
