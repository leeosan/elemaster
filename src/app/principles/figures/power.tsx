import { A, AMP, Axes, BLUE, Box, C, Coil, Dot, GREEN, INK, L, LINE, PAPER, RED, Ring, RUST, Soil, SOFT, T } from "@/app/components/draw"
import { Compare, Halves, type Figs } from "./kit"

export const POWER_FIGS: Figs = {
  // ── 역률 콘덴서
  "pc-near": {
    h: 166, alt: "발전소에서 긴 전선으로 공장까지 일하는 전류만 오고, 공장 안에서는 전동기와 콘덴서가 서로 전류를 주고받는다",
    caption: "오가는 전류는 공장 안에서만 돕니다.",
    body: <><Box x={10} y={58} w={70} h={42} f="#FBF1E6">발전소</Box><A p={[84, 79, 196, 79]} c={RUST} w={5} /><T x={138} y={66} c={RUST} b>일하는 전류만</T><T x={138} y={102} s={13} c={SOFT}>긴 전선</T><rect x={200} y={8} width={150} height={150} rx={6} fill={PAPER} stroke={LINE} strokeWidth={2} strokeDasharray="6 4" /><Box x={222} y={22} w={106} h={36} f={AMP}>전동기(코일)</Box><Box x={222} y={108} w={106} h={36} f="#DCE4EB">콘덴서</Box><A p={[250, 104, 250, 62]} c={BLUE} w={3} /><A p={[300, 62, 300, 104]} c={BLUE} w={3} /><T x={275} y={88} s={13} c={BLUE} b>교대로</T></>,
  },
  "pc-tri": {
    h: 196, alt: "밑변 300킬로와트, 높이 400인 삼각형의 높이를 콘덴서 175로 깎아 225로 낮춘다",
    caption: "밑변은 그대로, 높이만 깎습니다. 빗변(전선의 전류)도 짧아집니다.",
    body: <><polygon points="60,172 180,172 180,82" fill="#FBF1E6" /><A p={[60, 172, 180, 172]} w={3} /><T x={120} y={191} b>300kW</T><L p={[60, 172, 180, 12]} c={SOFT} d /><L p={[60, 172, 180, 82]} c={RUST} w={3.5} /><L p={[180, 172, 180, 82]} c={BLUE} w={4} /><A p={[180, 12, 180, 80]} c={GREEN} w={5} /><T x={192} y={52} a="start" c={GREEN} b>콘덴서가 깎는 175</T><T x={192} y={132} a="start" c={BLUE} b>남은 225</T><T x={104} y={82} a="end" c={SOFT}>역률 0.6</T><T x={142} y={154} c={RUST} b>0.8</T></>,
  },
  // ── 코로나
  "co-crowd": {
    h: 178, alt: "가는 전선은 표면의 화살표가 빽빽하고, 굵은 전선은 같은 수의 화살표가 듬성듬성하다",
    caption: "화살표의 수는 같습니다. 가는 쪽이 표면에서 더 빽빽합니다.",
    body: <><Halves l="가는 전선" r="굵은 전선" h={178} />{([[90, 9, RED, "빽빽함 = 세다"], [270, 32, GREEN, "듬성함 = 약하다"]] as const).map(([x, r, c, t]) => <g key={x}>{Array.from({ length: 12 }, (_, i) => { const g = (i * Math.PI) / 6; return <A key={i} p={[x + r * Math.cos(g), 90 + r * Math.sin(g), x + 60 * Math.cos(g), 90 + 60 * Math.sin(g)]} c={c} w={2} /> })}<circle cx={x} cy={90} r={r} fill={AMP} stroke={INK} strokeWidth={2} /><T x={x} y={170} c={c} b>{t}</T></g>)}</>,
  },
  "co-bars": {
    h: 152, alt: "코로나가 시작되는 전압. 맑은 날 100, 비 오는 날 80, 전선 지름을 1.5배로 하면 비 오는 날에도 110쯤",
    caption: "전선 사이 300cm, 반지름 1cm일 때를 100으로 견줬습니다. 날씨계수는 0.8로 놓았습니다.",
    body: <Compare rows={[["맑은 날", 100, "100"], ["비 오는 날", 80, "80", "#E3D6BF"], ["비 오는 날, 1.5배 굵은 전선", 111.5, "111"]]} />,
  },
  // ── 복도체
  "bc-big": {
    h: 184, alt: "떨어진 두 가닥을 둘러싼 커다란 점선 동그라미. 전기 힘의 화살표가 바깥 둘레로 퍼져 나간다",
    caption: "점선이 두 가닥이 흉내 내는 굵은 전선입니다.",
    body: <><circle cx={180} cy={92} r={46} fill="#FBF1E6" stroke={GREEN} strokeWidth={2.5} strokeDasharray="6 4" />{Array.from({ length: 14 }, (_, i) => { const g = (i * 2 * Math.PI) / 14 + 0.22; return <A key={i} p={[180 + 50 * Math.cos(g), 92 + 50 * Math.sin(g), 180 + 80 * Math.cos(g), 92 + 80 * Math.sin(g)]} c={GREEN} w={2} /> })}<circle cx={146} cy={92} r={9} fill={AMP} stroke={INK} strokeWidth={2} /><circle cx={214} cy={92} r={9} fill={AMP} stroke={INK} strokeWidth={2} /><A p={[158, 92, 202, 92]} w={1.5} both /><T x={180} y={82} s={13}>40cm</T><T x={50} y={96} b>두 가닥</T><A p={[80, 92, 132, 92]} w={1.5} /><T x={312} y={60} c={GREEN} b>굵은 전선</T><T x={312} y={79} c={GREEN} b>처럼 보임</T></>,
  },
  "bc-bars": {
    h: 102, alt: "한 가닥으로 걸면 반지름 1.4센티미터, 두 가닥으로 나누면 6.3센티미터짜리와 같다",
    caption: "쓴 금속의 양은 같습니다. 나누어 띄우기만 했습니다.",
    body: <Compare rows={[["한 가닥일 때의 반지름", 1.41, "1.4cm", "#E3D6BF"], ["두 가닥이 흉내 내는 반지름", 6.32, "6.3cm"]]} />,
  },
  // ── 이도
  "sg-span": {
    h: 176, alt: "거리 1일 때 처짐 1, 거리 2일 때 처짐 4인 늘어진 전선",
    caption: "처진 깊이를 크게 그렸습니다. 거리 2배, 처짐 4배입니다.",
    body: <><L p={[20, 30, 20, 160]} w={5} c={SOFT} /><L p={[120, 30, 120, 160]} w={5} c={SOFT} /><C at={(t) => [20 + 100 * t, 34 + 4 * 25 * t * (1 - t)]} a={0} b={1} c={INK} w={3} /><A p={[70, 34, 70, 58]} c={RUST} w={2.5} /><T x={82} y={50} a="start" c={RUST} b>1</T><T x={70} y={24} b>거리 1</T>
      <L p={[146, 30, 146, 160]} w={5} c={SOFT} /><L p={[346, 30, 346, 160]} w={5} c={SOFT} /><C at={(t) => [146 + 200 * t, 34 + 4 * 100 * t * (1 - t)]} a={0} b={1} c={INK} w={3} /><A p={[246, 34, 246, 132]} c={RUST} w={2.5} /><T x={258} y={88} a="start" c={RUST} b>4</T><T x={246} y={24} b>거리 2</T><L p={[20, 34, 120, 34]} d c={SOFT} w={1.2} /><L p={[146, 34, 346, 34]} d c={SOFT} w={1.2} /><L p={[6, 162, 354, 162]} c={SOFT} /></>,
  },
  // ── 전압강하
  "vd-levels": {
    h: 186, alt: "보낸 쪽 105볼트, 받은 쪽은 짐이 없을 때 103볼트, 짐이 있을 때 100볼트인 높이 비교",
    caption: "강하율은 5%, 변동률은 3%입니다. 아래쪽을 잘라 차이를 크게 그렸습니다.",
    body: <>{([[30, 105, "보낸 쪽", AMP], [140, 103, "받은 쪽(짐 없음)", "#E3D6BF"], [250, 100, "받은 쪽(짐 있음)", "#E3D6BF"]] as const).map(([x, v, n, c]) => { const h = (v - 96) * 13; return <g key={v}><rect x={x} y={152 - h} width={70} height={h} fill={c} stroke={INK} strokeWidth={1.5} /><T x={x + 35} y={172} s={13} b>{n}</T><T x={x + 35} y={145} b>{v}V</T></g> })}<L p={[100, 35, 346, 35]} d c={RED} /><L p={[210, 61, 300, 61]} d c={BLUE} /><L p={[250, 100, 346, 100]} d c={SOFT} /><A p={[276, 62, 276, 99]} c={BLUE} w={2.5} both /><T x={268} y={85} a="end" c={BLUE} b>변동</T><A p={[334, 36, 334, 99]} c={RED} w={2.5} both /><T x={326} y={54} a="end" c={RED} b>강하</T></>,
  },
  "vd-line": {
    h: 116, alt: "보내는 쪽에서 전선의 저항 R과 리액턴스 X를 지나 받는 쪽의 부하로 이어진 회로",
    caption: "전선 한 가닥을 그린 것입니다. R과 X에서 전압을 까먹습니다.",
    body: <><T x={28} y={28} b>Vs</T><L p={[20, 44, 90, 44]} /><Box x={90} y={31} w={54} h={26} f={AMP}>R</Box><L p={[144, 44, 176, 44]} /><Coil x={176} y={44} n={4} r={7} c={RUST} w={3} /><T x={204} y={66} c={RUST} b>X</T><L p={[232, 44, 312, 44, 312, 56]} /><Box x={284} y={56} w={56} h={30} f="#FBF1E6">부하</Box><L p={[312, 86, 312, 102, 20, 102]} /><T x={290} y={30} b>Vr</T><A p={[40, 44, 78, 44]} c={RED} w={3} /><T x={60} y={64} c={RED} b>I</T></>,
  },
  // ── 승압
  "hv-bars": {
    h: 202, alt: "전압이 2배가 되면 전류와 까먹는 전압은 50퍼센트, 열로 사라지는 전력은 25퍼센트가 된다",
    caption: "처음을 100%로 놓고 전압을 2배로 올린 뒤의 값입니다.",
    body: <Compare rows={[["보내는 전력", 100, "100%", "#E3D6BF"], ["전류", 50, "50%"], ["까먹는 전압", 50, "50%"], ["열로 사라지는 전력", 25, "25%", RED]]} />,
  },
  // ── 직렬리액터
  "rx-five": {
    h: 172, alt: "60헤르츠에서 콘덴서 100, 코일 4. 300헤르츠에서는 콘덴서 20, 코일 20",
    caption: "막는 정도입니다. 300Hz에서는 둘의 크기가 같아집니다.",
    body: <><Halves l="60Hz" r="300Hz(5배)" h={172} />{([[30, 100, 4], [210, 20, 20]] as const).map(([x, c, l]) => <g key={x}>{([[x, c, "콘덴서", "#DCE4EB"], [x + 64, l, "코일", AMP]] as const).map(([q, v, n, f]) => <g key={n}><rect x={q} y={140 - v} width={52} height={v} fill={f} stroke={INK} strokeWidth={1.5} /><T x={q + 26} y={134 - v} b>{v}</T><T x={q + 26} y={160}>{n}</T></g>)}</g>)}</>,
  },
  // ── 충전전류
  "cc-line": {
    h: 156, alt: "긴 전선과 땅 사이에 콘덴서가 줄지어 있고, 끝은 열려 있는데도 보내는 쪽에서 전류가 흐른다",
    caption: "끝이 열려 있어도 줄줄이 달린 콘덴서를 채우는 전류가 흐릅니다.",
    body: <><Soil y={126} h={30} /><Ring x={34} y={84} r={20} f="#FBF1E6" s={13}>전원</Ring><L p={[34, 64, 34, 36, 318, 36]} w={3} /><L p={[34, 104, 34, 126]} />{[110, 180, 250].map((x) => <g key={x}><L p={[x, 36, x, 76]} /><L p={[x - 16, 76, x + 16, 76]} w={4} c={BLUE} /><L p={[x - 16, 86, x + 16, 86]} w={4} c={BLUE} /><L p={[x, 86, x, 126]} /><A p={[x + 10, 42, x + 10, 70]} c={RED} w={2} /></g>)}<A p={[42, 36, 98, 36]} c={RED} w={5} /><T x={66} y={24} c={RED} b>충전전류</T><circle cx={322} cy={36} r={4} fill={PAPER} stroke={INK} strokeWidth={2} /><T x={322} y={62}>열림</T><T x={322} y={146} s={13}>땅</T></>,
  },
  "cc-rise": {
    h: 176, alt: "짐이 많으면 끝으로 갈수록 전압이 내려가고, 짐이 없으면 끝으로 갈수록 올라간다",
    caption: "짐이 없을 때 받는 쪽이 더 높아지는 것이 페란티 현상입니다.",
    body: <><Axes x={50} y={146} w={290} h={134} xl="전선을 따라간 거리" yl="전압" /><L p={[50, 82, 310, 82]} d c={SOFT} /><C at={(t) => [50 + 260 * t, 82 - 34 * (1 - (1 - t) ** 2)]} a={0} b={1} c={RED} w={3.5} /><C at={(t) => [50 + 260 * t, 82 + 32 * t]} a={0} b={1} c={BLUE} w={3} /><Dot x={50} y={82} r={5} /><T x={240} y={36} c={RED} b>짐이 없을 때</T><T x={200} y={126} c={BLUE} b>짐이 많을 때</T><T x={44} y={86} a="end" s={13}>보냄</T></>,
  },
}
