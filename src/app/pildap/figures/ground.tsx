import { A, AMP, Arrester, BLUE, Box, Coil, Dot, Earth, GREEN, INK, L, LINE, PAPER, Pe, RED, Res, Ring, RUST, SOFT, Soil, Sub, T, Trafo, type Figure } from "@/app/components/draw"

// 필답 그림: 접지·피뢰·감전. 색은 전선 색 규정과 같게: 갈색 = 상, 파랑 = 중성선(N), 녹색-노란색 = 보호도체(PE).
/** 사람: (x,y) = 머리 가운데. hand = 뻗은 손의 끝 */
const Man = ({ x, y, hand }: { x: number; y: number; hand: [number, number] }) =>
  <g><circle cx={x} cy={y} r={9} fill={PAPER} stroke={INK} strokeWidth={2} /><L p={[x, y + 9, x, y + 42]} /><L p={[x, y + 42, x - 10, y + 72]} /><L p={[x, y + 42, x + 10, y + 72]} /><L p={[x, y + 18, hand[0], hand[1]]} /><L p={[x, y + 18, x + (hand[0] > x ? -13 : 13), y + 36]} /></g>
const Bolt = ({ x, y }: { x: number; y: number }) => <polygon points={[[5, -16], [-7, 3], [-1, 3], [-5, 16], [8, -4], [2, -4]].map(([a, b]) => `${x + a},${y + b}`).join(" ")} fill={RED} />
/** 전선으로 치는 번개 */
const Flash = ({ x, y }: { x: number; y: number }) => <polygon points={[[8, -30], [-8, -8], [0, -8], [-6, 12], [12, -14], [4, -14]].map(([a, b]) => `${x + a},${y + b}`).join(" ")} fill={AMP} stroke={RUST} strokeWidth={1.2} />

