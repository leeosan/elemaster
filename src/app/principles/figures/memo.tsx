import { A, AMP, BLUE, Box, C, Dot, Earth, GREEN, INK, L, LINE, PAPER, RED, Ring, RUST, SOFT, T } from "@/app/components/draw"
import { Compare, Halves, Parts, type Figs } from "./kit"

const SKY = "#DCE4EB", SOIL = "#E3D6BF", HOT = "#F3B8A8", PALE = "#F6E2CB"
const Ground = ({ y, x = 10, w = 340 }: { y: number; x?: number; w?: number }) => <L p={[x, y, x + w, y]} w={3} c={SOFT} />
/** 전주: 밑동 (x,y), 키 h */
const Pole = ({ x, y, h }: { x: number; y: number; h: number }) => <g><L p={[x, y, x, y - h]} w={6} c={SOFT} /><L p={[x - 14, y - h + 8, x + 14, y - h + 8]} w={4} c={SOFT} /></g>
const House = ({ x, y, n }: { x: number; y: number; n?: string }) => <g><polygon points={`${x - 26},${y - 36} ${x},${y - 58} ${x + 26},${y - 36}`} fill={AMP} stroke={INK} strokeWidth={2} /><rect x={x - 21} y={y - 36} width={42} height={36} fill={PAPER} stroke={INK} strokeWidth={2} />{n && <T x={x} y={y - 12}>{n}</T>}</g>
/** 늘어진 전선 */
const Sag = ({ x1, y1, x2, y2, d = 12, c = INK, w = 2.5 }: { x1: number; y1: number; x2: number; y2: number; d?: number; c?: string; w?: number }) => <C at={(t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + 4 * d * t * (1 - t)]} a={0} b={1} n={30} c={c} w={w} />
/** 점 여럿(가루, 시료) */
const Dots = ({ at, c = SOFT, r = 2.5 }: { at: [number, number][]; c?: string; r?: number }) => <g>{at.map(([x, y], i) => <Dot key={i} x={x} y={y} r={r} c={c} />)}</g>
const Cells = ({ x, y, on }: { x: number; y: number; on: number[] }) => <g><rect x={x} y={y} width={44} height={44} rx={3} fill={on.length ? PALE : PAPER} stroke={INK} strokeWidth={2} />{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <Dot key={i} x={x + 10 + (i % 3) * 12} y={y + 10 + Math.floor(i / 3) * 12} r={4} c={on.includes(i) ? RUST : LINE} />)}</g>

