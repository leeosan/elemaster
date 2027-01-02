import { A, AMP, Axes, BLUE, Box, C, Coil, Dot, GREEN, INK, L, LINE, PAPER, RED, Res, Ring, RUST, SOFT, T } from "@/app/components/draw"
import { Arc, Compare, Halves, Motor, Plot, SPIN, Turn, type Figs } from "./kit"

export const MACHINE_FIGS: Figs = {
  "slip-ask": {
    h: 150, alt: "전동기 단면. 바깥에서 자기장이 1분에 1800번 돌고 안쪽에 회전자가 있다. 회전자의 속도는 물음표",
    caption: "바깥의 주황이 도는 자기장, 안쪽 원이 회전자입니다.",
    body: <><Motor x={100} y={75} /><A p={[228, 40, 140, 28]} c={RUST} /><T x={234} y={37} a="start" c={RUST} b>자기장</T><T x={234} y={56} a="start" c={RUST}>1분에 1800번</T>
      <A p={[228, 104, 126, 84]} /><T x={234} y={102} a="start" b>회전자</T><T x={234} y={121} a="start">1분에 ? 번</T></>,
  },
  "slip-why": {
    h: 212, alt: "왼쪽은 자기장과 회전자가 같은 속도로 돌아 힘이 없다. 오른쪽은 회전자가 늦어 자기장이 앞질러 지나가며 힘이 생긴다",
    caption: "눈에 보이게 차이를 크게 그렸습니다. 실제로는 몇 %만 늦습니다.",
    body: <><style>{SPIN}</style><T x={90} y={18} b>속도가 같으면</T><Motor x={90} y={92} field={4} rotor={4} /><T x={90} y={178}>앞질러 가지 않음</T><T x={90} y={200} c={RED} b>전기 없음, 힘 없음</T>
      <L p={[180, 10, 180, 204]} c={LINE} w={1} /><T x={270} y={18} b>조금 늦으면</T><Motor x={270} y={92} field={4} rotor={5} lag={50} /><T x={270} y={178}>자기장이 앞질러 감</T><T x={270} y={200} c={GREEN} b>전기가 생겨 힘이 남</T></>,
  },
  "slip-bar": {
    h: 132, alt: "자기장 1800을 나타내는 긴 막대와, 그보다 90 짧은 회전자 1710 막대",
    caption: "막대 길이는 실제 비율대로 그렸습니다.",
    body: <><T x={20} y={20} a="start" b>자기장 1800</T><rect x={20} y={28} width={320} height={22} fill={AMP} stroke={INK} strokeWidth={1.5} />
      <T x={20} y={76} a="start" b>회전자 1710</T><rect x={20} y={84} width={304} height={22} fill="#E3D6BF" stroke={INK} strokeWidth={1.5} /><rect x={324} y={84} width={16} height={22} fill="none" stroke={RED} strokeWidth={2} strokeDasharray="4 3" />
      <T x={340} y={125} a="end" c={RED} b>늦은 만큼 90 = 5%</T></>,
  },
  "slip-poles": {
    h: 196, alt: "전기가 한 번 되풀이될 때 2극의 자기장은 한 바퀴, 4극의 자기장은 반 바퀴 돈다",
    caption: "전기가 한 번 되풀이되는 동안 자기장이 도는 거리입니다.",
    body: <>{([[90, 2, 360, "한 바퀴", "60Hz면 1분에 3600번"], [270, 4, 180, "반 바퀴", "60Hz면 1분에 1800번"]] as const).map(([x, n, deg, t, s]) => <g key={n}><T x={x} y={18} b>{n}극</T><circle cx={x} cy={88} r={54} fill={PAPER} stroke={LINE} strokeWidth={2} />
      {Array.from({ length: n }, (_, i) => { const g = (i * 2 * Math.PI) / n, px = x + 40 * Math.sin(g), py = 88 - 40 * Math.cos(g); return <g key={i}><circle cx={px} cy={py} r={11} fill={i % 2 ? "#DCE4EB" : "#F6E1CA"} stroke={i % 2 ? BLUE : RUST} strokeWidth={1.5} /><T x={px} y={py + 5} s={13} c={i % 2 ? BLUE : RUST} b>{i % 2 ? "S" : "N"}</T></g> })}
      <Arc x={x} y={88} r={20} deg={deg === 360 ? 345 : 180} /><T x={x} y={166} c={RUST} b>{t}</T><T x={x} y={187}>{s}</T></g>)}<L p={[180, 10, 180, 190]} c={LINE} w={1} /></>,
  },
  "slip-load": {
    h: 168, alt: "짐이 가벼울 때 회전자는 1770으로 30 늦고, 무거울 때는 1710으로 90 늦다",
    caption: "자기장이 1800번 돌 때의 보기입니다. 무거우면 더 늦습니다.",
    body: <>{([["짐이 가벼울 때", 1770, 20], ["짐이 무거울 때", 1710, 96]] as const).map(([t, n, y]) => { const w = (320 * n) / 1800; return <g key={n}><T x={20} y={y} a="start" b>{t}</T><T x={340} y={y} a="end">1분에 {n}번</T><rect x={20} y={y + 8} width={w} height={22} fill="#E3D6BF" stroke={INK} strokeWidth={1.5} /><rect x={20 + w} y={y + 8} width={320 - w} height={22} fill={RED} /><T x={340} y={y + 49} a="end" c={RED} b>늦은 만큼 {1800 - n}</T></g> })}</>,
  },
  // ── 2차 입력과 동손
  "rl-flow": {
    h: 166, alt: "전력이 고정자에서 회전자로 10 건너가고 그중 9.5는 축을 돌리는 일, 0.5는 열이 된다",
    caption: "같은 힘으로 밀었지만 5% 느리게 돈 만큼 열로 빠집니다.",
    body: <><Box x={12} y={50} w={78} h={44} f={AMP}>자기장</Box><T x={51} y={114} s={13}>속도 100</T><polygon points="92,56 172,56 172,88 92,88" fill="#F6E1CA" /><A p={[94, 72, 170, 72]} c={RUST} w={4} /><T x={132} y={46} c={RUST} b>10kW</T>
      <Box x={174} y={50} w={78} h={44} f="#FBF1E6">회전자</Box><T x={213} y={114} s={13}>속도 95</T><A p={[254, 64, 304, 64]} c={GREEN} w={4} /><T x={332} y={60} c={GREEN} b>일</T><T x={332} y={78} c={GREEN} b>9.5</T><A p={[254, 86, 300, 128]} c={RED} w={2} /><T x={330} y={132} c={RED} b>열 0.5</T><T x={51} y={144} s={13} c={SOFT}>미는 힘은</T><T x={51} y={160} s={13} c={SOFT}>서로 같다</T></>,
  },
  "rl-bar": {
    h: 110, alt: "받은 전력 1을 나타내는 막대가 일 0.95와 열 0.05로 나뉜다",
    caption: "슬립이 5%일 때의 실제 비율입니다.",
    body: <><T x={20} y={24} a="start" b>받은 전력 1</T><rect x={20} y={36} width={304} height={30} fill="#CFE3CF" stroke={INK} strokeWidth={1.5} /><rect x={324} y={36} width={16} height={30} fill={RED} stroke={INK} strokeWidth={1.5} /><T x={172} y={57} b>일 1 − s = 0.95</T><T x={340} y={88} a="end" c={RED} b>열 s = 0.05</T></>,
  },
  // ── 기동
  "st-stairs": {
    h: 152, alt: "델타로 기동할 때 150암페어, 코일 전류가 줄어 87암페어, 전선 전류까지 줄어 50암페어로 내려가는 막대",
    caption: "150A를 √3으로 나누고, 또 √3으로 나누면 50A입니다.",
    body: <Compare rows={[["Δ로 기동할 때", 150, "150A"], ["코일의 전류가 줄고", 86.6, "87A"], ["전선이 나르는 몫도 줄면 (Y)", 50, "50A"]]} />,
  },
  "st-rotor": {
    h: 186, alt: "왼쪽 농형 회전자는 막대가 고리로 막혀 있고, 오른쪽 권선형 회전자는 코일 끝이 밖으로 나와 저항에 이어진다",
    caption: "권선형만 회전자의 전기 길이 밖으로 나와 있습니다.",
    body: <><Halves l="농형" r="권선형" h={186} /><rect x={36} y={50} width={108} height={74} fill="#FBF1E6" stroke={LINE} strokeWidth={2} />{[60, 78, 96, 114].map((y) => <L key={y} p={[36, y, 144, y]} w={4} c={RUST} />)}<L p={[36, 48, 36, 126]} w={7} /><L p={[144, 48, 144, 126]} w={7} /><T x={90} y={150}>양 끝이 막힘</T><T x={90} y={172} b>전압을 낮춘다</T>
      <rect x={196} y={50} width={66} height={74} fill="#FBF1E6" stroke={LINE} strokeWidth={2} />{[64, 87, 110].map((y) => <g key={y}><Coil x={204} y={y} n={4} r={6} c={RUST} w={2.5} /><L p={[252, y, 288, y]} /><circle cx={272} cy={y} r={4} fill={PAPER} stroke={INK} strokeWidth={2} /><Res x={288} y={y} w={40} /></g>)}<L p={[328, 64, 340, 64, 340, 110, 328, 110]} /><L p={[328, 87, 340, 87]} /><T x={308} y={46} b>저항</T><T x={270} y={150}>끝이 밖으로 나옴</T><T x={270} y={172} b>저항을 넣는다</T></>,
  },
  // ── 토크
  "tq-gear": {
    h: 176, alt: "작은 톱니는 빠르고 약하게, 맞물린 두 배 큰 톱니는 느리고 세게 돈다",
    caption: "큰 바퀴는 절반 속도로 돌지만 비트는 힘은 2배입니다.",
    body: <><style>{SPIN}</style>{([[96, 82, 30, 3, 1], [188, 82, 60, 6, -1]] as const).map(([x, y, r, sec, dir]) => <g key={r} transform={dir < 0 ? `translate(${2 * x} 0) scale(-1 1)` : undefined}><g transform={`translate(${x} ${y})`}><g className="pr-spin" style={{ animationDuration: `${sec}s`, transformOrigin: "0 0" }}>
        {Array.from({ length: r / 3 }, (_, i) => <rect key={i} x={-4} y={-r - 5} width={8} height={10} fill={r > 30 ? AMP : "#DCE4EB"} stroke={INK} strokeWidth={1.5} transform={`rotate(${(i * 1080) / r})`} />)}<circle r={r - 2} fill={r > 30 ? AMP : "#DCE4EB"} stroke={INK} strokeWidth={2} /><line x1={0} y1={0} x2={0} y2={-r + 8} stroke={INK} strokeWidth={4} /><circle r={5} fill={INK} /></g></g></g>)}
      <T x={60} y={30} b>1분에 3000번</T><T x={60} y={140}>힘 1</T><T x={264} y={64} a="start" b>1500번</T><T x={264} y={86} a="start" c={RUST} b>힘 2</T><T x={188} y={170} s={13} c={SOFT}>속도 × 힘은 어느 쪽이나 같다</T></>,
  },
  "tq-bars": {
    h: 102, alt: "3킬로와트 전동기의 토크. 1500rpm은 19.1뉴턴미터, 3000rpm은 9.55뉴턴미터",
    caption: "9.55 × 3000 ÷ 1500 = 19.1, 속도가 2배면 토크는 절반입니다.",
    body: <Compare rows={[["3kW, 1분에 1500번", 19.1, "19.1N·m"], ["3kW, 1분에 3000번", 9.55, "9.55N·m"]]} />,
  },
  // ── 비례추이
  "ps-shift": {
    h: 200, alt: "저항을 두 배로 하면 토크 곡선의 꼭대기가 높이는 그대로인 채 출발 쪽으로 밀린다",
    caption: "왼쪽 끝이 출발할 때입니다. 저항을 2배로 하면 출발하는 힘이 커집니다.",
    body: <><Axes x={40} y={160} w={304} h={148} xl="속도 →" yl="힘" /><C at={(s) => [330 - 290 * s, 160 - 220 / (s / 0.2 + 0.2 / s)]} a={1} b={0.002} n={160} c={BLUE} w={3} /><C at={(s) => [330 - 290 * s, 160 - 220 / (s / 0.4 + 0.4 / s)]} a={1} b={0.002} n={160} c={RUST} w={3} /><L p={[150, 50, 300, 50]} d c={SOFT} /><Dot x={40} y={117.7} c={BLUE} r={5} /><Dot x={40} y={84.1} c={RUST} r={5} /><A p={[266, 38, 220, 38]} w={2} /><T x={243} y={26} b>밀린다</T><T x={130} y={56} c={RUST} a="end" b>저항 2배</T><T x={150} y={130} c={BLUE} b>원래</T><T x={40} y={180} b>출발</T></>,
  },
  "ps-over": {
    h: 180, alt: "저항을 아주 많이 넣은 곡선은 꼭대기가 출발점 밖으로 나가 출발하는 힘이 작다",
    caption: "꼭대기가 출발점에 올 때가 가장 셉니다. 지나치면 도로 줄어듭니다.",
    body: <><Axes x={40} y={150} w={304} h={138} xl="속도 →" yl="힘" />{([[1, RUST, 120, 50, "알맞게", 3], [4, RED, 200, 142, "너무 많이", 3]] as const).map(([m, c, tx, ty, t, w]) => <g key={m}><C at={(s) => [330 - 290 * s, 150 - 200 / (s / m + m / s)]} a={1} b={0.002} n={120} c={c} w={w} /><Dot x={40} y={150 - 200 / (1 / m + m)} c={c} r={5} />{m === 1 && <T x={tx + 40} y={ty - 8} c={c} b>{t}</T>}</g>)}<T x={92} y={130} c={RED} b>너무 많이</T><T x={40} y={170} b>출발</T></>,
  },
  // ── 전압과 토크
  "vt-square": {
    h: 184, alt: "한 변이 1인 정사각형 안에 한 변이 0.8인 정사각형. 넓이가 64퍼센트",
    caption: "가로도 세로도 80%면 넓이는 64%입니다.",
    body: <><rect x={110} y={14} width={140} height={140} fill={PAPER} stroke={SOFT} strokeWidth={2} strokeDasharray="5 4" /><rect x={110} y={42} width={112} height={112} fill={AMP} stroke={INK} strokeWidth={2} /><T x={166} y={95} s={18} b>힘 64%</T><T x={166} y={174} b>자기장 80%</T><T x={102} y={92} a="end" b>회전자</T><T x={102} y={111} a="end" b>전류 80%</T><T x={258} y={36} a="start" c={SOFT}>원래 100%</T></>,
  },
  // ── 권수비
  "tr-core": {
    h: 180, alt: "철심에 왼쪽은 여러 번, 오른쪽은 적게 감긴 변압기. 전압은 높고 전류는 작은 쪽에서 전압은 낮고 전류는 큰 쪽으로 간다",
    caption: "6600V × 1A와 220V × 30A는 같은 전력입니다.",
    body: <><path d="M100 30h160v120h-160zM136 62h88v56h-88z" fillRule="evenodd" fill="#E3D6BF" stroke={INK} strokeWidth={2} />{[66, 76, 86, 96, 106, 116].map((y) => <L key={y} p={[94, y, 142, y - 4]} c={RUST} w={4} />)}{[84, 100].map((y) => <L key={y} p={[218, y, 266, y - 4]} c={BLUE} w={7} />)}<L p={[94, 66, 60, 66]} c={RUST} /><L p={[94, 116, 60, 116]} c={RUST} /><L p={[266, 80, 300, 80]} c={BLUE} w={4} /><L p={[266, 96, 300, 96]} c={BLUE} w={4} />
      <T x={48} y={34} c={RUST} b>많이 감음</T><T x={46} y={88} c={RUST} b>6600V</T><T x={46} y={107} c={RUST} b>1A</T><T x={314} y={34} c={BLUE} b>적게 감음</T><T x={320} y={126} c={BLUE} b>220V</T><T x={320} y={145} c={BLUE} b>30A</T><T x={180} y={172} s={13} c={SOFT}>그림의 감은 횟수는 줄여서 그렸습니다</T></>,
  },
  "tr-see": {
    h: 150, alt: "권수비 10인 변압기의 2차에 1옴을 달면 1차에서는 100옴으로 보인다",
    caption: "전압은 10배, 전류는 10분의 1이니 저항은 100배로 보입니다.",
    body: <><L p={[40, 40, 146, 40]} /><L p={[40, 110, 146, 110]} /><Coil x={146} y={40} n={5} r={7} v c={RUST} /><L p={[168, 36, 168, 114]} w={3} /><L p={[174, 36, 174, 114]} w={3} /><Coil x={196} y={54} n={3} r={7} v flip c={BLUE} /><L p={[196, 54, 280, 54, 280, 62]} /><L p={[196, 96, 280, 96, 280, 88]} /><Box x={256} y={62} w={48} h={26} f={AMP}>1Ω</Box><T x={92} y={28} c={RUST} b>100V, 1A</T><T x={238} y={40} c={BLUE} b>10V</T><T x={238} y={116} c={BLUE} b>10A</T><T x={86} y={80} c={RUST} b>100Ω</T><T x={86} y={140}>이쪽에서 보면</T></>,
  },
  // ── 최대 효율
  "me-loss": {
    h: 184, alt: "짐이 늘어도 그대로인 철손 선과 제곱으로 늘어나는 동손 곡선이 짐 50퍼센트에서 만난다",
    caption: "철손 1, 전부하 동손 4인 변압기입니다. 짐이 절반일 때 둘이 같아집니다.",
    body: <><Axes x={40} y={150} w={300} h={138} xl="짐(부하)" yl="손실" /><L p={[40, 120, 300, 120]} c={BLUE} w={3} /><Plot x={40} y={150} w={260} f={(t) => 120 * t * t} c={RUST} lw={3} /><L p={[170, 120, 170, 150]} d /><Dot x={170} y={120} r={5} /><T x={170} y={168} b>50%</T><T x={304} y={125} a="start" c={BLUE} b>철손</T><T x={304} y={34} a="start" c={RUST} b>동손</T></>,
  },
  "me-valley": {
    h: 190, alt: "전력 1만큼 보낼 때의 손실. 철손 몫은 내려가고 동손 몫은 올라가며 합은 둘이 만나는 곳에서 가장 낮다",
    caption: "검은 선이 합입니다. 두 선이 만나는 곳이 골짜기의 바닥입니다.",
    body: <><Axes x={40} y={160} w={300} h={148} xl="짐(부하)" /><T x={48} y={16} a="start" c={SOFT} s={13}>보낸 전력 1만큼의 손실</T><C at={(m) => [40 + 250 * m, 160 - 15 / m]} a={0.13} b={1.04} c={BLUE} w={2.5} /><C at={(m) => [40 + 250 * m, 160 - 60 * m]} a={0} b={1.04} c={RUST} w={2.5} /><C at={(m) => [40 + 250 * m, 160 - 15 / m - 60 * m]} a={0.13} b={1.04} c={INK} w={3.5} /><L p={[165, 160, 165, 100]} d /><Dot x={165} y={100} r={6} c={GREEN} /><T x={165} y={88} c={GREEN} b>가장 알뜰</T><T x={306} y={150} a="start" c={BLUE} b>철손 몫</T><T x={306} y={104} a="start" c={RUST} b>동손 몫</T></>,
  },
  // ── 무부하·단락시험
  "tt-two": {
    h: 216, alt: "왼쪽은 2차를 열고 정격전압을 건 무부하시험, 오른쪽은 2차를 붙이고 낮은 전압을 건 단락시험",
    caption: "뜨거워지는 곳을 주황으로 칠했습니다.",
    body: <><Halves l="2차를 열어 둠" r="2차를 붙임" h={216} />{([[0, AMP, "#FBF1E6"], [180, "#FBF1E6", AMP]] as const).map(([o, core, coil]) => <g key={o}><path d={`M${o + 50} 52h80v84h-80zM${o + 70} 72h40v44h-40z`} fillRule="evenodd" fill={core} stroke={INK} strokeWidth={2} /><rect x={o + 44} y={76} width={32} height={36} fill={coil} stroke={INK} strokeWidth={2} /><rect x={o + 104} y={76} width={32} height={36} fill={coil} stroke={INK} strokeWidth={2} /><L p={[o + 44, 82, o + 16, 82]} /><L p={[o + 44, 106, o + 16, 106]} /><L p={o ? [o + 136, 82, o + 162, 82, o + 162, 106, o + 136, 106] : [136, 82, 156, 82]} w={o ? 4 : 2} c={o ? RUST : INK} />{!o && <L p={[136, 106, 156, 106]} />}</g>)}
      <T x={90} y={44} s={13}>철심만 일한다</T><T x={270} y={44} s={13}>코일만 일한다</T><T x={90} y={162}>전압 100%</T><T x={90} y={182}>전류 거의 0</T><T x={90} y={206} c={RUST} b>철손</T><T x={270} y={162}>전압 몇 %</T><T x={270} y={182}>전류 100%</T><T x={270} y={206} c={RUST} b>동손</T></>,
  },
  // ── 전압변동률
  "vr-vector": {
    h: 180, alt: "2차 전압에 저항 몫과 리액턴스 몫을 직각으로 더한 그림. 전압 방향의 길이만 늘어난 만큼이 된다",
    caption: "눈에 보이게 크게 그렸습니다. 비스듬한 몫 가운데 옆으로 뻗은 길이만 셉니다.",
    body: <><A p={[20, 130, 220, 130]} w={4} /><T x={120} y={120} b>밖으로 나온 전압</T><A p={[220, 130, 252, 154]} c={BLUE} w={3} /><T x={222} y={164} a="end" c={BLUE} b>저항 몫</T><A p={[252, 154, 306, 82]} c={RUST} w={3} /><T x={286} y={128} a="start" c={RUST} b>리액턴스 몫</T><L p={[306, 82, 306, 40]} d /><L p={[220, 130, 220, 40]} d /><A p={[220, 48, 306, 48]} c={GREEN} w={3} both /><T x={263} y={34} c={GREEN} b>내려가는 전압</T></>,
  },
  // ── 병렬운전
  "pt-share": {
    h: 166, alt: "90킬로볼트암페어가 두 변압기로 갈라져 4퍼센트 쪽에 50, 5퍼센트 쪽에 40이 간다",
    caption: "4% 쪽은 벌써 가득 찼고, 5% 쪽은 10이 남았습니다.",
    body: <><L p={[20, 84, 90, 84]} /><L p={[90, 42, 90, 126]} /><L p={[90, 42, 270, 42, 270, 126, 90, 126]} /><L p={[270, 84, 340, 84]} /><Box x={130} y={22} w={100} h={40} f={AMP}>50kVA, 4%</Box><Box x={130} y={106} w={100} h={40} f="#FBF1E6">50kVA, 5%</Box><A p={[24, 84, 82, 84]} c={RUST} w={6} /><T x={50} y={68} c={RUST} b>90</T><A p={[94, 42, 126, 42]} c={RUST} w={4} /><T x={106} y={28} c={RUST} b>50</T><A p={[94, 126, 126, 126]} c={RUST} w={3} /><T x={106} y={150} c={RUST} b>40</T><T x={242} y={34} a="start" c={RED} b>가득 참</T><T x={180} y={90} s={13}>전압이 같다</T></>,
  },
  "pt-angle": {
    h: 166, alt: "크기가 같은 두 전압 화살표가 30도 벌어져 끝과 끝 사이에 차이 전압이 생긴다",
    caption: "크기가 같아도 30° 밀리면 그 차이가 두 변압기 사이로 전류를 돌립니다.",
    body: <><A p={[50, 140, 210, 140]} c={INK} w={4} /><A p={[50, 140, 188.6, 60]} c={BLUE} w={4} /><L p={[210, 138, 190, 62]} c={RED} w={3} d /><C at={(t) => [50 + 56 * Math.cos(t), 140 - 56 * Math.sin(t)]} a={0} b={Math.PI / 6} c={SOFT} w={2} /><T x={126} y={130} b>30°</T><T x={218} y={145} a="start" b>Y-Y의 전압</T><T x={194} y={50} a="start" c={BLUE} b>Δ-Y의 전압</T><T x={210} y={100} a="start" c={RED} b>차이 = 도는 전류</T></>,
  },
  // ── V결선
  "vc-two": {
    h: 192, alt: "델타에서는 전선 하나에 변압기 두 대가 이어지고, 브이에서는 바깥 전선에 한 대만 이어진다",
    caption: "굵은 선이 전선에 전류를 대는 변압기입니다.",
    body: <><Halves l="세 대(Δ)" r="두 대(V)" h={192} /><L p={[90, 46, 42, 130]} w={9} c={AMP} /><L p={[42, 130, 138, 130]} w={9} c={AMP} /><L p={[90, 46, 138, 130]} w={6} c={LINE} /><Dot x={90} y={46} /><Dot x={138} y={130} /><L p={[42, 130, 12, 130]} w={4} c={RUST} /><Dot x={42} y={130} r={6} c={RUST} /><T x={90} y={158}>두 대가 보탬</T><T x={90} y={180} c={RUST} b>전선에 1.73</T>
      <L p={[270, 46, 222, 130]} w={9} c={AMP} /><L p={[270, 46, 318, 130]} w={6} c={LINE} /><L p={[222, 130, 318, 130]} d c={SOFT} w={1.5} /><Dot x={270} y={46} /><Dot x={318} y={130} /><L p={[222, 130, 192, 130]} w={4} c={RUST} /><Dot x={222} y={130} r={6} c={RUST} /><T x={270} y={158}>한 대뿐</T><T x={270} y={180} c={RUST} b>전선에 1</T></>,
  },
  "vc-bars": {
    h: 152, alt: "한 대의 용량을 1이라 할 때 델타 3, 두 대의 용량 합 2, 브이 결선 출력 1.73",
    caption: "한 대의 용량을 1로 놓았습니다.",
    body: <Compare rows={[["세 대 Δ의 출력", 3, "3"], ["남은 두 대의 용량 합", 2, "2", "#E3D6BF"], ["두 대 V의 출력", 1.732, "1.73"]]} />,
  },
  // ── 직류기 기전력
  "de-cut": {
    h: 160, alt: "N극에서 S극으로 가는 자기장 선을 도체가 옆으로 지나가며 자른다",
    caption: "도체(동그라미)가 자기장 선을 지나갈 때마다 전압이 생깁니다.",
    body: <><rect x={80} y={8} width={150} height={32} fill="#F6E1CA" stroke={RUST} strokeWidth={2} /><T x={155} y={30} s={16} c={RUST} b>N</T><rect x={80} y={120} width={150} height={32} fill="#DCE4EB" stroke={BLUE} strokeWidth={2} /><T x={155} y={142} s={16} c={BLUE} b>S</T>{[95, 115, 135, 155, 175, 195, 215].map((x) => <A key={x} p={[x, 42, x, 118]} c={SOFT} w={1.5} />)}<circle cx={48} cy={80} r={11} fill={AMP} stroke={INK} strokeWidth={2} /><A p={[64, 80, 246, 80]} c={RED} w={4} /><T x={256} y={76} a="start" c={RED} b>빨리 지날수록</T><T x={256} y={96} a="start" c={RED} b>전압이 높다</T></>,
  },
  "de-wind": {
    h: 186, alt: "도체 12개를 파권은 6개씩 두 줄, 중권은 2개씩 여섯 줄로 잇는다",
    caption: "6극기에서 도체 12개를 나눈 모양입니다. 한 개에 1V라면 파권은 6V, 중권은 2V입니다.",
    body: <><Halves l="파권: 두 줄" r="중권: 여섯 줄(6극)" h={186} />{[0, 1].map((r) => <g key={r}><L p={[14, 70 + r * 44, 166, 70 + r * 44]} />{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={32 + i * 23} cy={70 + r * 44} r={8} fill={AMP} stroke={INK} strokeWidth={1.5} />)}</g>)}<L p={[14, 70, 14, 114]} /><L p={[166, 70, 166, 114]} />
      {[0, 1, 2, 3, 4, 5].map((r) => <g key={r}><L p={[222, 36 + r * 22, 318, 36 + r * 22]} />{[0, 1].map((i) => <circle key={i} cx={252 + i * 36} cy={36 + r * 22} r={7} fill={AMP} stroke={INK} strokeWidth={1.5} />)}</g>)}<L p={[222, 36, 222, 146]} /><L p={[318, 36, 318, 146]} /><T x={90} y={174} c={RUST} b>전압이 높다</T><T x={270} y={174} c={RUST} b>전류를 많이 낸다</T></>,
  },
  // ── 전기자 반작용
  "ip-tilt": {
    h: 200, alt: "왼쪽은 짐이 없어 자기장이 곧고, 오른쪽은 짐을 걸어 자기장이 비스듬히 기울고 중성축도 기울었다",
    caption: "점선이 전압이 0인 자리(중성축)입니다. 발전기에서는 도는 방향으로 기웁니다.",
    body: <><Halves l="짐이 없을 때" r="짐을 걸었을 때" h={200} />{([[90, 0], [270, 22]] as const).map(([x, g]) => <g key={x}><rect x={x - 82} y={70} width={26} height={60} fill="#F6E1CA" stroke={RUST} strokeWidth={2} /><T x={x - 69} y={105} c={RUST} b>N</T><rect x={x + 56} y={70} width={26} height={60} fill="#DCE4EB" stroke={BLUE} strokeWidth={2} /><T x={x + 69} y={105} c={BLUE} b>S</T><circle cx={x} cy={100} r={44} fill={PAPER} stroke={INK} strokeWidth={2} /><g transform={`rotate(${g} ${x} 100)`}>{[82, 100, 118].map((y) => <A key={y} p={[x - 38, y, x + 38, y]} c={RUST} w={2.5} />)}<L p={[x, 42, x, 158]} d c={RED} w={3} /></g></g>)}
      <A p={[300, 48, 318, 60]} w={2.5} /><T x={90} y={182}>가운데에서 바꾼다</T><T x={270} y={182} c={RED} b>자리가 옮겨 간다</T></>,
  },
  "ip-where": {
    h: 216, alt: "직류기 단면. 위아래에 주자극이 있고 그 얼굴의 홈에 보상권선, 주자극 사이 좌우에 보극이 있다",
    caption: "보상권선은 주자석의 얼굴에, 보극은 주자석 사이에 있습니다.",
    body: <><circle cx={150} cy={108} r={48} fill="#FBF1E6" stroke={INK} strokeWidth={2} /><T x={150} y={113} b>전기자</T>
      <path d="M110 8h80v22q-40 12 -80 0z" fill="#F6E1CA" stroke={INK} strokeWidth={2} /><path d="M110 208h80v-22q-40 -12 -80 0z" fill="#DCE4EB" stroke={INK} strokeWidth={2} /><path d="M104 30q46 30 92 0l8 14q-54 30 -108 0z" fill="#F6E1CA" stroke={INK} strokeWidth={2} /><path d="M104 186q46 -30 92 0l8 -14q-54 -30 -108 0z" fill="#DCE4EB" stroke={INK} strokeWidth={2} />
      {[[122, 47], [141, 52], [159, 52], [178, 47], [122, 169], [141, 164], [159, 164], [178, 169]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={5} fill={GREEN} />)}
      <rect x={60} y={94} width={36} height={28} fill={AMP} stroke={INK} strokeWidth={2} /><rect x={204} y={94} width={36} height={28} fill={AMP} stroke={INK} strokeWidth={2} /><T x={222} y={24} a="start" b>주자극</T><T x={222} y={58} a="start" c={GREEN} b>보상권선(초록)</T><T x={250} y={113} a="start" c={RUST} b>보극(주황)</T></>,
  },
  // ── 직류 속도제어
  "ds-balance": {
    h: 152, alt: "자석이 100일 때 속도 1000에서, 자석이 80일 때 속도 1250에서 역기전력이 같아진다",
    caption: "넓이(자석 × 속도)가 역기전력입니다. 두 네모의 넓이는 같습니다.",
    body: <><Halves l="자석 100%" r="자석 80%" h={152} /><rect x={40} y={50} width={100} height={60} fill={AMP} stroke={INK} strokeWidth={2} /><T x={90} y={85} b>역기전력</T><T x={90} y={132}>속도 1000</T><rect x={207} y={62} width={125} height={48} fill={AMP} stroke={INK} strokeWidth={2} /><T x={270} y={91} b>역기전력</T><T x={270} y={132} c={RUST} b>속도 1250</T></>,
  },
  // ── 직권전동기
  "sm-series": {
    h: 138, alt: "전원에서 나온 전류가 자석 코일과 회전자를 차례로 지나는 회로",
    caption: "한 전류가 자석과 회전자를 모두 지납니다.",
    body: <><L p={[50, 54, 50, 34, 120, 34]} /><Coil x={120} y={34} n={6} r={7} c={RUST} w={3} /><L p={[204, 34, 300, 34, 300, 56]} /><L p={[300, 104, 300, 122, 50, 122, 50, 94]} /><Box x={22} y={54} w={56} h={40} f="#FBF1E6">전원</Box><Ring x={300} y={80} r={24} f={AMP} s={18}>M</Ring><T x={162} y={60} c={RUST} b>자석 코일</T><T x={266} y={85} a="end" b>회전자</T><A p={[60, 34, 104, 34]} c={RED} w={4} /><A p={[216, 34, 262, 34]} c={RED} w={4} /><T x={238} y={22} c={RED} b>같은 전류</T></>,
  },
  "sm-curve": {
    h: 180, alt: "속도가 오를수록 힘이 제곱에 반비례해 줄어드는 곡선. 속도 1일 때 힘 1, 속도 0.5일 때 힘 4",
    caption: "출발할 때 힘이 가장 셉니다. 그래서 전동차와 크레인에 맞습니다.",
    body: <><Axes x={44} y={150} w={296} h={138} xl="속도" yl="힘" /><C at={(n) => [44 + 130 * n, 150 - 30 / (n * n)]} a={0.48} b={2.1} n={120} c={RUST} w={3} /><L p={[109, 150, 109, 30]} d /><L p={[174, 150, 174, 120]} d /><Dot x={109} y={30} r={5} /><Dot x={174} y={120} r={5} /><T x={120} y={36} a="start" b>속도 절반, 힘 4배</T><T x={184} y={116} a="start" b>속도 1, 힘 1</T></>,
  },
  // ── 만능 전동기
  "um-flip": {
    h: 196, alt: "왼쪽은 N극 아래 전류가 앞으로 나오고, 오른쪽은 극이 S로 바뀌고 전류도 뒤로 들어간다. 미는 방향은 같다",
    caption: "⊙는 앞으로 나오는 전류, ⊗는 뒤로 들어가는 전류입니다.",
    body: <><Halves l="전류가 +일 때" r="전류가 −일 때" h={196} />{([[90, "N", "S", 0], [270, "S", "N", 1]] as const).map(([x, a, b, k]) => <g key={x}><rect x={x - 46} y={30} width={92} height={28} fill={k ? "#DCE4EB" : "#F6E1CA"} stroke={k ? BLUE : RUST} strokeWidth={2} /><T x={x} y={50} s={16} c={k ? BLUE : RUST} b>{a}</T><rect x={x - 46} y={132} width={92} height={28} fill={k ? "#F6E1CA" : "#DCE4EB"} stroke={k ? RUST : BLUE} strokeWidth={2} /><T x={x} y={152} s={16} c={k ? RUST : BLUE} b>{b}</T>
      <A p={k ? [x - 34, 130, x - 34, 60] : [x - 34, 60, x - 34, 130]} c={SOFT} w={1.5} /><A p={k ? [x + 40, 130, x + 40, 60] : [x + 40, 60, x + 40, 130]} c={SOFT} w={1.5} /><circle cx={x - 6} cy={95} r={12} fill={AMP} stroke={INK} strokeWidth={2} />{k ? <><L p={[x - 13, 88, x + 1, 102]} /><L p={[x + 1, 88, x - 13, 102]} /></> : <Dot x={x - 6} y={95} r={4} />}<A p={[x + 10, 95, x + 62, 95]} c={GREEN} w={5} /></g>)}<T x={90} y={184} c={GREEN} b>오른쪽으로 민다</T><T x={270} y={184} c={GREEN} b>똑같이 오른쪽</T></>,
  },
  "um-pf": {
    h: 176, alt: "느릴 때는 역기전력이 작아 전압과 전류가 많이 어긋나고, 빠를 때는 역기전력이 커서 덜 어긋난다",
    caption: "세로(리액턴스의 몫)는 같고 가로(역기전력의 몫)만 길어져 각도가 줄어듭니다.",
    body: <><Halves l="느릴 때" r="빠를 때" h={176} />{([[24, 70, "역률 낮음"], [196, 140, "역률 높음"]] as const).map(([x, w, t]) => <g key={x}><A p={[x, 120, x + w, 120]} c={GREEN} w={4} /><A p={[x + w, 120, x + w, 58]} c={BLUE} w={3} /><A p={[x, 120, x + w, 58]} c={RUST} w={3} /><T x={x === 24 ? 90 : 270} y={164} b>{t}</T></g>)}<T x={59} y={141} s={13} c={GREEN} b>역기전력</T><T x={266} y={141} s={13} c={GREEN} b>역기전력</T><T x={102} y={94} a="start" s={13} c={BLUE} b>리액턴스</T><T x={48} y={74} a="middle" s={13} c={RUST} b>전압</T><T x={250} y={76} s={13} c={RUST} b>전압</T></>,
  },
  // ── 제동
  "br-three": {
    h: 196, alt: "세 가지 제동. 발전제동은 전기를 저항으로, 회생제동은 전원으로 보내고, 역상제동은 전원이 거꾸로 민다",
    caption: "화살표는 전기가 가는 방향입니다.",
    body: <>{([["발전제동", "저항", "열로 버린다", RED, 1], ["회생제동", "전원", "돌려준다", GREEN, 1], ["역상제동", "전원", "거꾸로 민다", RUST, 0]] as const).map(([n, to, t, c, out], i) => { const y = 34 + i * 62; return <g key={n}><T x={16} y={y + 5} a="start" b>{n}</T><Ring x={122} y={y} r={22} f={AMP} s={18}>M</Ring><A p={out ? [150, y, 206, y] : [206, y, 150, y]} c={c} w={5} /><Box x={212} y={y - 17} w={50} h={34} f="#FBF1E6">{to}</Box><T x={270} y={y + 5} a="start" c={c} b>{t}</T></g> })}</>,
  },
  "br-slip": {
    h: 168, alt: "회전자는 오른쪽으로 1710번, 자기장은 왼쪽으로 1800번. 둘의 차이는 3510번",
    caption: "3510 ÷ 1800 = 1.95. 자기장이 거꾸로라 차이가 더해집니다.",
    body: <><L p={[180, 20, 180, 118]} d c={SOFT} /><A p={[180, 44, 332, 44]} c={INK} w={6} /><T x={256} y={30} b>회전자 1710</T><A p={[180, 90, 20, 90]} c={RUST} w={6} /><T x={100} y={76} c={RUST} b>자기장 1800</T><A p={[20, 126, 332, 126]} c={RED} w={2.5} both /><T x={176} y={150} c={RED} b>차이 3510</T></>,
  },
  // ── 동기조상기
  "sc-balance": {
    h: 206, alt: "필요한 자기장의 양은 같다. 계자가 모자라면 전원이 채우고, 딱 맞으면 그대로, 넘치면 전원이 지운다",
    caption: "점선이 전원 전압이 정한, 있어야 할 자기장입니다.",
    body: <><L p={[240, 18, 240, 194]} d c={INK} /><T x={240} y={14} s={13} b>필요한 양</T>{([["모자람", 130, "뒤진 전류", BLUE], ["딱 맞음", 200, "역률 1", GREEN], ["넘침", 260, "앞선 전류", RUST]] as const).map(([n, w, r, c], i) => { const y = 42 + i * 60; return <g key={n}><T x={40} y={y - 4} a="start" b>{n}</T><rect x={40} y={y + 4} width={w} height={22} fill={AMP} stroke={INK} strokeWidth={1.5} />{w !== 200 && <rect x={Math.min(40 + w, 240)} y={y + 4} width={Math.abs(200 - w)} height={22} fill={w < 200 ? "#DCE4EB" : "#F8E4E0"} stroke={c} strokeWidth={2} strokeDasharray="4 3" />}<T x={110} y={y + 20} s={13}>직류 자석</T><T x={348} y={w > 200 ? y - 4 : y + 20} a="end" c={c} b>{r}</T></g> })}<T x={205} y={62} s={13} c={BLUE} b>전원 몫</T><T x={270} y={182} s={13} c={RUST} b>지운다</T></>,
  },
  "sc-v": {
    h: 196, alt: "계자전류에 따른 전기자전류의 V자 곡선. 바닥이 역률 1, 왼쪽은 뒤진 전류, 오른쪽은 앞선 전류",
    caption: "짐이 커지면 V자가 통째로 위로 올라갑니다.",
    body: <><Axes x={44} y={160} w={300} h={148} xl="계자전류" yl="전기자전류" /><C at={(t) => [180 + t, 160 - Math.hypot(40, t * 1.05)]} a={-105} b={105} c={RUST} w={3} /><C at={(t) => [190 + t, 160 - Math.hypot(76, t * 1.05)]} a={-100} b={100} c={LINE} w={2.5} /><Dot x={180} y={120} r={5} c={GREEN} /><T x={180} y={142} c={GREEN} b>역률 1</T><T x={98} y={138} a="middle" c={BLUE} b>코일처럼</T><T x={268} y={138} c={RUST} b>콘덴서처럼</T><T x={190} y={72} s={13} c={SOFT}>짐이 클 때</T><T x={44} y={182} a="start" s={13}>모자람</T></>,
  },
  // ── 단락비
  "sr-inside": {
    h: 136, alt: "발전기 안에 전압을 만드는 곳과 동기임피던스가 한 줄로 있고, 바깥 단자를 붙였다",
    caption: "밖을 붙여도 안에 막는 것이 남아 있습니다.",
    body: <><rect x={20} y={12} width={210} height={112} rx={8} fill="#FBF1E6" stroke={LINE} strokeWidth={2} strokeDasharray="6 4" /><T x={100} y={114} s={13} c={SOFT}>발전기 안</T><L p={[64, 46, 64, 34, 110, 34]} /><Box x={110} y={20} w={104} h={28} f={AMP}>동기임피던스</Box><L p={[214, 34, 300, 34, 300, 96, 64, 96, 64, 86]} /><Ring x={64} y={66} r={20} f={PAPER} s={18}>G</Ring><L p={[300, 34, 300, 96]} w={6} c={RED} /><T x={308} y={70} a="start" c={RED} b>붙임</T><A p={[238, 34, 284, 34]} c={RUST} w={4} /></>,
  },
  "sr-test": {
    h: 206, alt: "계자전류에 따른 전압 곡선과 단락전류 직선. 80암페어에서 정격전류, 120암페어에서 정격전압에 이른다",
    caption: "계자전류 120A에서 단락전류는 정격의 1.5배입니다. 이것이 단락비입니다.",
    body: <><Axes x={44} y={170} w={300} h={160} xl="계자전류" /><L p={[44, 70, 324, 70]} d c={SOFT} /><T x={340} y={64} a="end" s={13} c={SOFT}>정격(100%)</T><C at={(i) => [44 + 1.5 * i, 170 - 138.9 * (i / 120) / (1 + 0.389 * (i / 120) ** 2)]} a={0} b={142} c={BLUE} w={3} /><L p={[44, 170, 236, 10]} c={RUST} w={3} /><L p={[164, 70, 164, 170]} d /><L p={[224, 20, 224, 170]} d /><Dot x={164} y={70} r={5} c={RUST} /><Dot x={224} y={70} r={5} c={BLUE} /><Dot x={224} y={20} r={5} c={RUST} /><T x={164} y={188} b>80A</T><T x={224} y={188} b>120A</T><T x={234} y={26} a="start" c={RUST} b>1.5배</T><T x={120} y={60} a="end" c={RUST} b>단락전류</T><T x={270} y={96} c={BLUE} b>전압</T></>,
  },
  // ── 단절권
  "sp-wave": {
    h: 216, alt: "한 극 안에 산과 골이 다섯 개인 제5고조파. 폭이 한 극인 코일은 두 변의 높이가 반대, 5분의 4인 코일은 두 변의 높이가 같다",
    caption: "제5고조파입니다. 폭이 5분의 4면 두 변의 전압이 같아 서로 지워집니다.",
    body: <>{([[56, 300, "폭이 한 극: 반대라서 빼면 커진다", RED], [164, 240, "폭이 5분의 4: 같아서 빼면 0", GREEN]] as const).map(([y, w, t, c]) => <g key={w}><T x={180} y={y - 38} c={c} b>{t}</T><L p={[20, y, 346, y]} c={SOFT} w={1.5} /><Plot x={20} y={y} w={320} f={(u) => 26 * Math.sin((u * 320 / 300) * 5 * Math.PI + Math.PI / 2)} c={BLUE} /><Dot x={20} y={y - 26} r={7} c={c} /><Dot x={20 + w} y={w === 300 ? y + 26 : y - 26} r={7} c={c} /><A p={[20, y + 38, 20 + w, y + 38]} c={c} w={2.5} both /></g>)}</>,
  },
  "sp-bars": {
    h: 102, alt: "폭을 0.8로 했을 때 기본파는 95퍼센트가 남고 제5고조파는 0퍼센트가 된다",
    caption: "폭 0.8일 때 남는 비율입니다. 기본파는 5%만 손해 봅니다.",
    body: <Compare rows={[["쓸 물결(기본파)", 95.1, "95%"], ["제5고조파", 0.01, "0%"]]} max={100} />,
  },
  // ── 단상 기동
  "sg-field": {
    h: 180, alt: "왼쪽은 한 줄 위에서 위아래로만 바뀌는 자기장, 오른쪽은 빙글빙글 도는 자기장",
    caption: "왼쪽은 늘었다 줄었다만 하고, 오른쪽은 돕니다.",
    body: <><style>{`${SPIN}@keyframes pr-beat{from{transform:scaleY(1)}to{transform:scaleY(-1)}}.pr-beat{animation:pr-beat 1.2s ease-in-out infinite alternate}@media (prefers-reduced-motion:reduce){.pr-beat{animation:none}}`}</style><Halves l="코일 한 벌" r="코일 두 벌" h={180} /><circle cx={90} cy={92} r={54} fill={PAPER} stroke={LINE} strokeWidth={2} /><g transform="translate(90 92)"><g className="pr-beat" style={{ transformOrigin: "0 0" }}><A p={[0, 0, 0, -48]} c={RUST} w={6} /></g></g><Dot x={90} y={92} r={5} /><circle cx={270} cy={92} r={54} fill={PAPER} stroke={LINE} strokeWidth={2} /><Turn x={270} y={92} sec={2.4}><A p={[0, 0, 0, -48]} c={RUST} w={6} /></Turn><Dot x={270} y={92} r={5} /><T x={90} y={170} c={RED} b>위아래로만</T><T x={270} y={170} c={GREEN} b>빙글빙글</T></>,
  },
  "sg-cap": {
    h: 176, alt: "전원에 주권선이 이어지고, 나란히 콘덴서와 기동권선이 한 줄로 이어진 회로",
    caption: "콘덴서는 기동권선 쪽에만 한 줄로 들어갑니다.",
    body: <><L p={[20, 30, 240, 30]} /><L p={[20, 150, 240, 150]} /><L p={[120, 30, 120, 62]} /><Coil x={120} y={62} n={4} r={7} v c={INK} w={3} /><L p={[120, 118, 120, 150]} /><L p={[240, 30, 240, 46]} /><L p={[222, 46, 258, 46]} w={4} c={RUST} /><L p={[222, 56, 258, 56]} w={4} c={RUST} /><L p={[240, 56, 240, 76]} /><Coil x={240} y={76} n={4} r={7} v c={RUST} w={3} /><L p={[240, 132, 240, 150]} /><T x={32} y={95} a="start" b>전원</T><T x={140} y={95} a="start" b>주권선</T><T x={266} y={56} a="start" c={RUST} b>콘덴서</T><T x={260} y={108} a="start" c={RUST} b>기동권선</T><T x={260} y={127} a="start" s={13} c={RUST}>먼저 꼭대기</T></>,
  },
}