export type Kind = "TN-S" | "TN-C" | "TN-C-S" | "TT" | "IT"
/** 접지계통 한 칸. name = 이름 대신 적을 글(문제의 ①②) */
export const Sys = ({ y, k, why, name }: { y: number; k: Kind; why?: string; name?: string }) => {
  const N = y + 42, E = y + 58, mid = k === "TN-C" || k === "TN-C-S", c = mid ? y + 50 : N, tn = k.startsWith("TN")
  return <g>
    {[0, 1, 2].map((i) => <g key={i}><L p={[22, y + 8 + i * 9, 28, y + 8 + i * 9]} /><Coil x={28} y={y + 8 + i * 9} n={3} r={3.6} w={1.8} /><L p={[49.6, y + 8 + i * 9, 324, y + 8 + i * 9]} c={RUST} /><L p={[206 + i * 9, y + 8 + i * 9, 206 + i * 9, y + 86]} c={RUST} w={1.8} /><Dot x={206 + i * 9} y={y + 8 + i * 9} c={RUST} r={3} /></g>)}
    <T x={332} y={y + 22} a="start" c={RUST} b s={13}>L</T>
    {k === "IT" ? <><L p={[22, y + 8, 22, y + 44]} /><rect x={15} y={y + 44} width={14} height={24} fill={PAPER} stroke={INK} strokeWidth={2} strokeDasharray="4 3" /><L p={[22, y + 68, 22, y + 74]} /></> : <L p={[22, y + 8, 22, y + 74]} />}
    <Earth x={22} y={y + 74} />
    {(k === "TN-S" || k === "TT") && <><L p={[22, N, 324, N]} c={BLUE} w={2.5} /><Dot x={22} y={N} /><T x={332} y={N + 5} a="start" c={BLUE} b s={13}>N</T></>}
    {k === "TN-S" && <><Pe p={[22, E, 324, E]} /><Dot x={22} y={E} /></>}
    {k === "TN-C" && <><Pe p={[22, c, 324, c]} w={5} /><L p={[22, c, 324, c]} c={BLUE} w={1.5} /><Dot x={22} y={c} /><T x={329} y={c + 5} a="start" c={GREEN} b s={13}>PEN</T></>}
    {k === "TN-C-S" && <><Pe p={[22, c, 140, c]} w={5} /><L p={[22, c, 140, c]} c={BLUE} w={1.5} /><Dot x={22} y={c} /><T x={92} y={c - 7} c={GREEN} b s={13}>PEN</T><Pe p={[140, c, 156, E, 324, E]} /><L p={[140, c, 156, N, 324, N]} c={BLUE} w={2.5} /><Dot x={140} y={c} r={5} /><T x={332} y={N + 5} a="start" c={BLUE} b s={13}>N</T></>}
    {(k === "TN-S" || k === "TN-C-S") && <T x={332} y={E + 5} a="start" c={GREEN} b s={13}>PE</T>}
    <rect x={196} y={y + 74} width={74} height={28} rx={3} fill="#FBF1E6" stroke={INK} strokeWidth={2} />
    {[0, 1, 2].map((i) => <L key={i} p={[206 + i * 9, y + 74, 206 + i * 9, y + 84]} c={RUST} w={1.8} />)}
    {k !== "IT" && <><L p={[238, k === "TN-C" ? c : N, 238, y + 84]} c={BLUE} /><Dot x={238} y={k === "TN-C" ? c : N} c={BLUE} r={3} /></>}
    {tn ? <><Pe p={[256, k === "TN-C" ? c : E, 256, y + 74]} /><Dot x={256} y={k === "TN-C" ? c : E} c={GREEN} /><Dot x={256} y={y + 74} c={GREEN} /></> : <><Pe p={[256, y + 102, 256, y + 110]} /><Dot x={256} y={y + 102} c={GREEN} /><Earth x={256} y={y + 108} c={GREEN} /></>}
    <T x={233} y={y + 98} s={13}>기기</T>
    <T x={48} y={y + 85} a="start" c={RUST} b s={17}>{name ?? k}</T>{why && <T x={48} y={y + 104} a="start" s={13} c={SOFT}>{why}</T>}{name && k === "IT" && <T x={36} y={y + 61} a="start" s={13}>임피던스</T>}</g>
}

/** 전선에서 SPD까지 A, SPD에서 접지단자까지 B. limit = A + B 아래에 적을 글 */
export const spd = (limit: string) => <><L p={[24, 26, 336, 26]} c={RUST} w={4} /><T x={30} y={48} a="start" s={13} c={RUST} b>전선</T><Dot x={130} y={26} /><Dot x={262} y={26} /><L p={[130, 26, 130, 82]} c={RUST} /><L p={[262, 26, 262, 82]} c={RUST} /><Pe p={[130, 116, 130, 172]} /><Pe p={[262, 116, 262, 172]} /><Box x={102} y={82} w={56} h={34} c={RED}>SPD</Box><Box x={232} y={82} w={60} h={34}>기기</Box>
        <rect x={96} y={168} width={200} height={14} rx={3} fill="#EADCC2" stroke={INK} strokeWidth={2} /><Earth x={196} y={182} /><T x={304} y={180} a="start" s={13}>접지단자</T><A p={[114, 28, 114, 82]} both c={RED} w={1.5} /><A p={[114, 116, 114, 168]} both c={RED} w={1.5} /><T x={102} y={61} a="end" c={RED} b s={16}>A</T><T x={102} y={147} a="end" c={RED} b s={16}>B</T><T x={196} y={141} c={RED} b>A + B</T><T x={196} y={160} c={RED} b s={13}>{limit}</T></>
