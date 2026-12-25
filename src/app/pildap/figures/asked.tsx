import { A, Arrester, Axes, BLUE, Box, C, Coil, Diode, Dot, Earth, GREEN, INK, L, LINE, PAPER, RED, Res, Ring, RUST, SOFT, Sub, T, Trafo } from "@/app/components/draw"
import type { Drawn } from "./auto"
import { deltaV, pair, phasors, powerTriangle, pumpBody, residual, sag } from "./calc"
import { batteryRoom, simple, standard, upsLine } from "./equipment"
import { bonding, gpt, spd, Sys, touch, type Kind } from "./ground"
import { insulation, meter1, meter3, pole } from "./rules"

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

/** 접지계통의 모양(그림을 못 보는 사람에게) */
const LOOK: Record<Kind, string> = { "TN-S": "전원의 한 점을 접지했고 N과 PE가 끝까지 두 줄이며 외함은 PE에 이어짐", "TN-C": "전원의 한 점을 접지했고 PEN 한 줄이 끝까지 가며 외함은 PEN에 이어짐", "TN-C-S": "전원의 한 점을 접지했고 PEN 한 줄이 가다가 N과 PE로 갈라짐", TT: "전원의 한 점을 접지했고 외함은 따로 접지함", IT: "전원은 임피던스를 거쳐 접지했고 외함은 따로 접지함" }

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
  /** 이름을 가린 접지계통: "보일이름 모양" 을 차례로(예: ① TN-S) */
  systems: (v) => {
    const it = v.map((s) => s.split(/\s+/) as [string, Kind]), tall = (k: Kind) => (k === "TT" || k === "IT" ? 142 : 122), at = (n: number) => it.slice(0, n).reduce((y, [, k]) => y + tall(k), 4)
    return { h: at(it.length) - 8, alt: it.map(([n, k]) => `${n} ${LOOK[k]}`).join(". "), body: <>{it.map(([name, k], i) => <g key={name}>{i > 0 && <L p={[8, at(i) - 7, 352, at(i) - 7]} c={LINE} w={1.5} />}<Sys y={at(i)} k={k} name={name} /></g>)}</> }
  },
  /** SPD 연결도체 길이: A + B 아래에 적을 글 */
  spd: ([limit]) => ({ h: 226, alt: `전선에서 SPD까지의 연결도체가 A, SPD에서 접지단자까지의 연결도체가 B. A + B는 ${limit}`, body: spd(limit) }),
  /** 접지시스템의 도체 네 가지를 기호로: 기기로 가는 선 | 수도관으로 가는 선 | 땅으로 가는 선 | 기기와 철골 사이의 선 */
  bonding: (q) => ({ h: 268, alt: `접지단자에서 기기로 가는 선 ${q[0]}, 수도관으로 가는 선 ${q[1]}, 땅속 접지극으로 가는 선 ${q[2]}, 기기와 철골을 바로 잇는 선 ${q[3]}`, body: bonding(q) }),
  /** 지락이 난 기기: 전원 | 전원 접지저항 | 외함 접지저항 | 인체저항(비우면 사람 없음) | 전체 전류 | 인체 전류 */
  touch: ([E, R2, R3, R, I, Im]) => ({ h: 244, alt: `전원 ${E}, 전원 접지저항 ${R2}, 외함 접지저항 ${R3}${R ? `, 외함에 닿은 사람의 저항 ${R}` : ""}`, body: touch(E, R2, R3, R, I, Im) }),
  gpt: ([q]) => ({ h: 268, alt: `GPT 3차 오픈델타 양 끝에 CLR과 ${q}이 나란히 이어지고, 선로의 ZCT가 ${q}로 이어진 그림`, body: gpt(q) }),
  simple: () => ({ h: 366, alt: "간이수전설비 결선도: 인입구, ASS, 갈라져서 DS와 피뢰기, PF, MOF와 전력량계, 수전용 변압기, 저압 차단기, 부하 차례", body: simple(true) }),
  /** 특고압 표준 결선도: 이름 | 심벌 */
  standard: ([q]) => ({ h: 414, alt: `특고압 수전설비 표준 결선도: 인입구, DS, 갈라져서 DS와 ${q === "심벌" ? "빈칸 ㉠(LA)" : "피뢰기"}, PF, ${q === "심벌" ? "빈칸 ㉡" : "MOF"}와 전력량계, PT와 전압계 갈래, CB, CT와 OCR·전류계·OCGR, 모선, 변압기 차례`, body: standard(q as "이름") }),
  /** 결선도 심벌 답: 피뢰기와 MOF */
  symbols: () => ({ h: 150, alt: "피뢰기 심벌은 네모 안에 마주 보는 세모 두 개, MOF 심벌은 네모 안에 MOF라고 적은 것", body: <><L p={[180, 10, 180, 140]} c={LINE} w={1.5} /><T x={90} y={24} b c={RED}>㉠ 피뢰기(LA)</T><L p={[90, 38, 90, 52]} /><Arrester x={90} y={52} w={30} h={54} /><Earth x={90} y={106} /><T x={270} y={24} b c={RED}>㉡ MOF</T><L p={[270, 38, 270, 62]} /><Box x={230} y={62} w={80} h={36}><tspan fontWeight={700} fontSize={16}>MOF</tspan></Box><L p={[270, 98, 270, 122]} /></> }),
  /** 배선차단기: 손잡이에 적힌 글 | 몸통에 적힌 글 */
  mccb: ([at, af]) => ({ h: 200, alt: `배선차단기 그림. 손잡이에 ${at}, 몸통에 ${af}라고 적혀 있다`, body: <><rect x={112} y={8} width={136} height={184} rx={4} fill="#EFE6D6" stroke={INK} strokeWidth={2.5} />{[24, 152].map((y) => [134, 194].map((x) => <g key={`${x}${y}`}><rect x={x} y={y - 8} width={32} height={40} rx={3} fill={PAPER} stroke={INK} strokeWidth={2} /><circle cx={x + 16} cy={y + 12} r={11} fill="#C9BBA6" stroke={INK} strokeWidth={1.8} /><L p={[x + 9, y + 5, x + 23, y + 19]} /><L p={[x + 23, y + 5, x + 9, y + 19]} /></g>))}
    <L p={[112, 62, 248, 62]} c={SOFT} w={1.5} /><L p={[112, 138, 248, 138]} c={SOFT} w={1.5} /><rect x={126} y={70} width={52} height={60} rx={4} fill={PAPER} stroke={INK} strokeWidth={2} /><rect x={130} y={74} width={44} height={16} rx={2} fill={INK} /><T x={152} y={114} b s={16}>{at}</T><T x={214} y={114} b s={16}>{af}</T></> }),
  /** UPS 구성도에서 이름을 가림: 축전지 | DC 필터 | 인버터 */
  ups: (q) => ({ h: 206, alt: `교류 입력, 컨버터, ${q[1]}(코일과 콘덴서), ${q[2]}, 교류 출력 차례이고, 컨버터 뒤에 ${q[0]}가 달린 UPS 구성도`, body: upsLine(q) }),
  /** 축전지실: 개폐기 번호 | 과전류보호장치 번호 | 환기장치 번호 */
  battery: (n) => ({ h: 196, alt: "축전지실: 폭발성 가스를 내보내는 환기장치, 비접지측 도체의 개폐기와 과전류보호장치", body: batteryRoom(n) }),
  /** 라인 인터랙티브 UPS */
  interactive: () => ({ h: 236, alt: "교류가 전압 조정을 거쳐 부하로 가고, 그 선에 양방향 인버터와 축전지가 달린 UPS. 평소에는 정류해 충전하고 정전 때는 인버터로 동작한다", body: <><T x={22} y={36} s={13}>교류</T><L p={[8, 54, 282, 54]} w={2.5} /><Box x={62} y={34} w={96} h={40} f="#FBE3CC">전압 조정</Box><A p={[256, 54, 282, 54]} w={2.5} /><Box x={282} y={34} w={64} h={40} f="#D5E3EE">부하</Box><T x={110} y={94} s={13} c={SOFT}>오프라인에 없는 기능</T>
    <Dot x={218} y={54} /><L p={[218, 54, 218, 118]} w={2.5} /><Box x={158} y={118} w={120} h={36} f="#FBF1E6">인버터(IGBT)</Box><L p={[218, 154, 218, 190]} w={2.5} /><rect x={188} y={190} width={60} height={34} rx={3} fill="#EFE3CD" stroke={INK} strokeWidth={2} /><T x={218} y={212} b s={13}>축전지</T><A p={[206, 62, 206, 112]} c={BLUE} w={2.5} /><A p={[230, 112, 230, 62]} c={RED} w={2.5} /><T x={148} y={176} a="end" s={13} b c={BLUE}>평소: 정류해서 충전</T><T x={262} y={176} a="start" s={13} b c={RED}>정전:</T><T x={262} y={194} a="start" s={13} b c={RED}>인버터로 공급</T></> }),
  /** 고조파가 섞여 일그러진 파형 */
  harmonic: () => ({ h: 186, alt: "매끈한 기본파에 제5고조파가 섞이면 울퉁불퉁하게 일그러진 파형이 된다", body: <><L p={[16, 88, 344, 88]} c={LINE} w={1.5} /><C a={0} b={4 * Math.PI} n={160} at={(t) => [16 + t * 26, 88 - 52 * Math.sin(t)]} c={SOFT} w={1.8} d /><C a={0} b={4 * Math.PI} n={240} at={(t) => [16 + t * 26, 88 - 15 * Math.sin(5 * t)]} c={BLUE} w={1.8} /><C a={0} b={4 * Math.PI} n={240} at={(t) => [16 + t * 26, 88 - 52 * Math.sin(t) - 15 * Math.sin(5 * t)]} c={RED} w={3} /><T x={16} y={178} a="start" s={13} b c={SOFT}>점선: 기본파</T><T x={118} y={178} a="start" s={13} b c={BLUE}>제5고조파</T><T x={344} y={178} a="end" s={13} b c={RED}>합치면 일그러짐</T></> }),
  /** 태양전지의 출력과 최대출력점 */
  mppt: () => ({ h: 186, alt: "가로는 전압, 세로는 출력. 출력이 가장 큰 한 점을 인버터가 따라간다", body: <><Axes x={44} y={150} w={290} h={138} xl="전압" yl="출력" /><C a={0} b={1} at={(t) => [44 + t * 250, 150 - 104 * 1.334 * t * (1 - Math.pow(t, 9))]} c={RUST} w={3} /><Dot x={239} y={51} c={RED} r={7} /><T x={228} y={40} a="end" b c={RED}>최대출력점</T><L p={[239, 58, 239, 150]} d w={1.2} c={RED} /><T x={239} y={170} s={13} c={RED} b>이 전압으로 맞춤</T></> }),
  /** 절연내력 시험: 시험전압 */
  insulation: ([v]) => ({ h: 160, alt: `전동기의 권선과 대지 사이에 시험전압 ${v}를 10분 동안 가하는 그림`, body: insulation(v) }),
  /** 전주와 지선: 길이 | 전주 블록 | 그 깊이 | 애자 | 거리 | 지선 근가 깊이 | 전주 깊이 */
  pole: (t) => ({ h: 276, alt: `길이 ${t[0]}인 전주와 지선. 전주에 붙인 블록 ${t[1]}(${t[2]}), 지선 중간의 애자 ${t[3]}(지표 위 2.5[m] 이상), 전주에서 지선 근가까지 ${t[4]}, 지선 근가 ${t[5]}, 전주를 묻는 깊이 ${t[6]}`, body: pole(t) }),
  /** 전력량계를 잇기 전: 단상 | 3상 */
  meter: ([k]) => (k === "단상" ? { h: 224, alt: "단상 2선식 전력량계의 단자 1S, P1, P2, 1L과 선로의 PT(P1, P2), CT(1S, 1L)를 아직 잇지 않은 그림", body: meter1(true) } : { h: 340, alt: "3상 4선식 전력량계의 단자 1S P1 2S P2 3S P3 P0 3L 2L 1L과 선로의 PT 세 대, CT 세 대를 아직 잇지 않은 그림", body: meter3(true) }),
}
