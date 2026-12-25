import { A, AMP, BLUE, Box, Coil, Diode, Dot, Earth, GREEN, INK, L, LINE, PAPER, RED, Ring, RUST, SOFT, Soil, T, type Figure } from "@/app/components/draw"

// 필답 그림: 규정 암기. 숫자를 그 자리에 적어 모양으로 외우게 한다.
const PI = Math.PI
const Man = ({ x, y }: { x: number; y: number }) => <g><circle cx={x} cy={y} r={8} fill={PAPER} stroke={INK} strokeWidth={2} /><L p={[x, y + 8, x, y + 52]} /><L p={[x, y + 52, x - 9, y + 92]} /><L p={[x, y + 52, x + 9, y + 92]} /><L p={[x - 13, y + 44, x, y + 18, x + 13, y + 44]} /></g>
/** 유도등: 문으로 나가는 사람 */
const Exit = ({ x, y }: { x: number; y: number }) => <g><rect x={x} y={y} width={26} height={15} rx={2} fill={GREEN} /><circle cx={x + 10} cy={y + 4} r={1.9} fill="#fff" /><path d={`M${x + 10} ${y + 6}l-2 4l-4 2M${x + 8} ${y + 10}l4 3M${x + 9} ${y + 7}l5 2M${x + 18} ${y + 3}v10h4v-10z`} stroke="#fff" strokeWidth={1.4} fill="none" /></g>
/** 권선(굵은 물결) 두 줄로 그린 PT: (x,y) = 2차 왼쪽 끝, 폭 32 */
const Pt = ({ x, y }: { x: number; y: number }) => <><Coil x={x} y={y} n={4} r={4} flip /><Coil x={x} y={y + 16} n={4} r={4} /></>
/** 선로에 낀 CT: (s, l) = S·L 단자의 x, y = 선로 */
const CtW = ({ s, l, y, c }: { s: number; l: number; y: number; c: string }) => { const m = (l - s) / 4; return <g><rect x={s} y={y - 3} width={l - s} height={6} fill={PAPER} /><L p={[s, y - 12, s + m, y + 7, s + 2 * m, y - 6, s + 3 * m, y + 7, l, y - 12]} c={c} /><circle cx={s} cy={y - 12} r={2.6} fill={PAPER} stroke={INK} strokeWidth={1.5} /><circle cx={l} cy={y - 12} r={2.6} fill={PAPER} stroke={INK} strokeWidth={1.5} /><Dot x={s} y={y} r={2.6} /><Dot x={l} y={y} r={2.6} /></g> }

/** 전동기의 절연내력 시험. v = 시험전압 */
export const insulation = (v: string) => <><Soil y={132} h={28} /><Box x={18} y={48} w={82} h={52} f="#FBE3CC" /><T x={59} y={70} b s={13}>시험전압</T><T x={59} y={90} c={RED} b>{v}</T><L p={[100, 62, 214, 62]} c={RED} w={3} /><rect x={196} y={32} width={104} height={76} rx={10} fill="#EFE3CD" stroke={INK} strokeWidth={3} /><Coil x={214} y={62} n={5} r={7} c={RED} w={3} /><T x={248} y={92} s={13}>권선</T><L p={[59, 100, 59, 134]} /><Earth x={59} y={132} /><L p={[248, 108, 248, 134]} /><Earth x={248} y={132} /><T x={258} y={126} a="start" s={13}>외함</T><Ring x={332} y={62} r={20} /><L p={[332, 62, 332, 49]} w={2.5} /><L p={[332, 62, 342, 62]} w={2.5} /><T x={332} y={102} c={RED} b>10분</T><T x={148} y={35} s={13}>사용전압의</T><T x={148} y={52} b c={RED}>1.5배</T></>
/** 전주와 지선. t = 전주 길이, 전주에 붙인 블록, 그 깊이, 지선 중간의 애자, 지선까지의 거리, 지선 근가의 깊이, 전주를 묻는 깊이 */
export const pole = (t: string[]) => <><Soil y={180} h={96} /><rect x={106} y={30} width={10} height={180} rx={3} fill="#B9AB97" stroke={INK} strokeWidth={2} /><L p={[92, 44, 130, 44]} w={4} /><L p={[116, 56, 201, 180]} w={2.5} /><L p={[201, 180, 214, 200]} w={2.5} /><g transform="translate(176 143) rotate(56)"><rect x={-8} y={-5} width={16} height={10} rx={3} fill={AMP} stroke={INK} strokeWidth={2} /></g><g transform="rotate(56 218 203)"><rect x={208} y={194} width={12} height={20} fill="#9A8F80" stroke={INK} strokeWidth={2} /></g><rect x={92} y={182} width={14} height={11} fill="#9A8F80" stroke={INK} strokeWidth={2} />
        <T x={190} y={138} a="start" c={RUST} b>{t[3]}</T><T x={190} y={156} a="start" s={13}>지표 위 2.5[m] 이상</T><T x={84} y={196} a="end" c={RUST} b s={13}>{t[1]}</T><T x={84} y={214} a="end" s={13}>{t[2]}</T><T x={236} y={204} a="start" c={RUST} b s={13}>지선 근가</T><T x={236} y={222} a="start" s={13}>{t[5]}</T>
        <A p={[10, 30, 10, 210]} both w={1.5} c={SOFT} /><T x={22} y={92} a="start" b>전주</T><T x={22} y={112} a="start" b>{t[0]}</T><A p={[111, 236, 201, 236]} both w={1.5} c={RED} /><L p={[201, 180, 201, 242]} d w={1.2} c={SOFT} /><L p={[111, 212, 111, 242]} d w={1.2} c={SOFT} /><T x={156} y={258} c={RED} b>{t[4]}</T><A p={[128, 180, 128, 210]} both w={1.5} c={RED} /><T x={136} y={201} a="start" c={RED} b s={13}>{t[6]}</T></>
