import type { ReactNode } from "react"

// 필수개념 그림 (2026-12-25 사용자: "그림이 있으면 이해하기 쉽지 않을까"). 열쇠 = src/lib/concepts.ts 의 주제 이름.
//  - 곡선은 공식으로 계산해 그린다(최댓값·교점이 본문과 맞게). 화면에 바로 들어가는 SVG 라 그림 파일이 없다.
//  - 폭은 모두 360. 휴대폰에서 읽히게 글자는 13 이상으로 둔다. alt = 화면을 읽어 주는 도구용 설명.
const INK = "#2B1D10", RUST = "#9A4A0C", BLUE = "#1F5C8B", SOFT = "#6B5843", LINE = "#CFBFA3", AMP = "#F0A04B"
export type Figure = { h: number; alt: string; caption: string; body: ReactNode }
type P = { x: number; y: number }

const T = ({ x, y, c = INK, a = "middle", s = 14, b, children }: P & { c?: string; a?: "start" | "middle" | "end"; s?: number; b?: boolean; children: ReactNode }) =>
  <text x={x} y={y} fill={c} textAnchor={a} fontSize={s} fontWeight={b ? 700 : 500}>{children}</text>
const L = ({ p, c = INK, w = 2, d }: { p: number[]; c?: string; w?: number; d?: boolean }) => {
  const pts: string[] = []
  for (let i = 0; i < p.length; i += 2) pts.push(`${p[i]},${p[i + 1]}`)
  return <polyline points={pts.join(" ")} fill="none" stroke={c} strokeWidth={w} strokeDasharray={d ? "5 4" : undefined} strokeLinejoin="round" strokeLinecap="round" />
}
/** 화살표: (x1,y1) → (x2,y2). both = 양쪽 */
const A = ({ p: [x1, y1, x2, y2], c = INK, w = 2, both }: { p: [number, number, number, number]; c?: string; w?: number; both?: boolean }) => {
  const g = Math.atan2(y2 - y1, x2 - x1), k = 6 + w * 1.5
  const head = (x: number, y: number, t: number) => <polygon fill={c} points={[[x, y], [x - k * Math.cos(t - 0.42), y - k * Math.sin(t - 0.42)], [x - k * Math.cos(t + 0.42), y - k * Math.sin(t + 0.42)]].map((q) => q.map((n) => n.toFixed(1)).join(",")).join(" ")} />
  const cut = k * 0.8, ex = x2 - cut * Math.cos(g), ey = y2 - cut * Math.sin(g), sx = both ? x1 + cut * Math.cos(g) : x1, sy = both ? y1 + cut * Math.sin(g) : y1
  return <g><line x1={sx.toFixed(1)} y1={sy.toFixed(1)} x2={ex.toFixed(1)} y2={ey.toFixed(1)} stroke={c} strokeWidth={w} />{head(x2, y2, g)}{both && head(x1, y1, g + Math.PI)}</g>
}
/** 곡선: t 를 a~b 로 바꾸며 at(t) 를 잇는다 */
const path = (at: (t: number) => [number, number], a: number, b: number, n = 80) =>
  Array.from({ length: n + 1 }, (_, i) => at(a + ((b - a) * i) / n)).map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("")
const C = ({ at, a, b, n, c = RUST, w = 2.5, d }: { at: (t: number) => [number, number]; a: number; b: number; n?: number; c?: string; w?: number; d?: boolean }) =>
  <path d={path(at, a, b, n)} fill="none" stroke={c} strokeWidth={w} strokeDasharray={d ? "5 4" : undefined} strokeLinejoin="round" />
const Dot = ({ x, y, c = INK, r = 4 }: P & { c?: string; r?: number }) => <circle cx={x} cy={y} r={r} fill={c} />
/** 저항 네모·콘덴서·접지 */
const Box = ({ x, y, w, h, c = INK, f = "#FBF7EF", children }: P & { w: number; h: number; c?: string; f?: string; children?: ReactNode }) =>
  <g><rect x={x} y={y} width={w} height={h} rx={3} fill={f} stroke={c} strokeWidth={2} />{children && <T x={x + w / 2} y={y + h / 2 + 5} c={c}>{children}</T>}</g>
const Cap = ({ x, y }: P) => <g><rect x={x - 4} y={y - 14} width={8} height={28} fill="#FBF7EF" /><L p={[x - 4, y - 14, x - 4, y + 14]} w={3} /><L p={[x + 4, y - 14, x + 4, y + 14]} w={3} /></g>
const Earth = ({ x, y, c = INK }: P & { c?: string }) => <g><L p={[x, y, x, y + 10]} c={c} /><L p={[x - 11, y + 10, x + 11, y + 10]} c={c} /><L p={[x - 7, y + 15, x + 7, y + 15]} c={c} /><L p={[x - 3, y + 20, x + 3, y + 20]} c={c} /></g>
const Axes = ({ x, y, w, h, xl, yl }: P & { w: number; h: number; xl?: string; yl?: string }) =>
  <g><A p={[x, y, x, y - h]} c={SOFT} w={1.5} /><A p={[x, y, x + w, y]} c={SOFT} w={1.5} />{yl && <T x={x + 8} y={y - h + 8} a="start" c={SOFT} s={13}>{yl}</T>}{xl && <T x={x + w} y={y + 18} a="end" c={SOFT} s={13}>{xl}</T>}</g>

const PI = Math.PI
/** 유도전동기 토크(최대 1): 최대토크 슬립 m */
const torque = (s: number, m: number) => (s <= 0 ? 0 : 2 / (s / m + m / s))
/** OC곡선: 시료 50개, 합격판정개수 2 일 때 합격 확률 */
const accept = (p: number) => { const q = 1 - p; return q ** 50 + 50 * p * q ** 49 + 1225 * p * p * q ** 48 }