/** 접지시스템의 도체 네 가지. q = 이름 대신 적을 기호: 보호, 주 본딩, 접지, 보조 본딩(문제용) */
export const bonding = (q?: string[]) => <><Soil y={208} h={60} /><rect x={318} y={14} width={20} height={214} fill="#C9BBA6" stroke={INK} strokeWidth={2} /><T x={328} y={246} s={13}>철골</T>
        <Pe p={[52, 66, 52, 128, 104, 128, 104, 156]} /><Pe p={[152, 58, 152, 156]} /><Box x={20} y={36} w={64} h={30}>기기</Box><Box x={120} y={28} w={64} h={30}>기기</Box><Pe p={[184, 43, 318, 43]} />{q ? <T x={252} y={34} c={RED} b s={17}>{q[3]}</T> : <><T x={252} y={34} c={RUST} b s={13}>보조 등전위본딩용</T><T x={252} y={61} c={RUST} b s={13}>도체</T></>}
        {q ? <><T x={66} y={104} c={RED} b s={17}>{q[0]}</T><T x={138} y={104} c={RED} b s={17}>{q[0]}</T></> : <T x={98} y={104} c={RUST} b>보호도체</T>}<rect x={262} y={92} width={16} height={136} rx={7} fill="#9DB7C9" stroke={INK} strokeWidth={2} /><T x={270} y={246} s={13}>수도관</T><Pe p={[204, 156, 204, 112, 262, 112]} />{q ? <T x={234} y={102} c={RED} b s={17}>{q[1]}</T> : <><T x={230} y={84} c={RUST} b s={13}>주 등전위본딩용</T><T x={234} y={130} c={RUST} b s={13}>도체</T></>}
        <rect x={84} y={154} width={144} height={16} rx={3} fill="#EADCC2" stroke={INK} strokeWidth={2} />{[104, 128, 152, 178, 204].map((x) => <circle key={x} cx={x} cy={162} r={3.5} fill={PAPER} stroke={INK} strokeWidth={1.5} />)}<T x={76} y={167} a="end" s={13} b>접지단자</T><Pe p={[128, 170, 128, 232]} w={5} />{q ? <T x={138} y={196} a="start" c={RED} b s={17}>{q[2]}</T> : <T x={138} y={196} a="start" c={RUST} b>접지도체</T>}<rect x={64} y={232} width={160} height={12} rx={3} fill={AMP} stroke={INK} strokeWidth={2} /><T x={52} y={243} a="end" s={13}>접지극</T></>
/** 지락이 난 기기와 사람: 전원 전압, 전원 접지저항, 외함 접지저항, 인체저항(비우면 사람 없음), 전체 전류, 인체 전류 */
export const touch = (E: string, R2: string, R3: string, R = "", I = "", Im = "") => <><Soil y={196} h={48} /><Ring x={40} y={84} r={18} s={20}>~</Ring><T x={66} y={89} a="start" b s={13}>{E}</T><L p={[40, 66, 40, 34, 206, 34, 206, 74]} c={RUST} w={2.5} /><L p={[40, 102, 40, 128]} /><Res x={40} y={128} w={42} v /><L p={[40, 170, 40, 204]} /><Earth x={40} y={202} /><T x={54} y={146} a="start" b>R<Sub>2</Sub></T><T x={54} y={166} a="start" s={13}>{R2}</T>
        <rect x={172} y={62} width={68} height={62} rx={3} fill="#FBF1E6" stroke={INK} strokeWidth={2.5} /><Ring x={192} y={94} r={12}>M</Ring><Bolt x={212} y={86} /><T x={222} y={116} s={13}>외함</T><L p={[190, 124, 190, 128]} /><Res x={190} y={128} w={42} v /><L p={[190, 170, 190, 204]} /><Earth x={190} y={202} /><T x={176} y={146} a="end" b>R<Sub>3</Sub></T><T x={176} y={166} a="end" s={13}>{R3}</T>
        {R && <><Man x={286} y={104} hand={[242, 100]} /><L p={[286, 176, 286, 204]} d c={RED} /><Earth x={286} y={202} c={RED} /><T x={304} y={128} a="start" b c={RED}>R</T><T x={304} y={146} a="start" s={13} c={RED}>{R}</T><T x={276} y={86} a="start" c={RED} b s={13}>{Im}</T></>}{I && <><A p={[110, 34, 142, 34]} c={RUST} /><T x={126} y={22} c={RUST} b s={13}>{I}</T></>}</>