export const MEMO_FIGS: Figs = {
  "me-joint": {
    h: 138, alt: "넓게 닿은 이음은 시원하고, 좁게 닿은 이음은 그 자리만 뜨겁다",
    caption: "좁게 닿은 오른쪽은 그 자리에서만 열이 납니다.",
    body: <><Halves l="넓게 닿음" r="좁게 닿음" h={138} /><rect x={16} y={56} width={84} height={14} fill={AMP} stroke={INK} strokeWidth={2} /><rect x={56} y={70} width={106} height={14} fill={AMP} stroke={INK} strokeWidth={2} /><rect x={50} y={50} width={56} height={40} rx={5} fill="none" stroke={BLUE} strokeWidth={3} /><T x={90} y={118} c={GREEN} b>시원하다</T>
      <circle cx={270} cy={70} r={24} fill={HOT} /><rect x={194} y={56} width={82} height={14} fill={AMP} stroke={INK} strokeWidth={2} /><rect x={264} y={70} width={82} height={14} fill={AMP} stroke={INK} strokeWidth={2} /><T x={270} y={118} c={RED} b>뜨겁다</T></>,
  },
  "me-neighbor": {
    h: 176, alt: "전주에서 첫 집으로 온 인입선이 둘째, 셋째 집으로 이어지고 처음 갈라진 곳에서 100미터까지만 갈 수 있다",
    caption: "앞쪽 전선일수록 여러 집의 전류가 모입니다. 굵기는 전류의 크기입니다.",
    body: <><Ground y={128} /><Pole x={30} y={128} h={100} /><House x={110} y={128} n="가" /><House x={210} y={128} n="나" /><House x={310} y={128} n="다" /><Sag x1={30} y1={38} x2={88} y2={92} d={5} c={RUST} w={7} /><Sag x1={131} y1={92} x2={189} y2={92} d={7} c={RUST} w={4.5} /><Sag x1={231} y1={92} x2={289} y2={92} d={7} c={RUST} w={2.5} /><T x={112} y={40} a="start" c={RUST} b>세 집의 전류</T><A p={[88, 146, 310, 146]} both /><T x={199} y={166} b>갈라진 곳에서 100m까지</T></>,
  },
  "me-cable": {
    h: 166, alt: "CV 케이블의 단면. 가운데 구리, 그 둘레에 가교폴리에틸렌 절연, 맨 바깥에 비닐 시스",
    caption: "안에서 밖으로 C, V의 차례입니다.",
    body: <><circle cx={96} cy={82} r={66} fill="#8A7B69" stroke={INK} strokeWidth={2} /><circle cx={96} cy={82} r={48} fill="#FDF3E3" stroke={INK} strokeWidth={2} /><circle cx={96} cy={82} r={24} fill={AMP} stroke={INK} strokeWidth={2} /><L p={[110, 82, 196, 40]} c={SOFT} w={1.5} /><T x={202} y={45} a="start">구리(도체)</T><L p={[132, 92, 196, 88]} c={SOFT} w={1.5} /><T x={202} y={93} a="start" c={RUST} b>C 가교폴리에틸렌</T><L p={[146, 112, 196, 134]} c={SOFT} w={1.5} /><T x={202} y={139} a="start" c={BLUE} b>V 비닐</T></>,
  },
  "me-withstand": {
    h: 186, alt: "사용전압을 1로 볼 때 7천 볼트 이하는 1.5배, 넘으면 1.25배, 다중접지는 0.92배의 전압을 건다",
    caption: "막대의 길이는 사용전압을 1로 본 비율입니다.",
    body: <><Compare y={22} gap={42} rows={[["사용전압", 1, "1", SKY], ["7,000V 이하", 1.5, "1.5배"], ["7,000V를 넘으면", 1.25, "1.25배"], ["다중접지식", 0.92, "0.92배", PALE]]} /></>,
  },
  "me-dust": {
    h: 156, alt: "틈이 있는 관은 안의 불꽃이 가루와 만나고, 나사를 깊이 물린 관은 만나지 못한다",
    caption: "틈이 없으면 불꽃과 가루가 만나지 못합니다.",
    body: <><Halves l="틈이 있다" r="나사 5턱으로 조임" h={156} />
      <Dots at={[[30, 40], [58, 34], [96, 42], [132, 36], [150, 46], [44, 112], [76, 120], [110, 110], [146, 118]]} /><rect x={14} y={64} width={70} height={28} fill={SKY} stroke={INK} strokeWidth={2} /><rect x={98} y={64} width={70} height={28} fill={SKY} stroke={INK} strokeWidth={2} /><circle cx={91} cy={78} r={15} fill={HOT} /><polygon points="91,62 95,74 107,78 95,82 91,94 87,82 75,78 87,74" fill={RED} /><T x={90} y={146} c={RED} b>폭발한다</T>
      <Dots at={[[206, 40], [236, 34], [280, 42], [318, 36], [340, 46], [216, 112], [252, 120], [296, 112], [334, 118]]} /><rect x={194} y={64} width={152} height={28} fill={SKY} stroke={INK} strokeWidth={2} /><rect x={246} y={58} width={48} height={40} fill={AMP} stroke={INK} strokeWidth={2} />{[0, 1, 2, 3, 4].map((i) => <L key={i} p={[252 + i * 8, 62, 257 + i * 8, 94]} w={1.5} />)}<T x={270} y={146} c={GREEN} b>막혔다</T></>,
  },
  "me-parts": {
    h: 170, alt: "유니온 커플링은 금속관 둘 사이의 너트만 돌려 잇고, 콤비네이션 커플링은 금속관과 주름진 가요전선관을 잇는다",
    caption: "위는 같은 금속관끼리, 아래는 종류가 다른 관끼리입니다.",
    body: <><rect x={20} y={34} width={124} height={22} fill={SKY} stroke={INK} strokeWidth={2} /><rect x={216} y={34} width={124} height={22} fill={SKY} stroke={INK} strokeWidth={2} /><rect x={140} y={28} width={80} height={34} rx={3} fill={AMP} stroke={INK} strokeWidth={2} /><L p={[166, 28, 166, 62]} w={1.5} /><L p={[194, 28, 194, 62]} w={1.5} /><T x={82} y={22} s={13} c={SOFT}>고정됨</T><T x={278} y={22} s={13} c={SOFT}>고정됨</T><T x={180} y={20} s={13} c={RUST} b>너트만 돈다</T><T x={180} y={80} b>유니온 커플링</T>
      <rect x={20} y={112} width={124} height={22} fill={SKY} stroke={INK} strokeWidth={2} /><C at={(t) => [212 + 126 * t, 112 + 2.5 * Math.cos(t * 75)]} a={0} b={1} n={180} c={INK} w={2} /><C at={(t) => [212 + 126 * t, 134 + 2.5 * Math.cos(t * 75)]} a={0} b={1} n={180} c={INK} w={2} /><rect x={140} y={106} width={76} height={34} rx={3} fill={AMP} stroke={INK} strokeWidth={2} /><T x={82} y={102} s={13} c={SOFT}>금속관</T><T x={276} y={102} s={13} c={SOFT}>가요전선관</T><T x={180} y={160} b>콤비네이션 커플링</T></>,
  },
  "me-arrester": {
    h: 176, alt: "벼락의 전압이 가공전선을 타고 오다가 변전소 입구와 지중 케이블로 바뀌는 자리의 피뢰기에서 땅으로 빠진다",
    caption: "전선이 들어오는 문마다 땅으로 내보내는 길을 둡니다.",
    body: <><Ground y={130} /><polygon points="176,6 162,30 174,30 166,48 190,24 177,24 186,6" fill={RED} /><L p={[70, 50, 300, 50]} w={3} /><A p={[150, 62, 100, 62]} c={RED} w={3} /><A p={[206, 62, 256, 62]} c={RED} w={3} /><Box x={10} y={38} w={60} h={92} f={SKY}>변전소</Box>
      <L p={[86, 50, 86, 78]} /><Box x={77} y={78} w={18} h={30} f={AMP} /><L p={[86, 108, 86, 134]} /><Earth x={86} y={134} /><L p={[272, 50, 272, 78]} /><Box x={263} y={78} w={18} h={30} f={AMP} /><L p={[272, 108, 272, 134]} /><Earth x={272} y={134} /><T x={179} y={98} c={RUST} b>피뢰기</T><A p={[150, 93, 100, 93]} c={RUST} w={1.5} /><A p={[208, 93, 258, 93]} c={RUST} w={1.5} />
      <L p={[300, 50, 300, 150, 350, 150]} w={5} c={BLUE} /><T x={326} y={170} c={BLUE} s={13}>지중 케이블</T></>,
  },
  "me-span": {
    h: 196, alt: "캡타이어 케이블은 1미터, 합성수지관은 1.5미터, 케이블은 2미터, 덕트는 3미터마다 받친다",
    caption: "6m 길이에 받치는 곳을 실제 비율로 그렸습니다. 무른 것일수록 촘촘합니다.",
    body: <>{([["캡타이어 케이블", 1, 3], ["합성수지관", 1.5, 2], ["케이블", 2, 1.2], ["금속덕트", 3, 0]] as const).map(([n, m, d], i) => <g key={n}><T x={20} y={20 + i * 46} a="start" b>{n}</T><T x={340} y={20 + i * 46} a="end" c={RUST} b>{m}m</T>{Array.from({ length: 6 / m }, (_, k) => <Sag key={k} x1={24 + k * m * 52} y1={33 + i * 46} x2={24 + (k + 1) * m * 52} y2={33 + i * 46} d={d} w={i === 3 ? 9 : 5} c={i === 3 ? BLUE : SOFT} />)}{Array.from({ length: 6 / m + 1 }, (_, k) => <polygon key={k} points={`${24 + k * m * 52},${37 + i * 46} ${18 + k * m * 52},${47 + i * 46} ${30 + k * m * 52},${47 + i * 46}`} fill={RUST} />)}</g>)}</>,
  },
  "me-pipe": {
    h: 172, alt: "드러낸 금속관 1밀리미터, 콘크리트에 묻은 금속관 1.2밀리미터, 합성수지관 2밀리미터의 두께 비교",
    caption: "두께의 비율은 실제와 같고, 보이도록 크게 키웠습니다.",
    body: <><rect x={126} y={22} width={108} height={108} fill={SOIL} />{([[0, 1], [40, 20], [80, 8], [20, 60], [90, 64], [60, 96], [8, 96]] as const).map(([a, b]) => <circle key={`${a}-${b}`} cx={134 + a} cy={28 + b} r={3} fill={SOFT} opacity={0.5} />)}{([[62, 5, SOFT, "드러냄", "1mm"], [180, 6, SOFT, "콘크리트에 묻음", "1.2mm"], [298, 10, AMP, "합성수지관", "2mm"]] as const).map(([x, w, c, n, t]) => <g key={x}><circle cx={x} cy={76} r={34 - w / 2} fill={PAPER} stroke={c} strokeWidth={w} /><circle cx={x} cy={76} r={34} fill="none" stroke={INK} strokeWidth={1} /><T x={x} y={81} c={RUST} b>{t}</T><T x={x} y={154} s={13}>{n}</T></g>)}<T x={62} y={18} s={13} c={SOFT}>금속관</T><T x={180} y={16} s={13} c={SOFT}>금속관</T></>,
  },
  "me-service": {
    h: 206, alt: "인입선의 높이. 육교 위 3미터, 보통 4미터, 도로 5미터, 철도 6.5미터",
    caption: "지나가는 것이 클수록 전선을 높이 겁니다. 높이는 실제 비율입니다.",
    body: <><Ground y={172} />{([[50, 3, "육교 위"], [136, 4, "보통"], [222, 5, "도로"], [308, 6.5, "철도"]] as const).map(([x, m, n]) => <g key={x}><L p={[x - 34, 172 - m * 22, x + 34, 172 - m * 22]} w={4} c={RUST} /><T x={x} y={163 - m * 22} c={RUST} b>{m}m</T><A p={[x + 30, 172, x + 30, 174 - m * 22]} both c={SOFT} w={1.5} /><T x={x} y={192} s={14}>{n}</T></g>)}
      {[46, 132].map((x) => <g key={x}><circle cx={x} cy={138} r={6} fill={BLUE} /><L p={[x, 144, x, 160]} w={5} c={BLUE} /><L p={[x, 158, x - 5, 171]} w={3} c={BLUE} /><L p={[x, 158, x + 5, 171]} w={3} c={BLUE} /></g>)}
      <rect x={192} y={100} width={34} height={62} fill={SKY} stroke={INK} strokeWidth={2} /><rect x={226} y={130} width={16} height={32} fill={AMP} stroke={INK} strokeWidth={2} /><Dot x={204} y={165} r={7} /><Dot x={232} y={165} r={7} /><rect x={280} y={72} width={48} height={90} rx={8} fill={GREEN} stroke={INK} strokeWidth={2} /><rect x={287} y={82} width={34} height={26} fill={PAPER} stroke={INK} strokeWidth={1.5} /><Dot x={292} y={165} r={7} /><Dot x={316} y={165} r={7} /></>,
  },
  "me-height": {
    h: 206, alt: "들판을 지나는 전선의 높이. 22.9킬로볼트 5미터, 154킬로볼트 6미터, 345킬로볼트 8.28미터, 765킬로볼트 13.32미터",
    caption: "높이는 실제 비율입니다. 160kV를 넘으면 10kV마다 0.12m씩 오릅니다.",
    body: <><Ground y={176} />{([[54, 5, "22.9kV"], [138, 6, "154kV"], [222, 8.28, "345kV"], [306, 13.32, "765kV"]] as const).map(([x, m, n], i) => <g key={x}><rect x={x - 17} y={176 - m * 11} width={34} height={m * 11} fill={i > 1 ? PALE : SKY} />{i > 1 && <L p={[x - 24, 110, x + 24, 110]} d c={SOFT} w={1.5} />}<L p={[x - 30, 176 - m * 11, x + 30, 176 - m * 11]} w={4} c={RUST} /><T x={x} y={168 - m * 11} c={RUST} b>{m}m</T><T x={x} y={196}>{n}</T></g>)}<T x={264} y={126} s={13} c={SOFT}>6m</T></>,
  },
  "me-extra": {
    h: 156, alt: "집 밖은 긴 전선 하나에 토막이 조금, 집 안은 여러 번 잘라 토막이 많다",
    caption: "자를 때마다 남는 토막(주황)이 생깁니다.",
    body: <><T x={20} y={22} a="start" b>집 밖: 길게 뻗는다</T><T x={340} y={22} a="end" c={RUST} b>5%</T><rect x={20} y={34} width={302} height={18} fill={SKY} stroke={INK} strokeWidth={1.5} /><rect x={325} y={34} width={15} height={18} fill={AMP} stroke={INK} strokeWidth={1.5} /><T x={20} y={88} a="start" b>집 안: 방마다 자른다</T><T x={340} y={88} a="end" c={RUST} b>10%</T>{[0, 1, 2, 3, 4].map((i) => <g key={i}><rect x={20 + i * 65} y={100} width={53} height={18} fill={SKY} stroke={INK} strokeWidth={1.5} /><rect x={74 + i * 65} y={100} width={5.3} height={18} fill={AMP} stroke={INK} strokeWidth={1.5} /></g>)}<T x={180} y={144} c={RUST}>남는 토막의 합만큼 더 삽니다</T></>,
  },
  "me-insulator": {
    h: 176, alt: "벽에 애자 둘을 세워 전선을 띄웠다. 벽과는 25밀리미터, 전선끼리는 60밀리미터",
    caption: "220V일 때입니다. 두 거리는 실제 비율로 그렸습니다.",
    body: <><rect x={30} y={136} width={300} height={26} fill={SOIL} stroke={INK} strokeWidth={1.5} /><T x={56} y={154} s={13}>벽</T>{[108, 252].map((x) => <g key={x}><path d={`M${x - 12} 136 L${x - 8} 92 Q${x} 82 ${x + 8} 92 L${x + 12} 136Z`} fill={PAPER} stroke={INK} strokeWidth={2} /><circle cx={x} cy={76} r={9} fill={AMP} stroke={INK} strokeWidth={2} /></g>)}<A p={[117, 64, 243, 64]} both c={RUST} /><L p={[108, 66, 108, 50]} c={SOFT} w={1} /><L p={[252, 66, 252, 50]} c={SOFT} w={1} /><T x={180} y={54} c={RUST} b>60mm 이상</T><A p={[280, 77, 280, 136]} both c={BLUE} /><L p={[262, 76, 290, 76]} c={SOFT} w={1} /><T x={290} y={112} a="start" c={BLUE} b>25mm</T></>,
  },
  "me-megger": {
    h: 156, alt: "낮은 전압에서는 얇아진 절연이 멀쩡해 보이고, 높은 전압에서는 전류가 샌다",
    caption: "얇아진 자리는 높은 전압에서만 드러납니다.",
    body: <><Halves l="낮은 전압" r="높은 전압" h={156} />{[0, 180].map((o) => <g key={o}><rect x={14 + o} y={36} width={152} height={18} fill={AMP} stroke={INK} strokeWidth={2} /><path d={`M${14 + o} 54H${166 + o}V90H${106 + o}L${96 + o} 64H${84 + o}L${74 + o} 90H${14 + o}Z`} fill={PALE} stroke={INK} strokeWidth={2} /><T x={38 + o} y={78} s={13}>절연</T><rect x={14 + o} y={102} width={152} height={12} fill={SOFT} /></g>)}<T x={90} y={142} c={SOFT} b>멀쩡해 보인다</T>{[262, 270, 278].map((x) => <A key={x} p={[x, 64, x, 102]} c={RED} w={2} />)}<T x={270} y={142} c={RED} b>샌다</T></>,
  },
  "me-guy": {
    h: 196, alt: "전선이 전주 꼭대기를 오른쪽으로 600의 힘으로 당기고, 비스듬한 지지선이 1000의 힘으로 왼쪽 아래로 당긴다",
    caption: "높이 12m, 밑변 9m일 때입니다. 옆으로 600을 만들려면 줄은 1,000으로 당겨야 합니다.",
    body: <><Ground y={168} /><L p={[190, 168, 190, 32]} w={8} c={SOFT} /><L p={[190, 34, 88, 168]} w={3} c={BLUE} /><A p={[190, 34, 298, 34]} c={RUST} w={4} /><T x={246} y={22} c={RUST} b>전선 600</T><A p={[186, 40, 124, 121]} c={BLUE} w={5} /><T x={124} y={84} a="end" c={BLUE} b>지지선 1,000</T><T x={204} y={110} a="start">12m</T><A p={[88, 180, 190, 180]} both c={SOFT} w={1.5} /><T x={206} y={186} a="start">9m</T></>,
  },
  "me-bury": {
    h: 196, alt: "바퀴의 무게가 땅속으로 내려가며 넓게 퍼진다. 얕은 케이블은 세게, 깊은 케이블은 약하게 눌린다",
    caption: "아래로 갈수록 같은 무게를 넓은 땅이 나눠 받습니다.",
    body: <><rect x={10} y={56} width={340} height={132} fill={SOIL} /><L p={[10, 56, 350, 56]} w={3} c={SOFT} /><circle cx={180} cy={32} r={22} fill={INK} /><circle cx={180} cy={32} r={9} fill={PAPER} /><polygon points="168,56 192,56 262,172 98,172" fill={AMP} opacity={0.5} />{[168, 180, 192].map((x, i) => <A key={x} p={[x, 60, x + (i - 1) * 8, 90]} c={RED} w={3} />)}{[130, 155, 180, 205, 230].map((x) => <A key={x} p={[x, 128, x + (x - 180) * 0.12, 146]} c={RUST} w={1.5} />)}<Ring x={180} y={102} r={9} f={SKY} /><Ring x={180} y={160} r={9} f={SKY} /><T x={60} y={106} c={RED} b>세게 눌림</T><T x={300} y={164} c={GREEN} b>약하게</T></>,
  },
  "me-wind": {
    h: 178, alt: "바람을 맞는 전선. 여름에는 센 바람만, 얼음이 많은 곳의 겨울에는 얼음이 붙어 굵어진 전선에 절반의 바람",
    caption: "을종은 바람이 절반인 대신 얼음만큼 굵어진 전선으로 셈합니다.",
    body: <><Halves l="갑종" r="을종" h={178} />{[62, 84, 106].map((y) => <A key={y} p={[16, y, 62, y]} c={BLUE} w={5} />)}<circle cx={104} cy={84} r={20} fill={SOFT} stroke={INK} strokeWidth={2} /><T x={90} y={146} c={RUST} b>745Pa</T><T x={90} y={166} s={13}>센 바람 그대로</T>{[62, 84, 106].map((y) => <A key={y} p={[196, y, 226, y]} c={BLUE} w={2.5} />)}<circle cx={284} cy={84} r={32} fill={SKY} stroke={BLUE} strokeWidth={2} /><circle cx={284} cy={84} r={20} fill={SOFT} stroke={INK} strokeWidth={2} /><T x={270} y={146} c={RUST} b>372Pa</T><T x={270} y={166} s={13}>얼음 6mm를 더함</T></>,
  },
  "me-pen": {
    h: 176, alt: "왼쪽은 중성선과 보호도체가 따로, 오른쪽은 한 가닥으로 합쳐 기기의 부하와 외함에 함께 이어진다",
    caption: "오른쪽의 한 가닥이 끊어지면 외함을 지키던 길도 같이 끊어집니다.",
    body: <><Halves l="따로 둔다" r="합친다 (PEN)" h={176} />{[0, 180].map((o) => <g key={o}><Box x={58 + o} y={96} w={84} h={52} f={SKY} /><T x={100 + o} y={166} s={13}>기기 외함</T><Ring x={88 + o} y={122} r={13} f="#FFD166" /><L p={[14 + o, 42, 88 + o, 42, 88 + o, 109]} w={2.5} /><T x={22 + o} y={35} a="start" s={13}>선</T></g>)}
      <L p={[14, 62, 110, 62, 110, 122, 101, 122]} w={2.5} c={BLUE} /><T x={22} y={57} a="start" s={13} c={BLUE}>중성선</T><L p={[14, 84, 130, 84, 130, 96]} w={2.5} c={GREEN} /><T x={22} y={79} a="start" s={13} c={GREEN}>보호</T>
      <L p={[194, 74, 310, 74]} w={6} c={GREEN} /><L p={[290, 74, 290, 122, 281, 122]} w={2.5} c={BLUE} /><L p={[310, 74, 310, 96]} w={2.5} c={GREEN} /><Dot x={290} y={74} /><T x={202} y={66} a="start" s={13} c={GREEN} b>PEN</T></>,
  },
  "me-fuse": {
    h: 206, alt: "전류가 정격을 조금 넘으면 끊기까지 오래 걸리고 많이 넘을수록 빨리 끊긴다",
    caption: "곡선은 모양만 보인 것입니다. 왼쪽 칠한 곳에서는 끊어지지 않아야 합니다.",
    body: <><rect x={44} y={24} width={76} height={148} fill="#DDEBDD" /><T x={82} y={92} c={GREEN} b>견딘다</T><A p={[44, 172, 44, 14]} c={SOFT} w={1.5} /><A p={[44, 172, 346, 172]} c={SOFT} w={1.5} /><T x={52} y={18} a="start" s={13} c={SOFT}>끊기까지 걸리는 시간</T><C at={(t) => [134 + 190 * t, 166 - 130 / (1 + 9 * t)]} a={0} b={1} c={RUST} w={4} /><L p={[120, 24, 120, 172]} d c={GREEN} /><T x={196} y={84} a="start" c={RUST} b>많이 넘을수록 빨리</T><T x={74} y={192} s={13}>정격</T><L p={[74, 166, 74, 178]} /><T x={132} y={192} s={13}>견디는 배수</T><T x={344} y={192} a="end" s={13} c={SOFT}>전류</T></>,
  },
  "me-thyristor": {
    h: 176, alt: "게이트가 없으면 2단자, 하나면 3단자, 둘이면 4단자",
    caption: "굵은 세로줄이 주전류가 지나는 두 단자, 옆으로 나온 선이 게이트입니다.",
    body: <>{([[62, 0, "2단자", "DIAC, SSS"], [180, 1, "3단자", "SCR, GTO, TRIAC"], [298, 2, "4단자", "SCS"]] as const).map(([x, g, n, e]) => <g key={x}><L p={[x, 16, x, 118]} w={5} /><Box x={x - 20} y={42} w={40} h={50} f={AMP} /><Dot x={x} y={14} r={5} /><Dot x={x} y={120} r={5} />{g > 0 && <><L p={[x + 20, 78, x + 42, 78]} w={3} c={BLUE} /><Dot x={x + 42} y={78} c={BLUE} /></>}{g > 1 && <><L p={[x + 20, 56, x + 42, 56]} w={3} c={BLUE} /><Dot x={x + 42} y={56} c={BLUE} /></>}<T x={x} y={146} c={RUST} b>{n}</T><T x={x} y={166} s={13}>{e}</T></g>)}</>,
  },
  "me-process": {
    h: 126, alt: "저장, 운반, 정체, 가공, 운반, 검사, 저장의 차례로 늘어선 공정 기호. 가공만 색칠되어 있다",
    caption: "일곱 걸음 가운데 값을 올리는 것은 가공 하나입니다.",
    body: <><L p={[30, 48, 330, 48]} c={LINE} />{["저장", "운반", "정체", "가공", "운반", "검사", "저장"].map((n, i) => { const x = 30 + i * 50; return <g key={i}>{n === "저장" ? <polygon points={`${x - 15},35 ${x + 15},35 ${x},62`} fill={PAPER} stroke={INK} strokeWidth={2} /> : n === "운반" ? <polygon points={`${x - 16},42 ${x},42 ${x},33 ${x + 16},48 ${x},63 ${x},54 ${x - 16},54`} fill={PAPER} stroke={INK} strokeWidth={2} /> : n === "정체" ? <path d={`M${x - 11} 33H${x}A15 15 0 0 1 ${x} 63H${x - 11}Z`} fill={PAPER} stroke={INK} strokeWidth={2} /> : n === "가공" ? <circle cx={x} cy={48} r={17} fill={AMP} stroke={INK} strokeWidth={2} /> : <rect x={x - 14} y={34} width={28} height={28} fill={PAPER} stroke={INK} strokeWidth={2} />}<T x={x} y={90} c={n === "가공" ? RUST : INK} b={n === "가공"}>{n}</T></g> })}<T x={180} y={114} c={RUST} b>여기서만 물건이 달라진다</T></>,
  },
  "me-pts": {
    h: 136, alt: "뻗기 10, 잡기 2, 옮기기 12, 놓기 6 TMU를 더하면 30 TMU, 1.08초",
    caption: "숫자는 보기로 든 값입니다. 표에서 찾아 더하기만 합니다.",
    body: <>{([["뻗기", 10, 0], ["잡기", 2, 10], ["옮기기", 12, 12], ["놓기", 6, 24]] as const).map(([n, v, s], i) => <g key={n}><rect x={30 + s * 10} y={38} width={v * 10} height={30} fill={i % 2 ? AMP : PALE} stroke={INK} strokeWidth={1.5} /><T x={30 + (s + v / 2) * 10} y={28}>{n}</T><T x={30 + (s + v / 2) * 10} y={58} b>{v}</T></g>)}<A p={[30, 84, 330, 84]} both c={SOFT} w={1.5} /><T x={180} y={106} b>30 TMU</T><T x={180} y={128} c={RUST} b>30 × 0.036초 = 1.08초</T></>,
  },
  "me-motion": {
    h: 166, alt: "두 팔을 같은 쪽으로 뻗으면 몸이 기울고, 반대로 벌리면 몸이 곧다",
    caption: "대칭으로 움직이면 두 팔의 쏠림이 서로 지워집니다.",
    body: <><Halves l="같은 쪽으로" r="대칭으로" h={166} /><g transform="rotate(12 84 138)"><circle cx={84} cy={50} r={14} fill={PALE} stroke={INK} strokeWidth={2} /><L p={[84, 64, 84, 130]} w={9} c={SOFT} /><L p={[84, 78, 128, 76]} w={5} /><L p={[84, 90, 128, 90]} w={5} /></g><A p={[128, 64, 160, 70]} c={RED} w={3} /><T x={90} y={158} c={RED} b>몸이 쏠린다</T><circle cx={270} cy={50} r={14} fill={PALE} stroke={INK} strokeWidth={2} /><L p={[270, 64, 270, 130]} w={9} c={SOFT} /><L p={[222, 78, 318, 78]} w={5} /><A p={[222, 62, 196, 62]} c={GREEN} w={3} /><A p={[318, 62, 344, 62]} c={GREEN} w={3} /><T x={270} y={158} c={GREEN} b>몸이 곧다</T></>,
  },
  "me-inspect": {
    h: 156, alt: "재료가 들어올 때 수입검사, 만드는 중 공정검사, 다 만든 뒤 최종검사, 내보낼 때 출하검사",
    caption: "물건이 흐르는 차례대로 붙은 이름입니다.",
    body: <><Parts x={20} y={56} w={80} h={40} n={4} labels={["창고", "작업장", "완성", "문 앞"]} first={SKY} rest={SKY} /><A p={[20, 112, 340, 112]} c={SOFT} w={2} /><T x={180} y={134} s={13} c={SOFT}>물건이 흐르는 방향</T>{["수입검사", "공정검사", "최종검사", "출하검사"].map((n, i) => <g key={n}><T x={60 + i * 80} y={24} c={RUST} b>{n}</T><A p={[60 + i * 80, 30, 60 + i * 80, 54]} c={RUST} w={2} /></g>)}</>,
  },
  "me-sampling": {
    h: 186, alt: "층별은 네 상자 모두에서 두 개씩, 집락은 한 상자를 통째로 뽑는다",
    caption: "주황 점이 뽑힌 것입니다.",
    body: <><T x={20} y={20} a="start" b>층별: 모든 상자에서 조금씩</T>{[[1, 6], [0, 5], [4, 8], [2, 3]].map((on, i) => <Cells key={i} x={40 + i * 76} y={32} on={on} />)}<T x={20} y={108} a="start" b>집락: 한 상자를 통째로</T>{[[], [0, 1, 2, 3, 4, 5, 6, 7, 8], [], []].map((on, i) => <Cells key={i} x={40 + i * 76} y={120} on={on} />)}</>,
  },
  "me-upkeep": {
    h: 156, alt: "시간의 흐름에서 설계 때는 보전예방, 쓰는 동안은 예방보전, 고장 뒤는 사후보전과 개량보전",
    caption: "고장을 기준으로 앞과 뒤를 나눕니다.",
    body: <><A p={[16, 84, 346, 84]} w={3} c={SOFT} /><Dot x={62} y={84} r={6} /><Dot x={160} y={84} r={6} /><polygon points="238,64 244,78 258,84 244,90 238,104 232,90 218,84 232,78" fill={RED} /><Dot x={306} y={84} r={6} /><T x={62} y={110}>설계</T><T x={160} y={110}>쓰는 중</T><T x={238} y={124} c={RED} b>고장</T><T x={306} y={110}>고친다</T><T x={62} y={60} c={RUST} b>보전예방</T><T x={160} y={60} c={RUST} b>예방보전</T><T x={306} y={60} c={RUST} b>사후보전</T><T x={306} y={38} c={RUST} b>개량보전</T><T x={62} y={144} s={13} c={SOFT}>태어나기 전</T></>,
  },
}