export const FIGURES: Record<string, Figure> = {
  "RLC 회로와 임피던스": {
    h: 180, alt: "밑변 R 6옴, 높이 XL 빼기 XC 8옴, 빗변 Z 10옴인 직각삼각형",
    caption: "R과 리액턴스는 방향이 90° 다릅니다. 그래서 더하지 않고 빗변을 구합니다.",
    body: <><polygon points="105,150 210,150 210,20" fill="#FBF1E6" /><A p={[105, 150, 210, 150]} w={3} /><A p={[210, 150, 210, 20]} c={BLUE} w={3} /><A p={[105, 150, 210, 20]} c={RUST} w={3} />
      <L p={[200, 150, 200, 140, 210, 140]} w={1.5} /><T x={157} y={170}>R = 6[Ω]</T><T x={220} y={82} a="start" c={BLUE}>XL − XC</T><T x={220} y={100} a="start" c={BLUE}>= 8[Ω]</T><T x={146} y={74} a="end" c={RUST} b>Z = 10[Ω]</T><T x={134} y={143} s={13}>θ</T></>,
  },
  "교류전력과 역률": {
    h: 170, alt: "밑변 유효전력 24킬로와트, 높이 무효전력 18킬로바, 빗변 피상전력 30킬로볼트암페어인 직각삼각형",
    caption: "역률 cosθ는 밑변 ÷ 빗변입니다. 24 ÷ 30 = 0.8, sinθ는 18 ÷ 30 = 0.6.",
    body: <><polygon points="70,135 222,135 222,21" fill="#FBF1E6" /><A p={[70, 135, 222, 135]} w={3} /><A p={[222, 135, 222, 21]} c={BLUE} w={3} /><A p={[70, 135, 222, 21]} c={RUST} w={3} />
      <L p={[212, 135, 212, 125, 222, 125]} w={1.5} /><T x={146} y={156}>유효전력 P = 24[kW]</T><T x={232} y={74} a="start" c={BLUE}>무효전력 Q</T><T x={232} y={92} a="start" c={BLUE}>= 18[kvar]</T><T x={134} y={58} a="end" c={RUST} b>피상전력 S</T><T x={118} y={76} a="end" c={RUST} b>= 30[kVA]</T><T x={106} y={128} s={13}>θ</T></>,
  },
  "Y결선과 Δ결선": {
    h: 205, alt: "Y결선은 두 상전압이 이어져 선간전압이 되고, 델타결선은 선전류가 두 상으로 갈라진다",
    caption: "Y는 선 사이에 상이 두 개 놓여 전압이 √3배, Δ는 선 하나가 상 두 개로 갈라져 전류가 √3배입니다.",
    body: <><T x={88} y={18} b>Y결선</T><L p={[88, 115, 88, 45]} w={5} c={RUST} /><L p={[88, 115, 28, 150]} w={5} /><L p={[88, 115, 148, 150]} w={5} c={RUST} /><Dot x={88} y={115} /><Dot x={88} y={45} /><Dot x={28} y={150} /><Dot x={148} y={150} />
      <T x={80} y={86} a="end" c={RUST}>Vp</T><A p={[104, 42, 160, 138]} c={BLUE} both /><T x={140} y={84} a="start" c={BLUE} b>VL</T><T x={88} y={180}>VL = √3·Vp</T><T x={88} y={199}>IL = Ip</T>
      <L p={[185, 25, 185, 195]} c={LINE} w={1} /><T x={275} y={18} b>Δ결선</T><L p={[275, 70, 225, 150]} w={5} c={RUST} /><L p={[275, 70, 325, 150]} w={5} c={RUST} /><L p={[225, 150, 325, 150]} w={5} /><Dot x={275} y={70} /><Dot x={225} y={150} /><Dot x={325} y={150} />
      <A p={[275, 30, 275, 64]} c={BLUE} w={2.5} /><T x={283} y={48} a="start" c={BLUE} b>IL</T><A p={[258, 80, 234, 118]} c={RUST} /><T x={236} y={96} a="end" c={RUST}>Ip</T><A p={[292, 80, 316, 118]} c={RUST} /><T x={316} y={96} a="start" c={RUST}>Ip</T><T x={275} y={180}>VL = Vp</T><T x={275} y={199}>IL = √3·Ip</T></>,
  },
  "정현파의 최댓값·실효값·평균값": {
    h: 200, alt: "정현파 위에 최댓값, 0.707배인 실효값, 0.637배인 평균값을 가로선으로 표시한 그림",
    caption: "높은 차례는 늘 최댓값 > 실효값 > 평균값입니다.",
    body: <><A p={[20, 110, 345, 110]} c={SOFT} w={1.5} /><A p={[20, 190, 20, 10]} c={SOFT} w={1.5} /><C a={0} b={2 * PI} at={(t) => [20 + t * 34, 110 - 80 * Math.sin(t)]} />
      <L p={[20, 30, 240, 30]} d w={1.5} /><L p={[20, 53.4, 240, 53.4]} d w={1.5} c={BLUE} /><L p={[20, 59.1, 240, 59.1]} d w={1.5} c={SOFT} />
      <T x={245} y={30} a="start" s={13}>최댓값 Vm</T><T x={245} y={51} a="start" c={BLUE} s={13} b>실효값 0.707Vm</T><T x={245} y={70} a="start" c={SOFT} s={13}>평균값 0.637Vm</T><T x={342} y={128} a="end" c={SOFT} s={13}>시간</T></>,
  },
  "콘덴서와 정전계": {
    h: 185, alt: "직렬 콘덴서는 전하가 같아 작은 용량에 큰 전압이 걸리고, 병렬 콘덴서는 전압이 같다",
    caption: "2[µF]와 3[µF]를 직렬로 하여 100[V]를 걸면 작은 2[µF]에 60[V]가 걸립니다.",
    body: <><T x={90} y={18} b>직렬: 전하 Q가 같다</T><L p={[15, 75, 165, 75]} /><Cap x={60} y={75} /><Cap x={120} y={75} /><T x={60} y={52}>2[µF]</T><T x={120} y={52}>3[µF]</T><A p={[25, 108, 88, 108]} both c={RUST} /><A p={[92, 108, 155, 108]} both c={BLUE} /><T x={57} y={128} c={RUST} b>60[V]</T><T x={123} y={128} c={BLUE}>40[V]</T><T x={90} y={160}>C = 1.2[µF]</T>
      <L p={[185, 25, 185, 175]} c={LINE} w={1} /><T x={272} y={18} b>병렬: 전압 V가 같다</T><L p={[200, 80, 225, 80, 225, 52, 320, 52, 320, 80, 345, 80]} /><L p={[225, 80, 225, 108, 320, 108, 320, 80]} /><Cap x={272} y={52} /><Cap x={272} y={108} /><T x={290} y={43} a="start">2[µF]</T><T x={272} y={138}>3[µF]</T><T x={272} y={160}>C = 5[µF]</T></>,
  },
  "키르히호프 법칙": {
    h: 200, alt: "왼쪽은 한 점에 5암페어가 들어와 2암페어와 3암페어로 나가는 그림. 오른쪽은 20볼트 전지와 5볼트 전지가 마주 보고 2옴과 3옴이 있는 한 바퀴 회로에 3암페어가 흐르는 그림",
    caption: "들어온 5[A]는 2[A]와 3[A]로 나가고, 전지가 올린 20[V]는 6 + 5 + 9로 다 내려갑니다.",
    body: <><T x={74} y={18} b>제1법칙 (전류)</T><A p={[8, 98, 66, 98]} c={RUST} w={4} /><A p={[74, 98, 122, 54]} c={BLUE} w={3} /><A p={[74, 98, 122, 142]} c={BLUE} w={3} /><Dot x={74} y={98} r={6} /><T x={32} y={84} c={RUST} b>5[A]</T><T x={126} y={48} c={BLUE} b>2[A]</T><T x={126} y={160} c={BLUE} b>3[A]</T><T x={74} y={190}>5 = 2 + 3</T>
      <L p={[152, 25, 152, 190]} c={LINE} w={1} /><T x={258} y={18} b>제2법칙 (전압)</T><L p={[210, 58, 306, 58, 306, 146, 210, 146, 210, 58]} /><Box x={234} y={46} w={48} h={24}>2[Ω]</Box><Box x={234} y={134} w={48} h={24}>3[Ω]</Box>
      {[210, 306].map((x) => <g key={x}><rect x={x - 3} y={98} width={6} height={8} fill="#FBF7EF" /><L p={[x - 14, 97, x + 14, 97]} w={2.5} /><L p={[x - 7, 107, x + 7, 107]} w={4} /></g>)}<T x={196} y={92} a="end" s={13}>+</T><T x={320} y={92} a="start" s={13}>+</T><T x={194} y={112} a="end" b>20[V]</T><T x={323} y={112} a="start" b>5[V]</T>
      <T x={258} y={38} c={RUST} s={13}>−6[V]</T><T x={258} y={175} c={RUST} s={13}>−9[V]</T><A p={[232, 86, 284, 86]} c={BLUE} w={2.5} /><T x={258} y={112} c={BLUE} b>I = 3[A]</T><T x={258} y={195}>20 = 6 + 5 + 9</T></>,
  },
  "공진": {
    h: 190, alt: "주파수에 따른 전류. 직렬은 공진주파수에서 가장 크고 병렬은 공진주파수에서 가장 작다",
    caption: "같은 f₀에서 직렬은 봉우리, 병렬은 골짜기입니다.",
    body: <>{[0, 1].map((k) => { const x = 22 + k * 180, f = (r: number) => 1 / Math.sqrt(1 + (4 * (r - 1 / r)) ** 2); return <g key={k}><T x={x + 72} y={18} b>{k ? "병렬공진" : "직렬공진"}</T><Axes x={x} y={155} w={150} h={122} yl="전류 I" /><C c={k ? BLUE : RUST} a={0.45} b={1.95} at={(r) => [x + r * 72, k ? 40 + 105 * f(r) ** 0.8 : 150 - 98 * f(r)]} /><L p={[x + 72, k ? 145 : 52, x + 72, 155]} d w={1.5} /><T x={x + 72} y={174}>f₀</T><T x={x + 150} y={174} a="end" c={SOFT} s={13}>주파수</T><T x={x + 92} y={k ? 122 : 62} a="start" s={13} c={k ? BLUE : RUST}>{k ? "최소" : "최대"}</T></g> })}</>,
  },
  "동기발전기의 원리": {
    h: 190, alt: "부하각에 따른 출력. 사인 곡선이며 90도에서 최대",
    caption: "부하각이 90°를 넘으면 출력이 도리어 줄어 동기를 벗어납니다(탈조).",
    body: <><Axes x={35} y={150} w={300} h={135} yl="출력 P" /><rect x={35} y={40} width={130} height={110} fill="#FBF1E6" /><C a={0} b={PI} at={(t) => [35 + (t / PI) * 260, 150 - 105 * Math.sin(t)]} /><L p={[165, 45, 165, 150]} d w={1.5} /><Dot x={165} y={45} c={RUST} /><T x={175} y={38} a="start" c={RUST} b>최대 3EV/X</T><T x={35} y={170} s={13}>0°</T><T x={165} y={170} s={13}>90°</T><T x={295} y={170} s={13}>180°</T><T x={112} y={137} s={13}>안정</T><T x={218} y={137} s={13}>불안정</T><T x={335} y={186} a="end" c={SOFT} s={13}>부하각 δ</T></>,
  },
  "전기자 반작용": {
    h: 192, alt: "발전기에서 지상 전류는 주자속과 반대 방향, 진상 전류는 같은 방향, 동상 전류는 직각 방향으로 자속을 만든다",
    caption: "발전기 기준입니다. 전동기는 지상과 진상의 결과가 서로 바뀝니다.",
    body: <>{([["뒤진 전류", "감자", "전압 내려감"], ["앞선 전류", "증자", "전압 올라감"], ["같은 위상", "교차자화", "자속이 치우침"]] as const).map(([n, r, v], i) => { const x = 60 + i * 120; return <g key={n}><T x={x} y={18} b>{n}</T><A p={[x - 14, 122, x - 14, 32]} w={4} />{i === 0 && <A p={[x + 14, 52, x + 14, 97]} c={RUST} w={4} />}{i === 1 && <A p={[x + 14, 100, x + 14, 55]} c={RUST} w={4} />}{i === 2 && <A p={[x - 10, 80, x + 38, 80]} c={RUST} w={4} />}<T x={x} y={145} c={RUST} b>{r}작용</T><T x={x} y={163} s={13}>{v}</T>{i > 0 && <L p={[x - 60, 25, x - 60, 165]} c={LINE} w={1} />}</g> })}
      <L p={[62, 179, 82, 179]} w={4} /><T x={88} y={184} a="start" s={13}>주자속</T><L p={[172, 179, 192, 179]} w={4} c={RUST} /><T x={198} y={184} a="start" s={13}>전기자가 만든 자속</T></>,
  },
  "3상 유도전동기와 슬립": {
    h: 220, alt: "2차 입력이 슬립 비율만큼 동손으로 빠지고 나머지가 기계적 출력이 된다. 아래는 슬립 값에 따른 운전 영역",
    caption: "2차 입력을 100으로 보면 슬립 4[%]일 때 4는 열로, 96은 회전으로 갑니다.",
    body: <><Box x={8} y={35} w={104} h={50}>2차 입력 1</Box><A p={[114, 48, 226, 48]} w={5} /><Box x={230} y={24} w={122} h={44}>출력 1 − s</Box><A p={[114, 74, 172, 104]} c={RUST} w={3} /><Box x={176} y={88} w={130} h={36} c={RUST}>2차 동손 s</Box>
      <rect x={20} y={160} width={100} height={16} fill="#D5E3EE" /><rect x={120} y={160} width={120} height={16} fill={AMP} /><rect x={240} y={160} width={100} height={16} fill="#E3D6BF" /><L p={[120, 154, 120, 182]} /><L p={[240, 154, 240, 182]} /><T x={70} y={151} s={13} c={BLUE}>유도발전기</T><T x={180} y={151} s={13} b>전동기</T><T x={290} y={151} s={13}>역상제동</T><T x={120} y={198} s={13}>s = 0</T><T x={120} y={214} s={13} c={SOFT}>동기속도</T><T x={240} y={198} s={13}>s = 1</T><T x={240} y={214} s={13} c={SOFT}>정지</T></>,
  },
  "유도전동기의 토크와 기동": {
    h: 200, alt: "토크 속도 곡선 두 개. 2차 저항을 늘리면 최대토크 크기는 같고 더 큰 슬립에서 나타나며 기동토크가 커진다",
    caption: "2차 저항을 늘리면 봉우리의 높이는 그대로이고 자리만 정지 쪽으로 옮겨집니다.",
    body: <><Axes x={35} y={155} w={305} h={142} yl="토크" />{([[0.18, INK], [0.6, RUST]] as const).map(([m, c]) => <C key={m} c={c} n={160} a={1} b={0} at={(s) => [35 + (1 - s) * 285, 155 - 105 * torque(s, m)]} />)}<L p={[35, 50, 330, 50]} d w={1} c={SOFT} /><Dot x={35} y={155 - 105 * torque(1, 0.6)} c={RUST} /><Dot x={35} y={155 - 105 * torque(1, 0.18)} />
      <T x={149} y={42} c={RUST} b>저항 큼</T><T x={269} y={42} b>저항 작음</T><T x={44} y={80} a="start" c={RUST} s={13}>기동토크 큼</T><T x={44} y={138} a="start" s={13}>기동토크 작음</T><T x={35} y={174} a="start" s={13}>s = 1 (정지)</T><T x={330} y={174} a="end" s={13}>s = 0 (동기속도)</T></>,
  },
  "변압기의 원리와 손실": {
    h: 205, alt: "부하율에 따른 손실. 일정한 철손 100와트와 부하 제곱으로 커지는 동손이 부하율 50퍼센트에서 만난다",
    caption: "철손 100[W], 전부하 동손 400[W]인 보기입니다. 두 손실이 만나는 50[%]에서 효율이 최대입니다.",
    body: <><Axes x={40} y={160} w={300} h={148} yl="손실" /><L p={[40, 128, 310, 128]} w={2.5} c={BLUE} /><C a={0} b={1} at={(x) => [40 + x * 260, 160 - 128 * x * x]} /><L p={[170, 128, 170, 160]} d w={1.5} /><Dot x={170} y={128} /><T x={170} y={96} b>최대효율</T><A p={[170, 101, 170, 121]} w={1.5} /><T x={306} y={121} a="end" c={BLUE}>철손 (일정)</T><T x={262} y={48} a="end" c={RUST}>동손 (부하²)</T><T x={170} y={178} s={13}>50%</T><T x={300} y={178} s={13}>100%</T><T x={340} y={197} a="end" c={SOFT} s={13}>부하율</T></>,
  },
  "직류전동기의 특성": {
    h: 190, alt: "부하전류에 따른 속도. 분권은 거의 일정하고 직권은 부하가 가벼울수록 급히 빨라진다",
    caption: "직권은 부하가 사라지면 속도가 끝없이 올라갑니다. 그래서 무부하 운전을 하지 않습니다.",
    body: <><Axes x={35} y={155} w={305} h={142} yl="속도 N" /><C a={0.21} b={1} at={(x) => [35 + x * 280, 155 - 27 / x]} /><L p={[35, 92, 315, 104]} c={BLUE} w={2.5} /><T x={112} y={42} a="start" c={RUST} b>직권: 무부하면 위험하게 빨라짐</T><T x={312} y={92} a="end" c={BLUE} b>분권: 거의 일정</T><T x={340} y={174} a="end" c={SOFT} s={13}>부하전류 I</T></>,
  },
  "동기전동기와 단상 전동기": {
    h: 195, alt: "여자전류에 따른 전기자전류 V곡선. 가장 낮은 점이 역률 1, 왼쪽은 지상, 오른쪽은 진상",
    caption: "여자가 모자라면 리액터처럼, 넘치면 콘덴서처럼 움직입니다.",
    body: <><rect x={35} y={20} width={145} height={135} fill="#D5E3EE" opacity={0.6} /><rect x={180} y={20} width={145} height={135} fill="#FBF1E6" /><Axes x={35} y={155} w={305} h={145} yl="전기자전류" /><C a={-1} b={1} at={(x) => [180 + x * 125, 155 - Math.sqrt(38 ** 2 + (105 * x) ** 2)]} w={3} /><L p={[180, 117, 180, 155]} d w={1.5} /><Dot x={180} y={117} /><T x={180} y={104} b>역률 1</T><T x={100} y={142} c={BLUE}>지상 (부족여자)</T><T x={258} y={142} c={RUST}>진상 (과여자)</T><T x={340} y={174} a="end" c={SOFT} s={13}>여자전류</T></>,
  },
  "복도체와 연가": {
    h: 230, alt: "2도체는 반지름 r인 전선 두 가닥을 간격 s로 스페이서로 벌린 것. 연가는 세 구간마다 세 상의 자리를 바꾸는 것",
    caption: "위는 2도체, 아래는 연가입니다. 연가를 하면 세 상이 위, 가운데, 아래를 한 번씩 지나 선로정수가 같아집니다.",
    body: <><L p={[130, 45, 230, 45]} w={4} c={SOFT} /><circle cx={130} cy={45} r={17} fill={AMP} stroke={INK} strokeWidth={2} /><circle cx={230} cy={45} r={17} fill={AMP} stroke={INK} strokeWidth={2} /><T x={180} y={38} s={13} c={SOFT}>스페이서</T><A p={[130, 74, 230, 74]} both w={1.5} /><T x={180} y={91}>간격 s</T><A p={[130, 45, 118, 33]} w={1.5} /><T x={106} y={34} a="end">반지름 r</T>
      {([["a", RUST, [0, 1, 2]], ["b", INK, [1, 2, 0]], ["c", BLUE, [2, 0, 1]]] as const).map(([n, c, [p, q, r]]) => { const y = (k: number) => 125 + k * 34; return <g key={n}><L c={c} w={3} p={[35, y(p), 115, y(p), 140, y(q), 220, y(q), 245, y(r), 340, y(r)]} /><T x={22} y={y(p) + 5} c={c} b>{n}</T></g> })}
      {[1, 2, 3].map((k) => <T key={k} x={75 + (k - 1) * 108} y={220} s={13} c={SOFT}>{k}구간</T>)}</>,
  },
  "충전전류, 페란티, 조상설비": {
    h: 185, alt: "수전단전압보다 90도 앞선 충전전류가 리액턴스를 지나며 수전단전압이 송전단전압보다 길어지는 벡터도",
    caption: "90° 앞선 전류가 리액턴스를 지나면 전압강하의 방향이 거꾸로 되어, 받는 쪽 전압이 더 높아집니다.",
    body: <><A p={[40, 100, 40, 25]} c={BLUE} w={3} /><T x={50} y={34} a="start" c={BLUE}>충전전류 Ic (90° 앞섬)</T><A p={[40, 100, 310, 100]} c={RUST} w={3.5} /><T x={305} y={88} a="end" c={RUST} b>수전단전압</T><A p={[40, 130, 235, 130]} w={3.5} /><T x={138} y={150} b>송전단전압</T><A p={[310, 130, 239, 130]} c={BLUE} w={2.5} /><T x={276} y={150} c={BLUE}>XL·Ic</T><L p={[235, 100, 235, 136]} d w={1.5} c={SOFT} /><L p={[310, 100, 310, 136]} d w={1.5} c={SOFT} /><T x={180} y={177}>수전단전압 &gt; 송전단전압</T></>,
  },
  "부하율과 수용률": {
    h: 195, alt: "하루 부하곡선에 최대전력 100과 평균전력 60을 가로선으로 표시한 그림",
    caption: "부하율은 평균 ÷ 최대입니다. 이 그림은 60 ÷ 100 = 60[%]. 곡선이 평평할수록 부하율이 높습니다.",
    body: (() => { const v = [35, 30, 45, 70, 75, 60, 80, 100, 95, 60, 40, 30], pts = v.flatMap((p, i) => [40 + i * 24, 155 - p * 1.2, 40 + (i + 1) * 24, 155 - p * 1.2]); return <><polygon points={[40, 155, ...pts, 328, 155].reduce<string[]>((s, n, i, a) => (i % 2 ? s : [...s, `${n},${a[i + 1]}`]), []).join(" ")} fill="#F6E1CA" /><L p={pts} c={RUST} w={2.5} /><Axes x={40} y={155} w={302} h={145} yl="전력" /><L p={[40, 35, 328, 35]} d w={1.5} /><L p={[40, 83, 328, 83]} d w={2} c={BLUE} /><T x={150} y={29} b>최대 100[kW]</T><T x={330} y={76} a="end" c={BLUE} b>평균 60</T><T x={40} y={174} s={13}>0시</T><T x={184} y={174} s={13}>12시</T><T x={328} y={174} s={13}>24시</T></> })(),
  },
  "SCR과 사이리스터": {
    h: 215, alt: "교류 전압의 각 α에서 게이트 펄스를 주면 켜지고 전류가 0이 되면 꺼지는 파형",
    caption: "게이트는 켜는 순간에만 필요합니다. 저항부하라면 전압이 0이 될 때 전류도 0이 되어 저절로 꺼집니다.",
    body: <><path d={path((t) => [30 + t * 50, 95 - 65 * Math.sin(t)], PI / 3, PI) + "L" + (30 + (PI / 3) * 50).toFixed(1) + " 95Z"} fill={AMP} opacity={0.75} /><C a={0} b={2 * PI} c={INK} w={2} at={(t) => [30 + t * 50, 95 - 65 * Math.sin(t)]} /><A p={[30, 95, 350, 95]} c={SOFT} w={1.5} /><L p={[82.4, 38.7, 82.4, 200]} d w={1.5} c={RUST} /><L p={[187, 95, 187, 112]} d w={1.5} c={SOFT} /><A p={[30, 112, 82, 112]} both w={1.5} c={RUST} /><T x={56} y={130} c={RUST} b>α</T><T x={132} y={80} b>켜짐</T><T x={195} y={84} a="start" s={13}>전류 0: 꺼짐</T><T x={200} y={42} a="start" s={13}>전원전압</T><L p={[30, 200, 82, 200, 82, 172, 96, 172, 96, 200, 345, 200]} c={RUST} w={2.5} /><T x={106} y={188} a="start" c={RUST}>게이트 전류 (잠깐)</T></>,
  },
  "정류회로의 평균전압": {
    h: 262, alt: "단상 반파, 단상 전파, 3상 반파, 3상 전파의 정류 파형. 봉우리가 촘촘할수록 평균전압이 높다",
    caption: "주황색 점선이 평균전압입니다. 봉우리가 촘촘할수록 높고 고르게 됩니다.",
    body: <>{([["단상 반파", "0.45E", (t: number) => Math.max(0, Math.sin(t)), 1 / PI], ["단상 전파", "0.9E", (t: number) => Math.abs(Math.sin(t)), 2 / PI], ["3상 반파", "1.17E", (t: number) => Math.max(...[0, 1, 2].map((k) => Math.sin(t - (2 * PI * k) / 3))), 0.827], ["3상 전파", "1.35V", (t: number) => Math.max(...[0, 1, 2, 3, 4, 5].map((k) => Math.sin(t - (PI * k) / 3))), 0.955]] as const).map(([n, v, f, m], i) => { const x = 14 + (i % 2) * 178, y = 112 + Math.floor(i / 2) * 130; return <g key={n}><T x={x} y={y - 88} a="start" b>{n}</T><T x={x + 152} y={y - 88} a="end" c={RUST} b>{v}</T><C a={0} b={4 * PI} n={240} c={INK} w={2} at={(t) => [x + (t / (4 * PI)) * 152, y - 70 * f(t)]} /><L p={[x, y, x + 152, y]} c={SOFT} w={1.5} /><L p={[x, y - 70 * m, x + 152, y - 70 * m]} d c="#C96A1B" w={2.5} /></g> })}</>,
  },
  "인버터와 PWM": {
    h: 185, alt: "사인파 기준 신호와, 기준이 높을 때 폭이 넓고 낮을 때 폭이 좁은 펄스",
    caption: "전압의 높이는 그대로 두고 켜 두는 폭만 바꿉니다. 폭이 넓은 곳이 사인파의 봉우리가 됩니다.",
    body: <><T x={14} y={18} a="start" c={RUST} b>얻으려는 사인파</T><T x={14} y={180} a="start" b>실제로 내보내는 펄스</T>{Array.from({ length: 20 }, (_, i) => { const m = Math.sin(((i + 0.5) / 20) * 2 * PI), w = 15 * Math.abs(m) * 0.95, x = 20 + i * 16 + (16 - w) / 2; return <rect key={i} x={x.toFixed(1)} y={m > 0 ? 35 : 95} width={w.toFixed(1)} height={60} fill="#E3D6BF" stroke={INK} strokeWidth={1.5} /> })}<L p={[20, 95, 340, 95]} c={SOFT} w={1.5} /><C a={0} b={2 * PI} at={(t) => [20 + (t / (2 * PI)) * 320, 95 - 52 * Math.sin(t)]} w={3} /></>,
  },
  "직류 초퍼와 UPS": {
    h: 180, alt: "강압 초퍼의 출력 펄스. 통류율 0.6이면 평균전압은 입력의 0.6배",
    caption: "강압 초퍼입니다. 100[V]를 주기의 60[%]만 켜면 평균은 60[V]입니다.",
    body: <><Axes x={40} y={130} w={305} h={120} yl="" />{[0, 1, 2].map((i) => <rect key={i} x={40 + i * 95} y={40} width={57} height={90} fill="#F6E1CA" stroke={RUST} strokeWidth={2} />)}<L p={[40, 76, 330, 76]} d c={BLUE} w={2.5} /><T x={33} y={45} a="end">V</T><T x={33} y={81} a="end" c={BLUE} b>Vo</T><T x={68} y={65} s={13}>켬</T><T x={116} y={110} s={13}>끔</T><A p={[40, 146, 97, 146]} both w={1.5} c={RUST} /><T x={68} y={165} c={RUST}>Ton</T><A p={[135, 146, 230, 146]} both w={1.5} /><T x={182} y={165}>주기 T</T><T x={345} y={24} a="end" b>Vo = (Ton/T)·V = D·V</T></>,
  },
  "간선과 분기회로의 보호": {
    h: 165, alt: "전류 크기 순서로 설계전류 IB, 차단기 정격 In, 전선 허용전류 Iz가 차례로 놓인 눈금",
    caption: "보기: 부하 40[A] ≤ 차단기 50[A] ≤ 전선 60[A]. 차단기가 늘 가운데입니다.",
    body: <><A p={[20, 85, 348, 85]} c={SOFT} w={2} /><T x={348} y={105} a="end" c={SOFT} s={13}>전류</T>{([[80, "IB", "부하", "40[A]", INK], [180, "In", "차단기", "50[A]", RUST], [280, "Iz", "전선", "60[A]", BLUE]] as const).map(([x, s, n, v, c]) => <g key={s}><L p={[x, 72, x, 98]} c={c} w={4} /><T x={x} y={40} c={c} b s={18}>{s}</T><T x={x} y={61} c={c}>{n}</T><T x={x} y={120} c={c}>{v}</T></g>)}<T x={130} y={42} s={20}>≤</T><T x={230} y={42} s={20}>≤</T><T x={104} y={152} s={13}>평소에 안 떨어짐</T><T x={264} y={152} s={13}>전선이 타기 전 떨어짐</T></>,
  },
  "가공전선로": {
    h: 180, alt: "두 지지물 사이에 늘어진 전선. 지지물 간 거리가 경간 S, 가운데 처진 길이가 이도 D",
    caption: "경간이 2배면 이도는 4배, 장력이 2배면 이도는 절반입니다.",
    body: <><L p={[10, 158, 350, 158]} c={SOFT} /><L p={[45, 158, 45, 28]} w={6} /><L p={[315, 158, 315, 28]} w={6} /><L p={[45, 38, 315, 38]} d w={1.5} c={SOFT} /><C a={-1} b={1} at={(x) => [180 + x * 135, 38 + 52 * (1 - x * x)]} w={3} /><A p={[180, 38, 180, 90]} both c={BLUE} /><T x={190} y={68} a="start" c={BLUE} b>이도 D</T><A p={[49, 20, 311, 20]} both w={1.5} /><T x={180} y={14} s={13}>경간 S</T><A p={[62, 50, 20, 26]} w={1.5} c={RUST} /><T x={2} y={58} a="start" s={13} c={RUST}>장력</T><A p={[180, 92, 180, 156]} both w={1.5} c={SOFT} /><T x={190} y={132} a="start" c={SOFT}>지표상 높이</T></>,
  },
  "조명 계산": {
    h: 200, alt: "광원에서 바닥의 한 점까지 거리 r, 연직선과 이루는 각 θ, 바닥 조도 E",
    caption: "바로 아래(θ = 0°)가 가장 밝고, 비스듬할수록 거리도 멀어지고 cosθ도 작아져 어두워집니다.",
    body: <><polygon points="110,40 60,160 270,160" fill="#FCE9C8" opacity={0.7} /><L p={[20, 160, 345, 160]} w={3} c={SOFT} /><L p={[110, 40, 110, 160]} d w={1.5} /><A p={[110, 40, 250, 160]} c={RUST} w={2.5} /><circle cx={110} cy={36} r={13} fill={AMP} stroke={INK} strokeWidth={2} /><T x={130} y={34} a="start">광원, 광도 I[cd]</T><T x={194} y={98} a="start" c={RUST} b>거리 r[m]</T><C a={PI / 2} b={PI / 2 - 0.862} at={(t) => [110 + 38 * Math.cos(t), 40 + 38 * Math.sin(t)]} c={INK} w={1.5} /><T x={127} y={94}>θ</T><Dot x={250} y={160} c={BLUE} r={5} /><T x={250} y={182} c={BLUE} b>E = (I/r²)·cosθ</T><T x={110} y={182}>바로 아래</T></>,
  },
  "접지와 보호도체": {
    h: 200, alt: "TN-S는 기기 외함을 보호도체로 전원 접지점에 잇고, TT는 외함을 따로 접지하고, IT는 전원을 접지하지 않는다",
    caption: "첫 글자는 전원, 둘째 글자는 기기입니다. T는 대지에 직접 접지, I는 대지와 절연, N은 전원 중성점에 연결.",
    body: <>{(["TN-S", "TT", "IT"] as const).map((n, i) => { const x = 6 + i * 120, tn = i === 0; return <g key={n}><T x={x + 54} y={18} b s={16}>{n}</T><L p={[x + 18, 52, x + 74, 52]} /><T x={x + 46} y={46} s={13}>L</T><circle cx={x + 18} cy={68} r={16} fill="#FBF7EF" stroke={INK} strokeWidth={2} /><T x={x + 18} y={73} s={13}>전원</T><Box x={x + 74} y={42} w={34} h={52}>기기</Box><L p={[x + 18, 84, x + 74, 84]} c={BLUE} /><T x={x + 46} y={79} s={13} c={BLUE}>N</T>
      <L p={[x + 18, 84, x + 18, 116]} c={i === 2 ? SOFT : INK} />{i === 2 ? <><Box x={x + 11} y={116} w={14} h={24} c={SOFT} /><Earth x={x + 18} y={140} c={SOFT} /><T x={x + 30} y={134} a="start" s={13} c={SOFT}>큰 Z</T></> : <Earth x={x + 18} y={116} />}
      {tn ? <><L p={[x + 91, 94, x + 91, 108, x + 18, 108]} c="#2E7D32" w={3} /><T x={x + 62} y={126} s={13} c="#2E7D32" b>PE</T></> : <><L p={[x + 91, 94, x + 91, 116]} c="#2E7D32" w={3} /><Earth x={x + 91} y={116} c="#2E7D32" /></>}
      <T x={x + 54} y={184} s={13}>{["중성점에 연결", "따로 접지", "전원을 띄움"][i]}</T></g> })}</>,
  },
  "기본 게이트와 드모르간": {
    h: 160, alt: "AND는 a접점 두 개 직렬, OR은 a접점 두 개 병렬, NOT은 b접점 하나",
    caption: "직렬은 둘 다 눌러야, 병렬은 하나만 눌러도, b접점은 누르지 않아야 램프가 켜집니다.",
    body: (() => { const no = (x: number, y: number, n: string) => <g key={n + x}><rect x={x - 9} y={y - 3} width={18} height={6} fill="#FBF7EF" /><L p={[x - 9, y, x + 8, y - 11]} /><Dot x={x - 9} y={y} r={3} /><Dot x={x + 9} y={y} r={3} /><T x={x} y={y - 16} b>{n}</T></g>; const lamp = (x: number) => <circle cx={x} cy={80} r={9} fill={AMP} stroke={INK} strokeWidth={2} />; return <>
      <L p={[8, 80, 112, 80]} />{no(30, 80, "A")}{no(66, 80, "B")}{lamp(100)}<T x={60} y={128} b>AND</T><T x={60} y={147}>직렬</T>
      <L p={[128, 80, 232, 80]} /><rect x={144} y={76} width={54} height={8} fill="#FBF7EF" /><L p={[144, 58, 198, 58, 198, 102, 144, 102, 144, 58]} />{no(171, 58, "A")}{no(171, 102, "B")}{lamp(220)}<T x={180} y={128} b>OR</T><T x={180} y={147}>병렬</T>
      <L p={[248, 80, 352, 80]} /><rect x={276} y={76} width={18} height={8} fill="#FBF7EF" /><L p={[276, 80, 296, 74]} /><L p={[294, 80, 294, 68]} /><Dot x={276} y={80} r={3} /><Dot x={294} y={80} r={3} /><T x={285} y={60} b>A</T>{lamp(336)}<T x={300} y={128} b>NOT</T><T x={300} y={147}>b접점</T></> })(),
  },
  "카르노맵": {
    h: 215, alt: "4변수 카르노맵의 네 귀퉁이에 1이 있고 하나로 묶여 B의 부정 곱하기 D의 부정이 된다",
    caption: "네 귀퉁이는 서로 이웃이라 하나로 묶입니다. A와 C는 값이 바뀌어 사라지고 B = 0, D = 0만 남습니다.",
    body: (() => { const g = ["00", "01", "11", "10"], x0 = 62, y0 = 48, s = 38; return <><T x={x0 + 76} y={16} b>CD</T><T x={18} y={y0 + 82} b>AB</T>{g.map((v, i) => <g key={v}><T x={x0 + i * s + 19} y={40}>{v}</T><T x={48} y={y0 + i * s + 24}>{v}</T>{g.map((w, j) => { const one = (i === 0 || i === 3) && (j === 0 || j === 3); return <g key={w}><rect x={x0 + j * s} y={y0 + i * s} width={s} height={s} fill={one ? AMP : "#FBF7EF"} stroke={INK} strokeWidth={1.5} /><T x={x0 + j * s + 19} y={y0 + i * s + 24} b={one} c={one ? INK : LINE}>{one ? "1" : "0"}</T></g> })}</g>)}<A p={[222, 124, 252, 124]} c={RUST} w={2.5} /><T x={282} y={131} c={RUST} b s={22}>B·D</T><L p={[261, 109, 275, 109]} c={RUST} w={2.5} /><L p={[288, 109, 302, 109]} c={RUST} w={2.5} /><T x={282} y={160} s={13}>4칸 → 변수</T><T x={282} y={177} s={13}>2개가 없어짐</T></> })(),
  },
  "가산기, 플립플롭, 카운터": {
    h: 180, alt: "클록이 내려갈 때마다 Q0가 뒤집히고 Q0가 내려갈 때마다 Q1이 뒤집혀 주파수가 절반씩 된다",
    caption: "T 플립플롭(T = 1, 하강에지)을 하나 지날 때마다 주기는 2배, 주파수는 절반이 됩니다.",
    body: <>{([["CK", 8, INK, "f"], ["Q₀", 4, RUST, "f/2"], ["Q₁", 2, BLUE, "f/4"]] as const).map(([n, cyc, c, f], k) => { const y = 48 + k * 52, w = 264 / (cyc * 2), p: number[] = []; for (let i = 0; i < cyc * 2; i++) { const hi = k === 0 ? i % 2 === 0 : i % 2 === 1, off = k === 0 ? 0 : 16.5; const x1 = i === 0 ? 45 : 45 + off + i * w, x2 = Math.min(309, 45 + off + (i + 1) * w); p.push(x1, y - (hi ? 26 : 0), x2, y - (hi ? 26 : 0)) } return <g key={n}><T x={22} y={y - 6} c={c} b>{n}</T><L p={p} c={c} w={2.5} /><T x={335} y={y - 6} c={c}>{f}</T></g> })}{Array.from({ length: 8 }, (_, i) => <L key={i} p={[61.5 + i * 33, 18, 61.5 + i * 33, 156]} d w={0.8} c={LINE} />)}<T x={177} y={174} s={13} c={SOFT}>점선 = 클록이 내려가는 순간</T></>,
  },
  "관리도": {
    h: 200, alt: "관리상한, 중심선, 관리하한 사이에 점을 찍은 관리도. 한계를 벗어난 점과 한쪽으로 이어진 7점을 이상으로 본다",
    caption: "한계를 벗어난 점뿐 아니라, 한계 안이라도 한쪽으로 7점이 이어지면 이상입니다.",
    body: (() => { const v = [0.3, -0.8, 0.9, -0.4, 3.5, 0.2, -0.9, 0.7, 1.1, 0.6, 1.5, 0.8, 1.3, 0.9, -0.5], x = (i: number) => 60 + i * 18, y = (n: number) => 105 - n * 21; return <><rect x={x(6.55)} y={62} width={18 * 6.9} height={38} rx={6} fill="#D5E3EE" /><L p={[50, 42, 325, 42]} d c={RUST} /><L p={[50, 105, 325, 105]} /><L p={[50, 168, 325, 168]} d c={RUST} /><T x={44} y={47} a="end" c={RUST} s={13}>상한</T><T x={44} y={110} a="end" s={13}>중심</T><T x={44} y={173} a="end" c={RUST} s={13}>하한</T><L p={v.flatMap((n, i) => [x(i), y(n)])} w={1.5} c={SOFT} />{v.map((n, i) => <Dot key={i} x={x(i)} y={y(n)} c={n > 3 ? "#B3261E" : i > 6 && i < 14 ? BLUE : INK} r={n > 3 ? 6 : 4} />)}<T x={142} y={25} a="start" c="#B3261E" b s={13}>한계를 벗어남</T><T x={x(10)} y={135} c={BLUE} b s={13}>한쪽으로 7점</T><T x={341} y={78} s={13}>3σ</T><A p={[331, 42, 331, 105]} both w={1.2} /></> })(),
  },
  "생산성과 손익분기점": {
    h: 200, alt: "판매수량에 따른 총비용 직선과 매출 직선이 만나는 손익분기점. 왼쪽은 손실, 오른쪽은 이익",
    caption: "총비용은 고정비에서 출발합니다. 매출선이 총비용선을 따라잡는 점이 손익분기점입니다.",
    body: <><polygon points="40,160 40,115 175,85" fill="#F3D3CC" /><polygon points="175,85 310,55 310,10" fill="#D6E6D3" /><Axes x={40} y={160} w={302} h={150} yl="금액" /><L p={[40, 160, 310, 10]} c={RUST} w={3} /><L p={[40, 115, 310, 55]} c={BLUE} w={3} /><L p={[40, 115, 310, 115]} d w={1.5} /><Dot x={175} y={85} r={6} /><L p={[175, 85, 175, 160]} d w={1.5} /><T x={165} y={66} a="end" b>손익분기점</T><T x={256} y={26} a="end" c={RUST} b>매출</T><T x={316} y={92} a="end" c={BLUE} b>총비용</T><T x={310} y={132} a="end" s={13}>고정비</T><T x={61} y={134} s={13}>손실</T><T x={280} y={49} s={13}>이익</T><T x={342} y={180} a="end" c={SOFT} s={13}>판매수량</T></>,
  },
  "샘플링 검사와 OC곡선": {
    h: 215, alt: "불량률이 커질수록 합격 확률이 내려가는 OC곡선. AQL에서 생산자 위험 α, LTPD에서 소비자 위험 β",
    caption: "시료 50개, 불량 2개까지 합격인 검사를 계산한 곡선입니다. 좋은 로트가 떨어질 위험이 α, 나쁜 로트가 붙을 위험이 β입니다.",
    body: (() => { const x = (p: number) => 45 + p * 1900, y = (l: number) => 165 - l * 130, q = 0.0165, r = 0.1029; return <><Axes x={45} y={165} w={300} h={155} yl="합격 확률" /><L p={[45, 35, 330, 35]} d w={1} c={SOFT} /><C a={0} b={0.15} at={(p) => [x(p), y(accept(p))]} w={3} /><L p={[x(q), y(accept(q)), x(q), 165]} d w={1.5} /><L p={[x(r), y(accept(r)), x(r), 165]} d w={1.5} /><L p={[x(q), 35, x(q), y(accept(q))]} c={BLUE} w={5} /><L p={[x(r), 165, x(r), y(accept(r))]} c="#B3261E" w={5} /><T x={x(q) + 22} y={52} a="start" c={BLUE} b>α = 5% (생산자 위험)</T><T x={x(r) + 8} y={143} a="start" c="#B3261E" b>β = 10%</T><T x={x(r) + 8} y={126} a="start" c="#B3261E" s={13}>소비자 위험</T><T x={x(q)} y={184} s={13}>AQL</T><T x={x(r)} y={184} s={13}>LTPD</T><T x={38} y={40} a="end" s={13}>1</T><T x={38} y={169} a="end" s={13}>0</T><T x={345} y={205} a="end" c={SOFT} s={13}>로트의 불량률</T></> })(),
  },
}

/** 주제에 그림이 있으면 그린다. 없으면 아무것도 없음. */
export default function ConceptFigure({ name }: { name: string }) {
  const f = FIGURES[name]
  if (!f) return null
  return (
    <figure className="mt-4">
      <svg viewBox={`0 0 360 ${f.h}`} role="img" aria-label={f.alt} className="block w-full max-w-[480px] mx-auto h-auto">{f.body}</svg>
      <figcaption className="mt-2 text-[14px] leading-relaxed text-muted text-center text-balance">{f.caption}</figcaption>
    </figure>
  )
}