/** 비접지 계통의 지락 검출: GPT, CLR, SGR, ZCT. q = SGR 대신 적을 글(문제용) */
export const gpt = (q?: string) => <>{[0, 1, 2].map((i) => <L key={i} p={[14, 18 + i * 12, 346, 18 + i * 12]} c={RUST} w={2.5} />)}<ellipse cx={292} cy={30} rx={9} ry={22} fill="none" stroke={BLUE} strokeWidth={3.5} /><T x={292} y={72} c={BLUE} b>ZCT</T>
        {[0, 1, 2].map((i) => { const x = 44 + i * 62; return <g key={i}><L p={[x, 18 + i * 12, x, 82]} /><Dot x={x} y={18 + i * 12} /><Coil x={x} y={82} n={4} r={5} /><L p={[x + 40, 82, x + 40, 66, 216, 66]} /><Coil x={x} y={102} n={4} r={5} flip c={RED} />{i > 0 && <Dot x={x + 40} y={66} />}{i < 2 && <L p={[x + 40, 102, x + 40, 118, x + 62, 118, x + 62, 102]} c={RED} />}</g> })}<L p={[216, 66, 226, 66, 226, 82]} /><Earth x={226} y={80} /><T x={8} y={92} a="start" b s={13}>GPT</T>
        <L p={[44, 102, 32, 102, 32, 214, 76, 214]} c={RED} /><L p={[32, 164, 76, 164]} c={RED} /><Dot x={32} y={164} c={RED} /><L p={[208, 102, 218, 102, 218, 214, 160, 214]} c={RED} /><L p={[218, 164, 160, 164]} c={RED} /><Dot x={218} y={164} c={RED} /><Box x={76} y={149} w={84} h={30} c={RED}>CLR</Box><Box x={76} y={199} w={84} h={30} f="#FBE3CC">{q ?? "SGR"}</Box>
        <L p={[301, 30, 326, 30, 326, 246, 118, 246, 118, 229]} c={BLUE} d /><T x={232} y={150} a="start" s={13} c={RED} b>오픈델타</T><T x={232} y={168} a="start" s={13} c={SOFT}>(3차)</T>{!q && <><T x={232} y={210} a="start" s={13}>지락이 난</T><T x={232} y={228} a="start" s={13}>선로만 끊음</T></>}</>