/** 단상 2선식 전력량계. open = 잇기 전(문제용) */
export const meter1 = (open?: boolean) => <><rect x={70} y={10} width={220} height={52} rx={6} fill="#FBF1E6" stroke={INK} strokeWidth={2} /><T x={180} y={30} b>전력량계</T>{([["1S", 104], ["P1", 154], ["P2", 206], ["1L", 256]] as [string, number][]).map(([n, x]) => <g key={n}><circle cx={x} cy={62} r={5} fill={n[0] === "P" ? BLUE : RUST} stroke={INK} strokeWidth={1.8} /><T x={x} y={51} s={13} b>{n}</T></g>)}
        {open ? [["P1", 62, 120], ["P2", 94, 120], ["1S", 222, 154], ["1L", 256, 154]].map(([t, x, y]) => <T key={t} x={+x} y={+y} s={13} b>{t}</T>) : <><L p={[154, 67, 154, 84, 62, 84, 62, 130]} c={BLUE} w={2.5} /><L p={[206, 67, 206, 98, 94, 98, 94, 130]} c={BLUE} w={2.5} /></>}<Pt x={62} y={130} /><L p={[62, 146, 62, 176]} /><Dot x={62} y={176} /><L p={[94, 146, 94, 206]} /><Dot x={94} y={206} /><T x={52} y={143} a="end" b s={13}>PT</T>
        {!open && <><L p={[104, 67, 104, 114, 222, 114, 222, 164]} c={RUST} w={2.5} /><L p={[256, 67, 256, 164]} c={RUST} w={2.5} /></>}<L p={[24, 176, 340, 176]} w={3} /><L p={[24, 206, 340, 206]} w={3} /><CtW s={222} l={256} y={176} c={RUST} /><T x={268} y={166} a="start" b s={13}>CT</T><T x={16} y={181} a="end" b>1</T><T x={16} y={211} a="end" b>2</T><T x={24} y={168} a="start" s={13} c={SOFT}>전원</T><T x={340} y={168} a="end" s={13} c={SOFT}>부하</T>
        {!open && <><L p={[94, 128, 296, 128]} c={GREEN} w={2.5} /><Dot x={94} y={128} c={GREEN} /><Dot x={256} y={128} c={GREEN} /><Earth x={296} y={128} c={GREEN} /></>}</>
