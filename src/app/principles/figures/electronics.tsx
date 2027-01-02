import { A, AMP, Axes, BLUE, Box, C, Coil, Diode, Dot, GREEN, INK, L, LINE, PAPER, path, RED, RUST, SOFT, T } from "@/app/components/draw"
import { Compare, Halves, Plot, type Figs } from "./kit"

const S = (t: number) => Math.sin(t)
/** 색칠한 산: a~b(라디안) 구간 |sin| 아래. x0 = 0 일 때의 자리, k = 라디안당 픽셀 */
const Hill = ({ x0, y, k, h, a, b, f = "#F6D3A8" }: { x0: number; y: number; k: number; h: number; a: number; b: number; f?: string }) =>
  <path d={`${path((t) => [x0 + k * t, y - h * Math.abs(S(t))], a, b, 40)}L${x0 + k * b} ${y}L${x0 + k * a} ${y}Z`} fill={f} />

export const ELECTRONICS_FIGS: Figs = {
  // ── SCR
  "sl-loop": {
    h: 176, alt: "SCR 안의 두 트랜지스터가 서로 전류를 주어 켜진 상태를 이어 간다. 게이트는 처음에만 민다",
    caption: "게이트가 한 번 밀면 둘이 서로를 켜 줍니다.",
    body: <><rect x={110} y={10} width={200} height={156} rx={8} fill={PAPER} stroke={LINE} strokeWidth={2} strokeDasharray="6 4" /><Box x={130} y={26} w={72} h={44} f={AMP}>위쪽</Box><Box x={218} y={106} w={72} h={44} f={AMP}>아래쪽</Box><path d="M204 40Q262 40 262 100" fill="none" stroke={RED} strokeWidth={4} /><path d="M254 92l8 13l8 -13z" fill={RED} /><path d="M216 136Q158 136 158 76" fill="none" stroke={RED} strokeWidth={4} /><path d="M150 84l8 -13l8 13z" fill={RED} /><T x={210} y={94} c={RED} b>서로 켜 줌</T><A p={[40, 122, 100, 122]} c={GREEN} w={4} /><T x={56} y={108} c={GREEN} b>게이트</T><T x={56} y={146} s={13} c={GREEN}>처음 한 번</T></>,
  },
  "sl-time": {
    h: 196, alt: "게이트 신호는 잠깐 나왔다 사라지지만 전류는 계속 흐르고, 전류가 유지전류 아래로 내려가면 꺼진다",
    caption: "신호가 끝나도 전류는 이어지고, 유지전류 아래로 내려가야 꺼집니다.",
    body: <><T x={20} y={24} a="start" c={GREEN} b>게이트 신호</T><L p={[20, 62, 70, 62, 70, 34, 92, 34, 92, 62, 346, 62]} c={GREEN} w={3} /><T x={20} y={92} a="start" c={RUST} b>흐르는 전류</T><L p={[20, 172, 70, 172, 78, 106, 200, 106, 292, 158, 292, 172, 346, 172]} c={RUST} w={3.5} /><L p={[60, 158, 346, 158]} d c={RED} /><T x={346} y={150} a="end" c={RED} b>유지전류</T><T x={292} y={190} s={13} b>꺼짐</T><T x={70} y={190} s={13} b>켜짐</T></>,
  },
  // ── 정류 평균
  "ra-level": {
    h: 212, alt: "전파정류는 산이 이어져 평균이 꼭대기의 64퍼센트, 반파정류는 산이 하나 걸러 있어 32퍼센트",
    caption: "가로선이 평평하게 고른 높이입니다.",
    body: <>{([[92, 0.6366, "두 쪽 다: 198V", [0, 1, 2, 3]], [192, 0.3183, "한쪽만: 99V", [0, 2]]] as const).map(([y, m, t, hs]) => <g key={y}>{hs.map((i) => <Hill key={i} x0={20} y={y} k={20} h={66} a={i * Math.PI} b={(i + 1) * Math.PI} />)}<L p={[20, y, 280, y]} c={SOFT} w={1.5} />{hs.map((i) => <C key={i} at={(u) => [20 + 20 * u, y - 66 * Math.abs(S(u))]} a={i * Math.PI} b={(i + 1) * Math.PI} c={RUST} />)}<L p={[20, y - 66 * m, 272, y - 66 * m]} c={BLUE} w={3} /><T x={276} y={y - 66 * m - 8} a="start" s={13} c={BLUE} b>{t.split(": ")[0]}</T><T x={280} y={y - 66 * m + 12} a="start" c={BLUE} b>{t.split(": ")[1]}</T></g>)}<T x={150} y={16} s={13} c={SOFT}>꼭대기 311V</T></>,
  },
  "ra-tap": {
    h: 166, alt: "중간탭 변압기. 2차 전체는 200볼트이지만 가운데에서 한쪽 끝까지는 100볼트이고, 위아래 다이오드가 번갈아 쓴다",
    caption: "위쪽 반과 아래쪽 반을 번갈아 씁니다. 한 번에 쓰는 것은 100V입니다.",
    body: <><Coil x={40} y={40} n={6} r={7} v c={INK} /><L p={[62, 36, 62, 128]} w={3} /><L p={[68, 36, 68, 128]} w={3} /><Coil x={92} y={26} n={4} r={7} v flip c={RUST} w={3} /><Coil x={92} y={82} n={4} r={7} v flip c={BLUE} w={3} /><L p={[92, 26, 300, 26, 300, 54]} /><L p={[92, 138, 240, 138, 240, 26]} /><L p={[92, 82, 300, 82]} /><Diode x={180} y={26} /><Diode x={180} y={138} /><Dot x={240} y={26} /><Dot x={92} y={82} /><Box x={276} y={54} w={48} h={28} f={AMP}>부하</Box><T x={126} y={58} a="start" c={RUST} b>100V</T><T x={126} y={116} a="start" c={BLUE} b>100V</T><T x={270} y={118} a="start" s={13}>합은 200V</T></>,
  },
  // ── 위상제어
  "ph-cut": {
    h: 206, alt: "점호각 0도, 60도, 90도일 때 산의 앞부분이 잘리고 남은 넓이",
    caption: "색칠한 넓이가 남은 전압입니다. 늦게 켤수록 작아집니다.",
    body: <>{([[0, 58, "바로 켬", "100%"], [60, 124, "60°에 켬", "75%"], [90, 190, "90°에 켬", "50%"]] as const).map(([d, y, n, p]) => { const a = (d * Math.PI) / 180; return <g key={d}>{[0, 1].map((i) => <g key={i}><Hill x0={96} y={y} k={28} h={44} a={i * Math.PI + a} b={(i + 1) * Math.PI} f={AMP} /><C at={(u) => [96 + 28 * u, y - 44 * Math.abs(S(u))]} a={i * Math.PI} b={(i + 1) * Math.PI} c={SOFT} w={1.5} d /></g>)}<L p={[92, y, 282, y]} c={SOFT} w={1.5} /><T x={14} y={y - 14} a="start" b>{n}</T><T x={294} y={y - 14} a="start" c={RUST} b>{p}</T></g> })}</>,
  },
  "ph-ratio": {
    h: 180, alt: "점호각 0도에서 100퍼센트, 90도에서 50퍼센트, 180도에서 0퍼센트로 내려가는 곡선",
    caption: "가운데에서 가파르고 양 끝에서는 천천히 바뀝니다.",
    body: <><Axes x={50} y={146} w={290} h={134} xl="점호각 α" yl="남은 비율" /><C at={(t) => [50 + 250 * t, 146 - 55 * (1 + Math.cos(Math.PI * t))]} a={0} b={1} c={RUST} w={3.5} />{([[60, 0.75, "75%"], [90, 0.5, "50%"], [120, 0.25, "25%"]] as const).map(([d, v, t]) => { const x = 50 + (250 * d) / 180, y = 146 - 110 * v; return <g key={d}><L p={[x, 146, x, y]} d /><Dot x={x} y={y} r={5} /><T x={x + 10} y={y - 4} a="start" b>{t}</T><T x={x} y={164} s={13}>{d}°</T></g> })}</>,
  },
  // ── 맥동
  "rp-waves": {
    h: 218, alt: "단상 전파는 골이 바닥까지 파이고, 3상 반파는 절반까지, 3상 전파는 꼭대기 가까이에서만 출렁인다",
    caption: "같은 시간 동안의 모양입니다. 산이 많을수록 골이 얕습니다.",
    body: <>{([[2, 66, "단상 전파"], [3, 138, "3상 반파"], [6, 210, "3상 전파"]] as const).map(([p, y, n]) => <g key={p}><T x={14} y={y - 26} a="start" b>{n}</T><T x={14} y={y - 8} a="start" s={13}>산 {p}개</T><L p={[100, y, 346, y]} c={SOFT} w={1.5} /><Plot x={100} y={y} w={240} f={(t) => { const w = (2 * Math.PI) / p, g = (((t * 4 * Math.PI) % w) + w) % w - w / 2; return 52 * Math.cos(g) }} c={RUST} lw={3} /></g>)}</>,
  },
  // ── 3상 정류
  "tp-top": {
    h: 196, alt: "여섯 개의 선간전압 곡선 가운데 그때그때 가장 높은 부분만 굵게 이어져 311볼트와 269볼트 사이를 오간다",
    caption: "가는 선이 선간전압들, 굵은 선이 나온 전압입니다.",
    body: <><L p={[20, 166, 290, 166]} c={SOFT} w={1.5} />{[-2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const c = 20 + i * 45 + 22.5; return <C key={i} at={(u) => [c + u, 166 - 140 * Math.cos((u / 45) * (Math.PI / 3))]} a={Math.max(-67, 20 - c)} b={Math.max(Math.max(-67, 20 - c), Math.min(67, 290 - c))} c={LINE} w={1.5} /> })}<Plot x={20} y={166} w={270} f={(t) => 140 * Math.cos(((((t * 6) % 1) + 1) % 1 - 0.5) * (Math.PI / 3))} c={RUST} lw={4} /><L p={[20, 166 - 133.7, 290, 166 - 133.7]} c={BLUE} w={2} /><T x={296} y={22} a="start" s={13} c={RUST} b>311V</T><T x={296} y={40} a="start" c={BLUE} b>297V</T><T x={296} y={60} a="start" s={13} c={RUST} b>269V</T><T x={155} y={186} s={13} c={SOFT}>한 주기에 산 6개</T></>,
  },
  "tp-bars": {
    h: 102, alt: "같은 220볼트 3상에서 전파는 297볼트, 반파는 149볼트",
    caption: "같은 3상 220V(상전압 127V)에서 나오는 직류입니다.",
    body: <Compare rows={[["3상 전파: 1.35 × 220", 297, "297V"], ["3상 반파: 1.17 × 127", 148.6, "149V"]]} />,
  },
  // ── 초퍼
  "dv-buck": {
    h: 146, alt: "48볼트를 켰다 껐다 하는 네모파. 켜진 시간이 4분의 1이라 평균은 12볼트",
    caption: "켠 시간이 4분의 1이면 평균도 4분의 1입니다.",
    body: <><L p={[30, 120, 300, 120]} c={SOFT} w={1.5} />{[0, 1, 2].map((i) => <rect key={i} x={40 + i * 84} y={30} width={21} height={90} fill={AMP} stroke={INK} strokeWidth={1.5} />)}<L p={[30, 97.5, 300, 97.5]} c={BLUE} w={3} /><T x={72} y={40} a="start" b>48V</T><T x={306} y={102} a="start" c={BLUE} b>12V</T><T x={50} y={138} s={13}>켬</T><T x={92} y={138} s={13} c={SOFT}>끔</T></>,
  },
  "dv-boost": {
    h: 196, alt: "위는 스위치를 켜서 코일에 전류를 모으고, 아래는 스위치를 꺼서 건전지 12볼트에 코일 12볼트가 보태져 24볼트가 부하로 간다",
    caption: "끄는 순간 코일이 건전지처럼 한 줄로 힘을 보탭니다.",
    body: <><T x={14} y={30} a="start" b>켬</T><Box x={50} y={16} w={60} h={30} f="#FBF1E6">12V</Box><L p={[110, 31, 140, 31]} /><Coil x={140} y={31} n={5} r={7} c={RUST} w={3} /><L p={[210, 31, 240, 31, 240, 70, 80, 70, 80, 46]} c={RED} w={3} /><T x={175} y={58} c={RUST} b>모은다</T><T x={252} y={56} a="start" s={13} c={RED} b>스위치가 이어짐</T>
      <L p={[10, 88, 350, 88]} c={LINE} w={1} /><T x={14} y={126} a="start" b>끔</T><Box x={50} y={112} w={60} h={30} f="#FBF1E6">12V</Box><L p={[110, 127, 140, 127]} /><Coil x={140} y={127} n={5} r={7} c={RUST} w={3} /><T x={175} y={112} c={RUST} b>+12V</T><L p={[210, 127, 228, 127]} /><Diode x={238} y={127} /><L p={[246, 127, 300, 127, 300, 136]} /><Box x={270} y={136} w={60} h={30} f={AMP}>24V</Box><L p={[300, 166, 300, 184, 80, 184, 80, 142]} /><T x={180} y={164} s={13}>12 + 12 = 24</T></>,
  },
  // ── 끌 수 있는 소자
  "to-pull": {
    h: 166, alt: "GTO의 게이트에 플러스 전류를 넣으면 켜지고, 마이너스로 뽑아내면 꺼진다",
    caption: "켤 때는 밀어 넣고, 끌 때는 뽑아냅니다.",
    body: <><Halves l="켤 때" r="끌 때" h={166} />{([[110, 0], [290, 1]] as const).map(([x, off]) => <g key={x}><Box x={x - 24} y={56} w={48} h={56} f={off ? PAPER : AMP}>GTO</Box><A p={[x, 28, x, 54]} c={off ? LINE : RUST} w={5} /><A p={[x, 114, x, 142]} c={off ? LINE : RUST} w={5} /><A p={off ? [x - 28, 96, x - 84, 96] : [x - 84, 96, x - 28, 96]} c={off ? BLUE : GREEN} w={4} /><T x={x - 58} y={84} c={off ? BLUE : GREEN} b>{off ? "− 뽑음" : "+ 넣음"}</T><T x={x - 56} y={118} s={13}>게이트</T><T x={x} y={160} b c={off ? SOFT : RUST}>{off ? "멈춤" : "흐름"}</T></g>)}</>,
  },
  "to-chart": {
    h: 196, alt: "SCR은 신호가 끝나도 켜져 있고, GTO는 마이너스 신호에 꺼지고, IGBT는 신호가 있는 동안만 켜진다",
    caption: "색칠한 띠가 켜져 있는 시간입니다.",
    body: <>{([["SCR", 250, [[90, 14, GREEN]]], ["GTO", 130, [[90, 14, GREEN], [220, 14, BLUE]]], ["IGBT", 130, [[90, 130, GREEN]]]] as const).map(([n, w, sig], i) => { const y = 22 + i * 60; return <g key={n}><T x={16} y={y + 20} a="start" b>{n}</T><rect x={90} y={y + 16} width={w} height={18} fill={AMP} stroke={INK} strokeWidth={1.5} /><L p={[80, y + 8, 346, y + 8]} c={LINE} w={1} />{sig.map(([x, sw, c]) => <rect key={x} x={x} y={c === BLUE ? y + 8 : y - 6} width={sw} height={c === BLUE ? 8 : 14} fill={c} />)}<T x={w > 200 ? 300 : 232} y={y + 50} s={13} a={w > 200 ? "end" : "start"}>{["신호가 끝나도 켜짐", "− 신호에 꺼짐", "신호가 끝나면 꺼짐"][i]}</T></g> })}</>,
  },
  // ── MOSFET
  "mg-channel": {
    h: 190, alt: "게이트 아래 절연막 건너편에 전자가 모여 소스와 드레인 사이에 길이 생긴 MOSFET 단면",
    caption: "초록 막을 건너가지 않고도 전자(파랑)를 끌어모읍니다.",
    body: <><rect x={40} y={70} width={280} height={84} fill="#F1E6D2" stroke={INK} strokeWidth={2} /><rect x={54} y={70} width={70} height={36} fill="#DCE4EB" stroke={INK} strokeWidth={1.5} /><rect x={236} y={70} width={70} height={36} fill="#DCE4EB" stroke={INK} strokeWidth={1.5} /><T x={89} y={93} b>소스</T><T x={271} y={93} b>드레인</T><rect x={118} y={58} width={124} height={12} fill="#BFD8BF" stroke={GREEN} strokeWidth={1.5} /><rect x={124} y={30} width={112} height={28} fill={AMP} stroke={INK} strokeWidth={2} /><T x={180} y={50} b>게이트 (+)</T>{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={132 + i * 12} cy={79} r={5} fill={BLUE} />)}<T x={250} y={56} a="start" s={13} c={GREEN} b>절연막</T><A p={[130, 96, 230, 96]} c={BLUE} w={2.5} /><T x={180} y={120} c={BLUE} b>전자가 모여 길이 됨</T><T x={180} y={144} s={13} c={SOFT}>몸통</T><T x={180} y={178} s={13}>게이트로 흐르는 전류는 거의 0</T></>,
  },
  "mg-who": {
    h: 142, alt: "전압으로 켜는 소자는 MOSFET과 IGBT, 전류로 켜는 소자는 BJT, SCR, GTO",
    caption: "켜는 방법으로 나눈 것입니다.",
    body: <><Halves l="전압만 건다" r="전류를 흘린다" h={142} /><Box x={34} y={36} w={112} h={34} f="#CFE3CF">MOSFET</Box><Box x={34} y={82} w={112} h={34} f="#CFE3CF">IGBT</Box><Box x={214} y={30} w={112} h={28} f="#F6E1CA">BJT</Box><Box x={214} y={66} w={112} h={28} f="#F6E1CA">SCR</Box><Box x={214} y={102} w={112} h={28} f="#F6E1CA">GTO</Box></>,
  },
  // ── 배리스터
  "va-curve": {
    h: 180, alt: "전압이 낮을 때는 전류가 거의 없다가 정해진 전압을 넘으면 전류가 급히 늘어나는 곡선",
    caption: "정해진 전압까지는 막고, 넘으면 쏟아 냅니다.",
    body: <><Axes x={50} y={146} w={290} h={134} xl="걸린 전압" yl="흐르는 전류" /><C at={(v) => [50 + 200 * v, 146 - 110 * Math.pow(v, 22)]} a={0} b={1} n={120} c={RUST} w={3.5} /><L p={[232, 146, 232, 20]} d c={RED} /><T x={140} y={132} b>거의 흐르지 않음</T><T x={262} y={70} a="start" c={RUST} b>쏟아짐</T><T x={220} y={164} c={RED} s={13} b>정해진 전압</T></>,
  },
  "va-parallel": {
    h: 156, alt: "전원과 기기 사이에 배리스터가 나란히 이어져, 서지 전류가 배리스터로 흐른다",
    caption: "기기와 나란히 달아 서지가 옆길로 가게 합니다.",
    body: <><L p={[20, 30, 290, 30, 290, 58]} /><L p={[20, 132, 290, 132, 290, 104]} /><L p={[170, 30, 170, 58]} /><L p={[170, 104, 170, 132]} /><Dot x={170} y={30} /><Dot x={170} y={132} /><Box x={130} y={58} w={80} h={46} f={AMP}>배리스터</Box><Box x={250} y={58} w={80} h={46} f="#CFE3CF">기기</Box><A p={[30, 30, 150, 30]} c={RED} w={6} /><T x={70} y={54} c={RED} b>번개 서지</T><A p={[186, 34, 186, 56]} c={RED} w={4} /><A p={[186, 106, 186, 130]} c={RED} w={4} /><T x={254} y={22} s={13} c={GREEN} b>안전</T></>,
  },
}