export const GROUND: Record<string, Figure[]> = {
  system: [
    {
      h: 366, alt: "TN-S는 N과 PE가 두 줄, TN-C는 PEN 한 줄, TN-C-S는 앞은 한 줄이고 뒤에서 갈라진다. 셋 모두 외함이 전원의 접지점까지 이어진다",
      caption: "TN 세 가지: 기기의 외함이 녹색-노란색 선으로 전원까지 이어져 있습니다. N(파랑)과 PE의 줄 수만 보세요.",
      body: <><Sys y={4} k="TN-S" why="끝까지 두 줄" /><L p={[8, 120, 352, 120]} c={LINE} w={1.5} /><Sys y={126} k="TN-C" why="끝까지 한 줄(PEN)" /><L p={[8, 242, 352, 242]} c={LINE} w={1.5} /><Sys y={250} k="TN-C-S" why="가다가 갈라짐" /></>,
    },
    {
      h: 278, alt: "TT는 전원도 접지하고 외함도 따로 접지. IT는 전원을 대지에서 절연하거나 임피던스를 통해 접지하고 외함은 따로 접지",
      caption: "TT와 IT는 외함을 따로 땅에 접지합니다. 전원 쪽이 바로 접지면 TT, 절연이거나 임피던스를 거치면 IT입니다.",
      body: <><Sys y={4} k="TT" why="전원도, 외함도 접지" /><L p={[8, 138, 352, 138]} c={LINE} w={1.5} /><Sys y={146} k="IT" why="전원은 임피던스 접지" /></>,
    },
  ],
  bonded: [
    {
      h: 292, alt: "단독접지는 네 설비가 각각, 공통접지는 고압과 저압만 묶고, 통합접지는 네 설비를 모두 묶는다",
      caption: "전력설비(고압·저압)만 묶으면 공통, 통신과 피뢰까지 모두 묶으면 통합입니다.",
      body: <>{[["단독접지", "각각 따로"], ["공통접지", "전력만 묶음"], ["통합접지", "모두 묶음"]].map(([n, d], k) => { const y = 6 + k * 98, X = [116, 178, 240, 302]; return <g key={n}><T x={8} y={y + 22} a="start" b c={k === 2 ? RED : INK}>{n}</T><T x={8} y={y + 42} a="start" s={13} c={SOFT}>{d}</T>{k === 2 && <T x={8} y={y + 64} a="start" s={13} c={RED} b>+ SPD 설치</T>}
        {["고압", "저압", "통신", "피뢰"].map((t, i) => <g key={t}><Pe p={[X[i] + 24, y + 30, X[i] + 24, y + 52]} />{(k === 0 || (k === 1 && i > 1)) && <Earth x={X[i] + 24} y={y + 50} />}<Box x={X[i]} y={y + 4} w={48} h={26} f={i < 2 ? "#FBE3CC" : i === 2 ? "#D5E3EE" : "#F3D3CC"}>{t}</Box></g>)}
        {k === 1 && <><Pe p={[140, y + 52, 202, y + 52]} /><Earth x={171} y={y + 52} /></>}{k === 2 && <><Pe p={[140, y + 52, 326, y + 52]} /><Earth x={233} y={y + 52} /></>}{k < 2 && <L p={[8, y + 86, 352, y + 86]} c={LINE} w={1.5} />}</g> })}</>,
    },
    {
      h: 226, alt: "전선에서 SPD까지 A, SPD에서 접지단자까지 B. 둘을 더해 0.5미터 이하",
      caption: "SPD에 이은 두 선(A와 B)을 더해 0.5[m] 이하로 짧게 합니다. 길면 기기를 지키지 못합니다.",
      body: spd("0.5[m] 이하"),
    },
  ],
  electrode: [
    {
      h: 250, alt: "접지극은 땅속 0.75미터보다 깊이, 접지도체는 지하 0.75미터부터 지표 위 2미터까지 합성수지관으로 덮는다. 철주에서는 밑면 아래 0.3미터 또는 옆으로 1미터",
      caption: "왼쪽은 보통의 접지극, 오른쪽은 철주 같은 금속체를 따라 묻을 때입니다.",
      body: <><Soil y={120} h={130} /><L p={[180, 8, 180, 242]} c={LINE} w={1.5} />
        <Pe p={[62, 12, 62, 200]} /><rect x={54} y={32} width={16} height={121} rx={3} fill="#9DB7C9" stroke={INK} strokeWidth={1.8} /><rect x={57} y={168} width={10} height={62} rx={2} fill={AMP} stroke={INK} strokeWidth={1.8} />
        <A p={[92, 32, 92, 120]} both w={1.5} /><T x={100} y={72} a="start" b>2[m]</T><T x={100} y={92} a="start" s={13}>합성수지관</T><A p={[92, 120, 92, 153]} both w={1.5} /><L p={[72, 153, 100, 153]} d w={1.2} c={SOFT} /><T x={100} y={142} a="start" b>0.75[m]</T><T x={80} y={204} a="start" b s={13}>접지극</T><T x={80} y={222} a="start" s={13}>(0.75[m] 아래)</T>
        <L p={[218, 12, 218, 172]} w={7} c="#8A7A66" /><rect x={206} y={168} width={24} height={8} fill="#8A7A66" /><T x={228} y={32} a="start" s={13}>철주</T>
        <rect x={213} y={206} width={10} height={36} rx={2} fill={AMP} stroke={INK} strokeWidth={1.8} /><A p={[238, 176, 238, 206]} both w={1.5} c={RED} /><T x={246} y={196} a="start" c={RED} b>0.3[m] 이상</T><T x={246} y={232} a="start" s={13}>밑면보다 깊이</T><rect x={316} y={132} width={10} height={40} rx={2} fill={AMP} stroke={INK} strokeWidth={1.8} /><A p={[222, 146, 316, 146]} both w={1.5} c={RED} /><T x={268} y={166} c={RED} b s={13}>1[m] 이상</T><T x={262} y={98} s={13}>둘 가운데 하나</T></>,
    },
  ],
  terms: [
    {
      h: 268, alt: "메인 접지단자에 보호도체, 주 등전위본딩용 도체, 접지도체가 모이고 기기와 철골 사이는 보조 등전위본딩용 도체로 잇는 그림",
      caption: "접지단자에서 기기로 가면 보호도체, 수도관으로 가면 주 등전위본딩, 땅으로 가면 접지도체입니다.",
      body: bonding(),
    },
  ],
  lps: [
    {
      h: 268, alt: "건물 위로 굴린 공이 닿는 곳에 수뢰부, 벽을 따라 인하도선, 땅속에 접지극",
      caption: "공(회전구체)이 닿는 곳은 번개가 칠 수 있습니다. 거기에 수뢰부를 두고, 인하도선으로 내려 땅에 흘립니다.",
      body: <g transform="translate(0 22)"><Soil y={200} h={46} /><rect x={92} y={72} width={150} height={128} fill="#F3E7D3" stroke={INK} strokeWidth={2} />{[0, 1, 2].map((r) => [0, 1, 2].map((q) => <rect key={`${r}${q}`} x={114 + q * 42} y={92 + r * 34} width={22} height={18} fill="#D5E3EE" />))}
        {[[289, 155], [45, 155], [167, 27]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={45} fill="#D5E3EE" stroke={BLUE} strokeWidth={2} />)}<T x={167} y={32} c={BLUE} b s={13}>회전구체</T><T x={289} y={150} c={BLUE} s={13}>반지름 r</T><A p={[289, 155, 321, 187]} c={BLUE} w={1.5} />
        <L p={[92, 72, 242, 72]} c={RUST} w={5} /><L p={[92, 72, 92, 226]} c={RUST} w={4} /><L p={[242, 72, 242, 226]} c={RUST} w={4} /><L p={[74, 228, 110, 228]} c={RUST} w={6} /><L p={[224, 228, 260, 228]} c={RUST} w={6} /><T x={250} y={66} a="start" c={RUST} b>① 수뢰부</T><T x={100} y={193} a="start" c={RUST} b>② 인하도선</T><T x={167} y={234} c={RUST} b>③ 접지극</T></g>,
    },
    {
      h: 176, alt: "회전구체 반지름은 1등급 20, 2등급 30, 3등급 45, 4등급 60미터",
      caption: "등급이 높을수록 공이 작아 구석까지 닿습니다. 그만큼 그물망도 촘촘합니다. 그림의 크기는 실제 비율입니다.",
      body: <>{[["Ⅰ", 20, "5×5"], ["Ⅱ", 30, "10×10"], ["Ⅲ", 45, "15×15"], ["Ⅳ", 60, "20×20"]].map(([g, r, m], i) => { const R = Number(r) * 0.98, x = [30, 96, 187, 299][i]; return <g key={g}><circle cx={x} cy={126 - R} r={R} fill="#D5E3EE" stroke={BLUE} strokeWidth={2} /><T x={x} y={131 - R} b c={BLUE}>{r}</T><T x={x} y={148} b>{g}</T><T x={x} y={168} s={13} c={SOFT}>{m}</T></g> })}<L p={[6, 127, 354, 127]} c={SOFT} /></>,
    },
  ],
  building: [
    {
      h: 292, alt: "높이 75미터 건물. 맨 위에 25센티미터 이상 솟은 돌침, 5분의 4 지점인 60미터부터 꼭대기까지 측면 수뢰부, 동선 50제곱밀리미터, 철골 저항 0.2옴",
      caption: "60[m]를 넘는 건물은 높이의 4/5 지점부터 꼭대기까지 옆면에도 수뢰부를 둡니다.",
      body: <><Soil y={256} h={36} /><rect x={132} y={56} width={96} height={200} fill="#F3E7D3" stroke={INK} strokeWidth={2} /><rect x={132} y={56} width={96} height={40} fill="#F8CFA4" stroke={INK} strokeWidth={2} />{[0, 1, 2, 3, 4].map((r) => [0, 1, 2].map((q) => <rect key={`${r}${q}`} x={146 + q * 25} y={106 + r * 24} width={16} height={13} fill="#D5E3EE" />))}
        <L p={[180, 56, 180, 24]} c={RUST} w={4} /><polygon points="180,12 175,26 185,26" fill={RUST} /><A p={[196, 24, 196, 56]} both w={1.5} /><T x={204} y={44} a="start" b>25[㎝] 이상</T>{[62, 76, 90].map((y) => <g key={y}><L p={[120, y, 132, y]} c={RUST} w={4} /><L p={[228, y, 240, y]} c={RUST} w={4} /></g>)}<T x={180} y={81} b s={13}>측면 수뢰부</T>
        <L p={[132, 56, 132, 272]} c={RUST} w={4} /><L p={[116, 274, 148, 274]} c={RUST} w={6} /><T x={122} y={186} a="end" c={RUST} b>동선</T><T x={122} y={206} a="end" c={RUST} b>50[㎟] 이상</T>
        <L p={[244, 96, 330, 96]} d w={1.2} c={SOFT} /><A p={[320, 96, 320, 256]} both w={1.5} /><T x={312} y={172} a="end" b>높이의</T><T x={312} y={192} a="end" b>4/5</T><T x={250} y={88} a="start" c={RED} b>여기부터</T><T x={180} y={246} s={13} b>철골 0.2[Ω] 이하</T></>,
    },
  ],
  shock: [
    {
      h: 206, alt: "왼쪽 사람은 전선에 직접 닿고(기본보호), 오른쪽 사람은 고장 난 기기의 외함에 닿는다(고장보호)",
      caption: "전기가 원래 흐르는 곳에 닿으면 기본보호, 고장 나서 흐르는 곳에 닿으면 고장보호입니다.",
      body: <><Soil y={172} h={34} /><L p={[180, 8, 180, 166]} c={LINE} w={1.5} /><T x={88} y={22} b c={RUST}>기본보호</T><T x={270} y={22} b c={RUST}>고장보호</T><L p={[14, 58, 166, 58]} c={RUST} w={4} /><T x={18} y={48} a="start" s={13} c={RUST}>충전부(전선)</T><Man x={66} y={100} hand={[104, 62]} /><Bolt x={112} y={70} /><T x={128} y={114} a="start" s={13}>직접</T><T x={128} y={132} a="start" s={13}>접촉</T>
        <L p={[194, 48, 292, 48, 292, 84]} c={RUST} w={3} /><rect x={262} y={78} width={66} height={94} rx={3} fill="#FBF1E6" stroke={INK} strokeWidth={2.5} /><Ring x={294} y={102} r={17} c={RUST}>M</Ring><Bolt x={272} y={124} /><Man x={220} y={100} hand={[260, 128]} /><T x={296} y={156} s={13}>외함</T></>,
    },
    {
      h: 244, alt: "220볼트 전원, 전원 접지저항 5옴, 외함 접지저항 50옴과 인체저항 1000옴이 병렬인 회로",
      caption: "외함의 접지(R₃)와 사람(R)이 나란히 붙은 회로입니다. 대부분은 R₃로 흐르고 사람에게는 0.199[A]가 흐릅니다.",
      body: touch("220[V]", "5[Ω]", "50[Ω]", "1,000[Ω]", "4.181[A]", "0.199[A]"),
    },
  ],
  ungrounded: [
    {
      h: 268, alt: "GPT 3차 오픈델타 양 끝에 CLR과 SGR이 병렬로, 선로에는 ZCT를 달아 SGR로 보낸다",
      caption: "GPT는 전압을, ZCT는 전류를 SGR에 알려 줍니다. CLR은 오픈델타에 SGR과 나란히 답니다.",
      body: gpt(),
    },
  ],
  arrester: [
    {
      h: 262, alt: "가공전선로를 따라 발전소·변전소 인입구와 인출구, 배전용 변압기, 수용장소 인입구, 지중전선로와 만나는 곳에 피뢰기를 단 그림",
      caption: "가공전선이 설비와 만나는 네 곳입니다. 번개는 가공전선을 타고 들어옵니다.",
      body: <><Soil y={196} h={66} /><L p={[0, 58, 352, 58]} c={RUST} w={3} /><Flash x={150} y={48} /><T x={170} y={24} a="start" s={13} c={RUST} b>가공전선</T>
        <rect x={34} y={126} width={56} height={70} fill="#F3E7D3" stroke={INK} strokeWidth={2} /><T x={62} y={158} s={13}>발전소</T><T x={62} y={176} s={13}>변전소</T><L p={[22, 58, 22, 142, 34, 142]} c={RUST} /><L p={[102, 58, 102, 142, 90, 142]} c={RUST} />{[22, 102].map((x) => <g key={x}><Dot x={x} y={142} c={RUST} /><L p={[x, 142, x, 152]} /><Arrester x={x} y={152} w={14} h={26} /><Earth x={x} y={178} /></g>)}<T x={62} y={104} c={RED} b s={17}>①</T>
        <L p={[176, 58, 176, 196]} w={5} c="#8A7A66" /><L p={[158, 58, 158, 92]} c={RUST} /><Dot x={158} y={82} c={RUST} /><Trafo x={158} y={102} r={10} /><L p={[158, 82, 138, 82, 138, 94]} c={RUST} /><Arrester x={138} y={94} w={14} h={26} /><Earth x={138} y={120} /><T x={184} y={112} a="start" s={13}>배전용</T><T x={184} y={130} a="start" s={13}>변압기</T><T x={198} y={92} c={RED} b s={17}>②</T>
        <polygon points="240,150 268,128 296,150" fill="#E0B98E" stroke={INK} strokeWidth={2} /><rect x={244} y={150} width={48} height={46} fill="#F3E7D3" stroke={INK} strokeWidth={2} /><T x={268} y={178} s={13}>수용가</T><L p={[230, 58, 230, 158, 244, 158]} c={RUST} /><Dot x={230} y={158} c={RUST} /><Arrester x={230} y={162} w={14} h={24} /><Earth x={230} y={186} /><T x={268} y={114} c={RED} b s={17}>③</T>
        <L p={[336, 58, 336, 232, 200, 232]} c={RUST} w={4} /><L p={[349, 50, 349, 196]} w={5} c="#8A7A66" /><Dot x={336} y={84} c={RUST} /><L p={[336, 84, 314, 84]} c={RUST} /><Arrester x={314} y={84} w={14} h={24} /><Earth x={314} y={108} /><T x={314} y={154} c={RED} b s={17}>④</T><T x={270} y={252} s={13}>지중전선로</T></>,
    },
  ],
}