/** 3상 4선식 전력량계. open = 잇기 전(문제용) */
export const meter3 = (open?: boolean) => {
        const K = [RUST, INK, "#7A6FA8"], X = (i: number) => 36 + 32 * i, Y = [252, 274, 296, 318], names = ["1S", "P1", "2S", "P2", "3S", "P3", "P0", "3L", "2L", "1L"], CT = [[186, 212], [240, 274], [302, 340]], PX = [24, 72, 120]
        return <><rect x={18} y={8} width={324} height={44} rx={6} fill="#FBF1E6" stroke={INK} strokeWidth={2} /><T x={180} y={24} b s={13}>전력량계</T>
          {PX.map((x, i) => <g key={x}>{open ? <><L p={[x, 206, x, 188]} c={K[i]} /><T x={x} y={182} s={13} b>P{i + 1}</T></> : <L p={[X(i * 2 + 1), 57, X(i * 2 + 1), 72 + i * 12, x, 72 + i * 12, x, 206]} c={K[i]} />}<Pt x={x} y={206} /><L p={[x, 222, x, Y[i]]} c={K[i]} /><L p={[x + 32, 206, x + 32, 198]} c={BLUE} />{i > 0 && i < 3 && <Dot x={x + 32} y={198} c={BLUE} r={3} />}<L p={[x + 32, 222, x + 32, 232]} c={BLUE} />{i > 0 && <Dot x={x + 32} y={232} c={BLUE} r={3} />}</g>)}
          {open ? <><L p={[56, 198, 152, 198]} c={BLUE} /><T x={160} y={194} s={13} a="start" b>P0</T></> : <L p={[56, 198, 172, 198, 172, 108, X(6), 108, X(6), 57]} c={BLUE} />}<L p={[56, 232, 152, 232, 152, Y[3]]} c={BLUE} />
          {CT.map(([s, l], i) => open ? <g key={s}>{[s, l].map((x, j) => <g key={x}><L p={[x, Y[i] - 12, x, 216]} c={K[i]} /><T x={x} y={210} s={13} b>{i + 1}{"SL"[j]}</T></g>)}</g> : <g key={s}><L p={[X(i * 2), 57, X(i * 2), 120 + i * 12, s, 120 + i * 12, s, Y[i] - 12]} c={K[i]} w={2.5} /><L p={[X(9 - i), 57, X(9 - i), 180 - i * 12, l, 180 - i * 12, l, Y[i] - 12]} c={K[i]} w={2.5} /></g>)}
          {Y.map((y, i) => <g key={y}><L p={[14, y, 350, y]} w={3} c={i < 3 ? K[i] : BLUE} /><T x={9} y={y - 5} s={13} b c={i < 3 ? K[i] : BLUE}>{i < 3 ? i + 1 : "N"}</T></g>)}{PX.map((x, i) => <Dot key={x} x={x} y={Y[i]} c={K[i]} />)}<Dot x={152} y={Y[3]} c={BLUE} />{CT.map(([s, l], i) => <CtW key={s} s={s} l={l} y={Y[i]} c={K[i]} />)}
          {!open && <><L p={[172, 198, 172, 214, 340, 214]} c={GREEN} w={2.5} /><Dot x={172} y={198} c={GREEN} />{CT.map(([, l]) => <Dot key={l} x={l} y={214} c={GREEN} />)}<Earth x={288} y={214} c={GREEN} /></>}
          {names.map((n, i) => <g key={n}><circle cx={X(i)} cy={52} r={5} fill={n === "P0" ? BLUE : K[Number(n.replace(/\D/g, "")) - 1]} stroke={INK} strokeWidth={1.8} /><T x={X(i)} y={42} s={13} b>{n}</T></g>)}</>
}

export const RULES: Record<string, Figure[]> = {
  wiring: [
    {
      h: 178, alt: "전선관은 안 단면적의 3분의 1, 금속덕트는 20퍼센트, 제어회로만 넣으면 50퍼센트까지 전선을 넣는다",
      caption: "실제 넓이 비율로 그렸습니다. 빈 곳이 많아 보여도 이만큼이 한도입니다. 전선 넓이는 피복까지 포함합니다.",
      body: <><circle cx={60} cy={76} r={42} fill={PAPER} stroke={INK} strokeWidth={3} />{[[46, 92], [75, 92], [60, 66]].map(([x, y]) => <g key={`${x}${y}`}><circle cx={x} cy={y} r={14} fill={RUST} /><circle cx={x} cy={y} r={7} fill={AMP} /></g>)}
        {[[128, 6, 20], [246, 15, 50]].map(([X, n]) => <g key={X}><rect x={X} y={46} width={100} height={60} fill={PAPER} stroke={INK} strokeWidth={3} />{Array.from({ length: n }, (_, i) => { const c = n === 6 ? 6 : 5, x = X + (n === 6 ? 10 + i * 16 : 15 + (i % c) * 17.5), y = 96 - Math.floor(i / c) * 17; return <circle key={i} cx={x} cy={y} r={7.98} fill={RUST} /> })}</g>)}
        <T x={60} y={22} b>전선관</T><T x={178} y={22} b>금속덕트</T><T x={296} y={22} b>금속덕트</T><T x={60} y={142} c={RED} b s={17}>1/3</T><T x={178} y={142} c={RED} b s={17}>20[%]</T><T x={296} y={142} c={RED} b s={17}>50[%]</T><T x={60} y={164} s={13} c={SOFT}>이하</T><T x={178} y={164} s={13} c={SOFT}>이하</T><T x={296} y={164} s={13} c={SOFT}>제어회로만 넣을 때</T></>,
    },
    {
      h: 176, alt: "애자공사의 전선 간격 6센티미터, 금속관 두께는 콘크리트 매설 1.2, 그 밖 1밀리미터, 버스덕트 지지 간격 3미터",
      caption: "콘크리트에 묻는 관이 가장 두껍습니다. 눌리고 습기를 받기 때문입니다.",
      body: <><L p={[108, 8, 108, 168]} c={LINE} w={1.5} /><L p={[238, 8, 238, 168]} c={LINE} w={1.5} /><T x={54} y={22} b s={13}>애자공사</T><L p={[14, 44, 94, 44]} w={5} c="#8A7A66" />{[32, 76].map((x) => <g key={x}><rect x={x - 7} y={44} width={14} height={30} rx={4} fill="#EADCC2" stroke={INK} strokeWidth={2} /><circle cx={x} cy={82} r={8} fill={RUST} /></g>)}<A p={[32, 106, 76, 106]} both c={RED} w={1.5} /><T x={54} y={130} c={RED} b>6[㎝] 이상</T>
        <T x={173} y={22} b s={13}>금속관의 두께</T><rect x={122} y={42} width={48} height={48} fill="#D8D0C4" /><circle cx={146} cy={66} r={16} fill={PAPER} stroke={INK} strokeWidth={7} /><circle cx={204} cy={66} r={16} fill={PAPER} stroke={INK} strokeWidth={5} /><T x={146} y={114} c={RED} b s={13}>1.2[㎜]</T><T x={206} y={114} c={RED} b s={13}>1[㎜]</T><T x={146} y={134} s={13}>콘크리트</T><T x={206} y={134} s={13}>그 밖</T><T x={146} y={151} s={13}>매설</T>
        <T x={298} y={22} b s={13}>버스덕트</T><rect x={248} y={64} width={104} height={20} fill="#EADCC2" stroke={INK} strokeWidth={2} />{[262, 338].map((x) => <g key={x}><L p={[x, 40, x, 90]} /><L p={[x - 6, 90, x + 6, 90]} w={3} /></g>)}<L p={[248, 40, 352, 40]} w={5} c="#8A7A66" /><A p={[262, 106, 338, 106]} both c={RED} w={1.5} /><T x={300} y={130} c={RED} b>3[m] 이하</T></>,
    },
  ],
  outlet: [
    {
      h: 206, alt: "계단 출입구에서 5미터 안, 바닥에서 0.8미터 이상 1.5미터 이하에 비상콘센트",
      caption: "소방대가 계단으로 올라와 바로 찾을 수 있는 거리, 서서 바로 꽂을 수 있는 높이입니다.",
      body: <><rect x={0} y={176} width={360} height={30} fill="#D8D0C4" /><L p={[0, 176, 360, 176]} /><rect x={18} y={56} width={56} height={120} fill="#C9BBA6" stroke={INK} strokeWidth={2.5} /><Dot x={64} y={120} r={3} /><T x={46} y={44} b s={13}>계단 출입구</T><path d="M26 168h10v-12h10v-12h10v-12h8" fill="none" stroke={INK} strokeWidth={1.5} />
        <rect x={180} y={86} width={144} height={42} fill="#FBE3CC" /><rect x={190} y={90} width={34} height={34} rx={4} fill={RED} /><circle cx={201} cy={107} r={3} fill="#fff" /><circle cx={213} cy={107} r={3} fill="#fff" /><T x={207} y={74} c={RED} b>비상콘센트</T><A p={[76, 150, 206, 150]} both c={RED} w={1.8} /><T x={141} y={141} c={RED} b>5[m] 이내</T><L p={[207, 126, 207, 158]} d w={1.2} c={SOFT} />
        <A p={[246, 128, 246, 176]} both w={1.5} /><T x={253} y={157} a="start" b s={13}>0.8[m]</T><A p={[312, 86, 312, 176]} both w={1.5} /><T x={305} y={112} a="end" b s={13}>1.5[m]</T><Man x={338} y={84} /></>,
    },
    {
      h: 214, alt: "층마다 두 회로의 비상콘센트. 한 회로에 10개 이하, 단상 220볼트 1.5킬로볼트암페어 이상",
      caption: "층마다 2회로, 한 회로에 10개 이하. 한 회로가 고장 나도 다른 회로를 쓸 수 있습니다.",
      body: <><rect x={70} y={14} width={150} height={148} fill="#F3E7D3" stroke={INK} strokeWidth={2.5} />{[0, 1, 2, 3].map((i) => <g key={i}>{i > 0 && <L p={[70, 14 + i * 37, 220, 14 + i * 37]} />}<T x={60} y={38 + i * 37} a="end" s={13} c={SOFT}>{14 - i}층</T>{[[104, RED], [174, BLUE]].map(([x, c]) => <g key={x}><L p={[Number(x) + 16, 34 + i * 37, Number(x), 34 + i * 37]} c={String(c)} /><rect x={Number(x) + 12} y={26 + i * 37} width={16} height={16} rx={2} fill={String(c)} /></g>)}</g>)}
        <L p={[104, 34, 104, 184]} c={RED} w={3} /><L p={[174, 34, 174, 184]} c={BLUE} w={3} /><Box x={84} y={178} w={112} h={26}>전용 분전반</Box><T x={232} y={36} a="start" b s={13}>층마다</T><T x={232} y={56} a="start" b>2회로 이상</T><T x={232} y={90} a="start" b s={13}>한 회로에</T><T x={232} y={110} a="start" b>10개 이하</T><T x={232} y={144} a="start" b s={13}>단상 220[V]</T><T x={232} y={164} a="start" b>1.5[kVA] 이상</T></>,
    },
  ],
  exitlight: [
    {
      h: 246, alt: "지하상가와 지하역사 등은 60분, 10층 이하는 20분, 11층 이상은 60분 유도등이 켜져 있어야 한다",
      caption: "높은 층과 지하는 빠져나오는 데 오래 걸려 60분, 나머지는 20분입니다.",
      body: <><Soil y={180} h={66} /><rect x={106} y={12} width={124} height={62} fill="#F3B98A" stroke={INK} strokeWidth={2.5} /><rect x={106} y={74} width={124} height={106} fill="#F3E7D3" stroke={INK} strokeWidth={2.5} /><rect x={106} y={180} width={124} height={46} fill="#F3B98A" stroke={INK} strokeWidth={2.5} />{[43, 109, 144].map((y) => <L key={y} p={[106, y, 230, y]} w={1.5} c={SOFT} />)}{[20, 51, 84, 118, 153, 192].map((y) => <Exit key={y} x={194} y={y} />)}
        <T x={96} y={40} a="end" b>11층</T><T x={96} y={58} a="end" s={13}>이상인 층</T><T x={96} y={130} a="end" s={13}>10층 이하</T><T x={96} y={202} a="end" b>지하층</T><T x={96} y={220} a="end" b s={13}>무창층</T><T x={244} y={52} a="start" c={RED} b s={18}>60분</T><T x={244} y={134} a="start" b s={18}>20분</T><T x={244} y={206} a="start" c={RED} b s={18}>60분</T><T x={244} y={226} a="start" s={13}>시장·역사·상가</T></>,
    },
  ],
  voltage: [
    {
      h: 176, alt: "교류는 1킬로볼트, 직류는 1.5킬로볼트까지 저압. 둘 다 7킬로볼트까지 고압이고 넘으면 특고압",
      caption: "저압의 한도만 교류 1, 직류 1.5로 다르고, 고압의 한도는 둘 다 7[kV]입니다.",
      body: (() => { const x = (k: number) => 40 + k * 34; return <>{([["교류", 1, 30], ["직류", 1.5, 96]] as [string, number, number][]).map(([n, a, y]) => <g key={n}><T x={32} y={y + 22} a="end" b s={13}>{n}</T><rect x={x(0)} y={y} width={x(a) - x(0) - 2} height={34} fill="#D6E6D3" /><rect x={x(a)} y={y} width={x(7) - x(a) - 2} height={34} fill="#F6D9A8" /><rect x={x(7)} y={y} width={x(9.2) - x(7)} height={34} fill="#F0B7AE" /><T x={(x(0) + x(a)) / 2 - 1} y={y + 22} b s={13}>저압</T><T x={(x(a) + x(7)) / 2} y={y + 22} b>고압</T><T x={x(8.1)} y={y + 22} b>특고압</T><T x={x(a)} y={y + 52} c={RED} b>{a}[kV]</T><T x={x(7)} y={y + 52} c={RED} b>7[kV]</T></g>)}</> })(),
    },
    {
      h: 160, alt: "전동기 권선과 대지 사이에 시험전압을 10분 동안 가하는 절연내력 시험",
      caption: "권선과 대지(외함) 사이에 최대사용전압의 1.5배를 10분 동안 이어서 겁니다.",
      body: insulation("10,350[V]"),
    },
  ],
  wires: [
    {
      h: 152, alt: "L1 갈색, L2 검은색, L3 회색, N 파란색, 보호도체 녹색-노란색",
      caption: "갈·검·회, 중성선은 파랑, 보호도체는 녹색-노란색입니다.",
      body: <>{([["L1", "갈색", "#7A3E12"], ["L2", "검은색", "#1C1C1C"], ["L3", "회색", "#8C8C8C"], ["N", "파란색", "#1E63B0"], ["PE", "녹색-노란색", GREEN]] as [string, string, string][]).map(([n, c, f], i) => { const y = 16 + i * 27; return <g key={n}><rect x={58} y={y} width={186} height={17} rx={3} fill={f} />{n === "PE" && <rect x={58} y={y + 5.5} width={186} height={6} fill="#F2C94C" />}<rect x={244} y={y + 4.5} width={18} height={8} fill="#C98B4B" /><T x={46} y={y + 14} a="end" b>{n}</T><T x={270} y={y + 14} a="start">{c}</T></g> })}</>,
    },
    {
      h: 196, alt: "같은 굵기, 같은 길이의 전선 두 가닥을 양 끝에서 볼트 두 개씩으로 조이고 전선마다 퓨즈는 달지 않는다",
      caption: "두 가닥의 조건이 같아야 전류가 반씩 나뉩니다. 한쪽 퓨즈만 끊어지면 남은 쪽으로 다 몰립니다.",
      body: <>{[22, 304].map((x) => <rect key={x} x={x} y={22} width={34} height={96} rx={2} fill="#D9A066" stroke={INK} strokeWidth={2} />)}{[46, 94].map((y) => <g key={y}><L p={[70, y, 290, y]} c={RUST} w={12} />{[22, 270].map((x) => <g key={x}><rect x={x + 2} y={y - 10} width={64} height={20} rx={3} fill="#E9D3B4" stroke={INK} strokeWidth={1.8} /><circle cx={x + 18} cy={y} r={5} fill="#8A7A66" stroke={INK} strokeWidth={1.5} /><circle cx={x + 48} cy={y} r={5} fill="#8A7A66" stroke={INK} strokeWidth={1.5} /></g>)}</g>)}
        <T x={180} y={26} s={13} b>같은 도체·재료·길이·굵기</T><T x={180} y={76} c={RED} b s={13}>전선마다 퓨즈를 달지 않기</T><T x={56} y={140} s={13}>볼트 2개 이상</T><T x={180} y={162} b>구리 50[㎟] 이상</T><T x={180} y={184} b>알루미늄 70[㎟] 이상</T></>,
    },
    {
      h: 176, alt: "지중전선과 통신선 사이가 저압·고압 0.3미터, 특고압 0.6미터 이하이면 사이에 내화성 격벽을 둔다",
      caption: "이 거리보다 가까우면 사이에 불에 견디는 벽(격벽)을 세웁니다.",
      body: <><Soil y={34} h={142} /><L p={[180, 42, 180, 168]} c={LINE} w={1.5} />{([[14, "저압·고압", "0.3[m] 이하", RUST], [194, "특고압", "0.6[m] 이하", RED]] as [number, string, string, string][]).map(([X, n, d, c], i) => { const g = i ? 104 : 76, a = X + 76 - g / 2, b = X + 76 + g / 2; return <g key={X}><T x={X + 76} y={24} b>{n}</T><circle cx={a} cy={96} r={15} fill={c} stroke={INK} strokeWidth={2} /><circle cx={a} cy={96} r={7} fill={AMP} /><circle cx={b} cy={96} r={12} fill={BLUE} stroke={INK} strokeWidth={2} /><circle cx={b} cy={96} r={5} fill="#D5E3EE" /><rect x={(a + b) / 2 - 5} y={70} width={10} height={52} fill="#9A8F80" stroke={INK} strokeWidth={1.8} /><T x={(a + b) / 2} y={62} s={13} b>격벽</T><A p={[a, 134, b, 134]} both w={1.5} /><T x={X + 76} y={156} c={RED} b>{d}</T></g> })}</>,
    },
  ],
  dcground: [
    {
      h: 250, alt: "직류 접지를 생략하는 다섯 경우: 60볼트 이하, 접지검출기와 특정구역 산업용, 정류기에서 인출, 30밀리암페어 이하 화재경보회로, 절연감시장치와 경보장치",
      caption: "전압이 낮거나(①), 전류가 작거나(④), 지락을 알 수 있거나(②·⑤), 교류에서 받은 것(③)입니다.",
      body: <><L p={[120, 8, 120, 122]} c={LINE} w={1.5} /><L p={[240, 8, 240, 122]} c={LINE} w={1.5} /><L p={[8, 126, 352, 126]} c={LINE} w={1.5} /><L p={[180, 132, 180, 244]} c={LINE} w={1.5} />
        <T x={14} y={24} a="start" c={RED} b>①</T><rect x={38} y={38} width={44} height={32} rx={3} fill="#D6E6D3" stroke={INK} strokeWidth={2} /><rect x={46} y={32} width={8} height={6} fill={INK} /><rect x={66} y={32} width={8} height={6} fill={INK} /><T x={60} y={59} b s={13}>DC</T><T x={60} y={94} b>60[V] 이하</T>
        <T x={134} y={24} a="start" c={RED} b>②</T><Ring x={180} y={50} r={18} s={15}>G</Ring><L p={[180, 68, 180, 72]} /><T x={180} y={94} b s={13}>접지검출기</T><T x={180} y={112} s={13}>+ 특정구역 산업용</T>
        <T x={254} y={24} a="start" c={RED} b>③</T><Box x={278} y={34} w={44} h={34} f="#D5E3EE" /><Diode x={300} y={51} /><L p={[262, 51, 293, 51]} /><L p={[306, 51, 340, 51]} /><T x={300} y={94} b s={13}>정류기에서</T><T x={300} y={112} s={13}>나온 직류계통</T>
        <T x={14} y={148} a="start" c={RED} b>④</T><circle cx={90} cy={172} r={18} fill={RED} stroke={INK} strokeWidth={2} /><circle cx={90} cy={172} r={6} fill={PAPER} /><path d="M116 160q8 12 0 24M124 154q12 18 0 36M64 160q-8 12 0 24M56 154q-12 18 0 36" fill="none" stroke={RED} strokeWidth={2} /><T x={90} y={216} b>30[㎃] 이하</T><T x={90} y={236} s={13}>직류화재경보회로</T>
        <T x={194} y={148} a="start" c={RED} b>⑤</T><Box x={222} y={154} w={40} h={36} f="#FBE3CC">Ω</Box><L p={[262, 172, 292, 172]} d /><path d="M298 184h28l-4 -6v-10a10 10 0 0 0 -20 0v10zM308 188a4 4 0 0 0 8 0z" fill={AMP} stroke={INK} strokeWidth={2} /><T x={270} y={216} b s={13}>절연감시장치 등</T><T x={270} y={236} s={13}>+ 경보장치</T></>,
    },
  ],
  duty: [
    {
      h: 214, alt: "안전모, 절연장갑, 절연장화, 검전기, COS 조작봉과 1년 달력",
      caption: "안전장구도 계측장비도 모두 1년에 한 번입니다. 이름을 쓰는 칸도 함께 나옵니다.",
      body: <><path d="M26 62a26 24 0 0 1 52 0h8v7h-68v-7z" fill={AMP} stroke={INK} strokeWidth={2} strokeLinejoin="round" /><L p={[52, 38, 52, 62]} w={1.5} /><T x={52} y={92} s={13}>절연안전모</T>
        <path d="M112 74v-26q0 -8 6 -8v-10q0 -5 4.500 -5t4.500 5v-4q0 -5 4.500 -5t4.500 5v3q0 -4 4.500 -4t4.500 5v20l6 -8q4 -3 7 1l-10 20v15z" fill={RED} stroke={INK} strokeWidth={2} strokeLinejoin="round" /><T x={134} y={92} s={13}>고압절연장갑</T>
        <path d="M196 26h22v28l22 8q4 3 3 12h-47z" fill="#4E6E58" stroke={INK} strokeWidth={2} strokeLinejoin="round" /><T x={220} y={92} s={13}>절연장화</T>
        <rect x={42} y={132} width={20} height={40} rx={6} fill={BLUE} stroke={INK} strokeWidth={2} /><rect x={49} y={114} width={6} height={18} fill={PAPER} stroke={INK} strokeWidth={2} /><circle cx={52} cy={143} r={4} fill={AMP} /><T x={52} y={192} s={13}>검전기</T>
        <L p={[116, 176, 154, 118]} c="#C98B4B" w={6} /><path d="M154 118q10 -10 2 -14q-6 -2 -8 5" fill="none" stroke={INK} strokeWidth={2.5} /><T x={134} y={192} s={13}>COS 조작봉</T><rect x={198} y={128} width={44} height={46} rx={4} fill="#EFE3CD" stroke={INK} strokeWidth={2} /><rect x={204} y={134} width={32} height={16} fill="#D6E6D3" stroke={INK} strokeWidth={1.5} /><circle cx={220} cy={162} r={6} fill={INK} /><T x={220} y={192} s={13}>각종 시험기</T>
        <rect x={272} y={64} width={72} height={76} rx={5} fill={PAPER} stroke={INK} strokeWidth={2.5} /><rect x={272} y={64} width={72} height={20} fill={RED} stroke={INK} strokeWidth={2.5} /><L p={[288, 58, 288, 70]} w={3} /><L p={[328, 58, 328, 70]} w={3} /><T x={308} y={122} c={RED} b s={26}>1년</T><T x={308} y={164} b s={13}>교정·시험</T></>,
    },
  ],
  pole: [
    {
      h: 276, alt: "길이 12미터 전주를 2미터 묻고, 6미터 떨어진 곳에 지선 근가를 1.5미터 깊이로 묻는다. 지선애자는 지표에서 2.5미터 이상",
      caption: "전주 길이의 1/6을 묻고, 1/2 떨어진 곳에 지선을 답니다. 12[m] 전주의 실제 비율로 그렸습니다.",
      body: pole(["12[m]", "전주 근가", "깊이 0.5[m]", "지선애자", "1/2 = 6[m]", "깊이 1.5[m]", "1/6 = 2[m]"]),
    },
  ],
  meter: [
    {
      h: 224, alt: "단상 2선식 전력량계: 1S와 1L은 1번 선의 CT로, P1과 P2는 PT 2차로 잇고 P2와 1L을 함께 접지",
      caption: "단상 2선식. 갈색은 전류(CT), 파란색은 전압(PT), 녹색은 접지입니다. 이름이 같은 것끼리 잇습니다.",
      body: meter1(),
    },
    {
      h: 340, alt: "3상 4선식 전력량계: 단자 1S P1 2S P2 3S P3 P0 3L 2L 1L을 같은 번호의 CT와 PT에 잇고 P0와 1L 2L 3L을 함께 접지",
      caption: "3상 4선식. 색이 상(1·2·3)입니다. 단자 차례(1S P1 2S P2 3S P3 P0 3L 2L 1L)를 외워 두세요.",
      body: meter3(),
    },
  ],
  misc: [
    {
      h: 206, alt: "케이블 단면: 가운데 도체에서 저항손, 절연체에서 유전체손, 바깥 연피에서 연피손",
      caption: "안에서 바깥으로: 도체는 저항손, 절연체는 유전체손, 금속 껍질(연피)은 연피손입니다.",
      body: <><circle cx={112} cy={104} r={88} fill="#8E8E96" stroke={INK} strokeWidth={2.5} /><circle cx={112} cy={104} r={74} fill="#F6E3BE" stroke={INK} strokeWidth={2} /><circle cx={112} cy={104} r={32} fill="#C98B4B" stroke={INK} strokeWidth={2} />{[0, 60, 120, 180, 240, 300].map((d) => <circle key={d} cx={112 + 19 * Math.cos((d * PI) / 180)} cy={104 + 19 * Math.sin((d * PI) / 180)} r={9} fill="#E0A668" stroke={INK} strokeWidth={1.2} />)}<circle cx={112} cy={104} r={9} fill="#E0A668" stroke={INK} strokeWidth={1.2} />
        <L p={[142, 96, 222, 52]} w={1.5} /><Dot x={142} y={96} r={3} /><L p={[166, 112, 222, 108]} w={1.5} /><Dot x={166} y={112} r={3} /><L p={[186, 136, 222, 164]} w={1.5} /><Dot x={186} y={136} r={3} /><T x={228} y={50} a="start" c={RED} b>저항손</T><T x={228} y={68} a="start" s={13}>도체</T><T x={228} y={106} a="start" c={RED} b>유전체손</T><T x={228} y={124} a="start" s={13}>절연체</T><T x={228} y={162} a="start" c={RED} b>연피손</T><T x={228} y={180} a="start" s={13}>연피(금속 껍질)</T></>,
    },
    {
      h: 200, alt: "전력선의 지락전류가 만든 자기장이 나란한 통신선에 전압을 만든다",
      caption: "지락전류가 만든 자기장이 통신선에 전압을 만듭니다. 멀리, 작게, 빨리 끊는 것이 대책입니다.",
      body: <><Soil y={168} h={32} /><L p={[14, 48, 346, 48]} c={RED} w={5} /><A p={[60, 20, 128, 20]} c={RED} w={2.5} /><T x={136} y={25} a="start" c={RED} b>전력선의 지락전류</T>{[84, 164, 244].map((x) => <g key={x}><ellipse cx={x} cy={82} rx={14} ry={44} fill="none" stroke={BLUE} strokeWidth={1.8} strokeDasharray="5 4" /><polygon points={`${x + 14},88 ${x + 9},78 ${x + 19},78`} fill={BLUE} /></g>)}<T x={124} y={88} s={13} c={BLUE} b>자기장</T><L p={[14, 118, 346, 118]} w={3} /><T x={40} y={146} a="start" b>통신선</T><T x={322} y={146} a="end" s={13}>여기에 전압이 생김 = 장해</T><A p={[314, 52, 314, 116]} both w={1.5} /><T x={306} y={88} a="end" s={13} b>멀리</T>{[30, 330].map((x) => <L key={x} p={[x, 48, x, 168]} w={2} c="#8A7A66" />)}</>,
    },
  ],
}
