import { A, AMP, Arrester, Axes, BLUE, Box, C, Cap, Coil, Diode, Dot, Earth, GREEN, INK, L, LINE, PAPER, path, RED, Res, Ring, RUST, SOFT, Soil, Sub, Sw, T, Trafo, type Figure } from "@/app/components/draw"

// 필답 그림: 수변전설비·기기. 결선도는 전기가 들어오는 차례(위 → 아래)로 그린다.
const PI = Math.PI
/** 변류기 고리 */
const Ct = ({ x, y }: { x: number; y: number }) => <ellipse cx={x} cy={y} rx={11} ry={6} fill="none" stroke={RUST} strokeWidth={3} />
/** 축전지: 위가 + */
const Cell = ({ x, y }: { x: number; y: number }) => <g><rect x={x - 14} y={y - 14} width={28} height={28} fill={PAPER} /><L p={[x - 13, y - 11, x + 13, y - 11]} /><L p={[x - 6, y - 4, x + 6, y - 4]} w={4} /><L p={[x - 13, y + 3, x + 13, y + 3]} /><L p={[x - 6, y + 10, x + 6, y + 10]} w={4} /></g>
/** 결선도 옆 글: 이름과 하는 일 */
const Tag = ({ x, y, n, d }: { x: number; y: number; n: string; d?: string }) => <><T x={x} y={y} a="start" b>{n}</T>{d && <T x={x} y={y + 17} a="start" s={13} c={SOFT}>{d}</T>}</>

/** 발전기 두 대의 전압을 겹친 칸 */
const Pair = ({ x, y, name, bad, f }: { x: number; y: number; name: string; bad: string; f: (t: number) => number }) =>
  <g><T x={x + 78} y={y} b s={13}>{name}</T><L p={[x, y + 44, x + 156, y + 44]} c={LINE} w={1.5} /><C a={0} b={4 * PI} at={(t) => [x + t * 12.4, y + 44 - 26 * Math.sin(t)]} w={2.5} /><C a={0} b={4 * PI} n={200} at={(t) => [x + t * 12.4, y + 44 - 26 * f(t)]} c={BLUE} w={2} /><T x={x + 78} y={y + 92} c={RED} b s={13}>{bad}</T></g>

/** 간이수전설비 결선도. q = 하는 일을 적지 않음(문제용) */
export const simple = (q?: boolean) => <><T x={132} y={16} b s={13}>인입구</T><Sw x={132} y={22} h={44} /><Tag x={152} y={42} n="ASS" d={q ? undefined : "자동고장구분개폐기"} /><L p={[132, 66, 132, 82]} /><Dot x={132} y={76} /><L p={[132, 76, 52, 76]} /><Sw x={52} y={76} h={44} /><Arrester x={52} y={120} w={20} h={36} /><Earth x={52} y={156} /><T x={36} y={103} a="end" b>DS</T><T x={34} y={143} a="end" b>LA</T>{!q && <><T x={52} y={196} s={13} c={SOFT}>DS는</T><T x={52} y={213} s={13} c={SOFT}>생략 가능</T></>}
        <Sw x={132} y={82} h={44} fuse /><Tag x={152} y={102} n="PF" d={q ? undefined : "전력퓨즈: 단락전류 차단"} /><L p={[132, 126, 132, 142]} /><L p={[160, 156, 184, 156]} /><Box x={104} y={142} w={56} h={28} f="#FBE3CC">MOF</Box><Box x={184} y={144} w={32} h={24} f="#D5E3EE">Wh</Box><T x={224} y={153} a="start" b>전력량계</T><T x={224} y={171} a="start" s={13} c={SOFT}>MOF가 전압·전류를</T><T x={224} y={188} a="start" s={13} c={SOFT}>줄여서 보냄</T>
        <L p={[132, 170, 132, 212]} /><Trafo x={132} y={226} r={14} /><Tag x={156} y={232} n="수전용 변압기" d="22.9[kV]를 쓰는 전압으로" /><L p={[132, 258, 132, 280]} /><L p={[132, 304, 132, 316]} /><path d="M132 283q16 9 0 18" fill="none" stroke={INK} strokeWidth={2.5} />{[281, 303].map((y) => <circle key={y} cx={132} cy={y} r={3} fill={PAPER} stroke={INK} strokeWidth={1.8} />)}<Tag x={156} y={290} n="저압 차단기" d="ACB, MCCB" /><A p={[132, 310, 132, 340]} /><T x={132} y={358} b>부하</T></>
/** 특고압 수전설비 표준 결선도. q = "이름"(OCGR 풀이를 뺌), "심벌"(LA·MOF 자리를 비움). 문제용 */
export const standard = (q?: "이름" | "심벌") => <><T x={112} y={16} b s={13}>인입구</T><Sw x={112} y={20} h={42} /><T x={130} y={46} a="start" b>DS</T><L p={[112, 62, 112, 76]} /><Dot x={112} y={70} /><L p={[112, 70, 40, 70]} /><Sw x={40} y={70} h={42} /><T x={58} y={96} a="start" b>DS</T>{q === "심벌" ? <Box x={27} y={116} w={26} h={28} c={RED}>㉠</Box> : <Arrester x={40} y={112} w={20} h={36} />}{q === "심벌" && <><L p={[40, 112, 40, 116]} /><L p={[40, 144, 40, 148]} /></>}<T x={56} y={136} a="start" b>LA</T><Earth x={40} y={148} />
        <Sw x={112} y={76} h={42} fuse /><T x={130} y={102} a="start" b>PF</T><L p={[112, 118, 112, 166]} /><L p={[138, 134, 166, 134]} /><Box x={86} y={121} w={52} h={26} f={q === "심벌" ? PAPER : "#FBE3CC"} c={q === "심벌" ? RED : INK}>{q === "심벌" ? "㉡" : "MOF"}</Box><Box x={166} y={123} w={32} h={22} f="#D5E3EE">Wh</Box><T x={206} y={139} a="start" s={13}>전력량계</T>
        <Dot x={112} y={164} /><L p={[112, 164, 156, 164]} /><g transform="rotate(-90 156 164)"><Sw x={156} y={164} h={40} fuse /></g><L p={[196, 164, 210, 164]} /><Trafo x={219} y={164} r={9} h /><L p={[240, 164, 268, 164]} /><Ring x={281} y={164} r={13}>V</Ring><T x={176} y={188} s={13} c={SOFT}>COS·PF</T><T x={225} y={188} b>PT</T><T x={302} y={169} a="start" s={13} c={SOFT}>전압계</T>
        <L p={[112, 164, 112, 200]} /><rect x={92} y={196} width={40} height={42} fill={PAPER} stroke={INK} strokeWidth={2} /><Sw x={112} y={196} h={42} /><T x={84} y={222} a="end" b s={16}>CB</T><L p={[112, 238, 112, 292]} /><Ct x={112} y={262} /><T x={92} y={267} a="end" b>CT</T><Coil x={150} y={202} n={3} r={5} v c={RED} /><L p={[136, 217, 148, 217]} d w={1.5} c={RED} /><L p={[150, 232, 150, 238, 306, 238, 306, 246]} c={RED} d /><L p={[184, 238, 184, 246]} c={RED} /><T x={162} y={222} a="start" s={13} c={RED} b>트립코일</T>
        <L p={[123, 262, 284, 262]} c={RUST} /><Ring x={184} y={262} r={17} s={13}>OCR</Ring><Ring x={236} y={262} r={15}>A</Ring><Ring x={306} y={262} r={22} s={13}>OCGR</Ring>{!q && <T x={306} y={300} s={13} c={SOFT}>지락과전류</T>}
        <L p={[20, 294, 214, 294]} w={4} /><Dot x={112} y={294} /><T x={222} y={318} a="start" s={13} c={SOFT}>모선</T>{[44, 112, 180].map((x) => <g key={x}><Sw x={x} y={294} h={42} fuse /><Trafo x={x} y={346} r={10} /><A p={[x, 369, x, 390]} w={1.8} /><T x={x} y={407} s={13}>부하</T></g>)}<T x={204} y={340} a="start" s={13}>COS·PF 또는 CB</T><T x={204} y={363} a="start" s={13}>변압기</T></>
/** UPS 구성도. q = 이름 대신 적을 기호: 축전지, DC 필터, 인버터(문제용) */
export const upsLine = (q?: string[]) => <><L p={[8, 76, 352, 76]} w={2.5} /><A p={[38, 40, 300, 40]} c={BLUE} w={2.5} /><T x={169} y={30} c={BLUE} b s={13}>평소</T><Box x={46} y={54} w={62} h={44} f="#D5E3EE" /><Diode x={77} y={76} deg={0} /><T x={77} y={118} b>컨버터</T><T x={77} y={136} s={13} c={SOFT}>교류→직류</T>
        <Box x={164} y={54} w={66} h={44} f={PAPER} /><Coil x={172} y={72} n={3} r={5} /><L p={[164, 72, 172, 72]} /><L p={[202, 72, 230, 72]} /><Dot x={214} y={72} r={3} /><L p={[214, 72, 214, 80]} /><L p={[206, 80, 222, 80]} w={2.5} /><L p={[206, 85, 222, 85]} w={2.5} /><L p={[214, 85, 214, 93]} />{q ? <T x={197} y={120} b c={RED} s={17}>{q[1]}</T> : <><T x={197} y={118} b>DC 필터</T><T x={197} y={136} s={13} c={SOFT}>파형을 고르게</T></>}
        <Box x={262} y={54} w={62} h={44} f="#FBE3CC" /><L p={[272, 66, 282, 66, 288, 82, 304, 82]} /><A p={[304, 82, 312, 64]} /><L p={[284, 87, 308, 87]} w={2.5} />{q ? <T x={293} y={120} b c={RED} s={17}>{q[2]}</T> : <><T x={293} y={118} b>인버터</T><T x={293} y={136} s={13} c={SOFT}>직류→교류</T></>}<T x={22} y={66} s={13}>교류</T><T x={342} y={66} s={13}>교류</T>
        <Dot x={136} y={76} c={RED} /><L p={[136, 76, 136, 166]} c={RED} w={3} /><Cell x={136} y={180} />{q ? <T x={158} y={186} a="start" b c={RED} s={17}>{q[0]}</T> : <><T x={158} y={178} a="start" c={RED} b>축전지</T><T x={158} y={196} a="start" s={13} c={RED}>정전 때 여기서 나감</T></>}<A p={[125, 162, 125, 104]} c={RED} w={2.5} /></>
/** 축전지실. n = 개폐기, 과전류보호장치, 환기장치 앞에 적을 번호 */
export const batteryRoom = (n = ["①", "②", "③"]) => <><rect x={16} y={20} width={328} height={160} fill="#F3E7D3" stroke={INK} strokeWidth={2.5} /><rect x={34} y={12} width={48} height={22} rx={3} fill="#D5E3EE" stroke={INK} strokeWidth={2} /><path d="M58 23l-14 -6v12zM58 23l14 -6v12z" fill={BLUE} />{[52, 66, 80].map((x, i) => <C key={x} a={0} b={1} at={(t) => [x + 5 * Math.sin(t * 9 + i), 112 - t * 62]} c={BLUE} w={1.8} />)}<T x={96} y={48} a="start" c={BLUE} b>{n[2]} 환기장치</T><T x={96} y={66} a="start" s={13}>폭발성 가스를 내보냄</T>
        {[0, 1, 2].map((i) => <g key={i}><rect x={34 + i * 36} y={126} width={32} height={40} rx={2} fill="#C9BBA6" stroke={INK} strokeWidth={2} /><L p={[42 + i * 36, 126, 42 + i * 36, 120]} w={4} c={RED} /><L p={[58 + i * 36, 126, 58 + i * 36, 120]} w={4} /></g>)}<L p={[42, 120, 42, 104, 176, 104]} c={RED} /><g transform="rotate(-90 176 104)"><Sw x={176} y={104} h={40} /></g><Box x={228} y={92} w={36} h={24} c={RED}>CB</Box><L p={[216, 104, 228, 104]} c={RED} /><A p={[264, 104, 336, 104]} c={RED} />
        <T x={196} y={136} b s={13}>{n[0]} 개폐기</T><T x={196} y={152} s={13} c={SOFT}>30[V] 초과</T><T x={278} y={136} b s={13}>{n[1]} 과전류</T><T x={278} y={152} b s={13}>보호장치</T><T x={300} y={96} s={13} c={SOFT}>옥내로</T></>

export const EQUIPMENT: Record<string, Figure[]> = {
  intake: [
    {
      h: 366, alt: "간이수전설비: 인입구, ASS, 갈라져서 DS와 피뢰기, PF, MOF와 전력량계, 변압기, 저압 차단기, 부하 차례",
      caption: "간이수전설비. 위에서 아래로 끊고(ASS·PF), 재고(MOF), 낮추고(변압기), 다시 끊습니다.",
      body: simple(),
    },
    {
      h: 414, alt: "특고압 수전설비 표준 결선도: 인입구, DS, 피뢰기 갈래, PF, MOF, PT 갈래, CB, CT와 계전기, 모선, COS 또는 PF, 변압기 차례",
      caption: "표준 결선도. MOF 다음에 PT가 갈라지고, 차단기(CB) 다음에 CT가 있어 계전기가 CB를 끊게 합니다.",
      body: standard(),
    },
  ],
  fuse: [
    {
      h: 238, alt: "가로는 시간, 세로는 정격의 배수. C는 0.002초에 70배, T는 0.1초에 10배, M은 10초에 5배",
      caption: "짧게 흐를수록 더 큰 전류를 견뎌야 합니다. 콘덴서는 아주 크고 짧게, 전동기는 작지만 오래 흐릅니다.",
      body: (() => { const x = (s: number) => 48 + (Math.log10(s) + 3) * 60, y = (k: number) => 192 - Math.log10(k) * 84; return <><Axes x={48} y={192} w={304} h={184} />{[1, 10, 100].map((k) => <g key={k}><T x={42} y={y(k) + 5} a="end" s={13} c={SOFT}>{k}</T><L p={[44, y(k), 48, y(k)]} c={SOFT} w={1.5} /></g>)}{[[0.001, "0.001"], [0.1, "0.1"], [10, "10초"]].map(([s, t]) => <T key={t} x={x(Number(s))} y={210} s={13} c={SOFT}>{t}</T>)}<T x={50} y={230} a="start" s={13} c={SOFT}>세로: 정격전류의 몇 배, 가로: 흐르는 시간</T>
        {([[10, 5, "M 전동기용", "5배 · 10초", "10,000회", GREEN], [0.1, 10, "T 변압기용", "10배 · 0.1초", "100회", RUST], [0.002, 70, "C 콘덴서용", "70배 · 0.002초", "100회", BLUE]] as [number, number, string, string, string, string][]).map(([s, k, n, d, e, c], i) => { const X = x(s), Y = y(k), up = i === 0, q = { x: up ? X + 8 : X + 13, a: up ? "middle" as const : "start" as const }, ty = up ? Y - 50 : Y + 2; return <g key={n}><L p={[48, Y, X, Y, X, 192]} d w={1.2} c={c} />{i === 1 && <rect x={X + 11} y={ty + 21} width={42} height={16} fill={PAPER} />}<Dot x={X} y={Y} c={c} r={7} /><T {...q} y={ty} b c={c}>{n}</T><T {...q} y={ty + 17} s={13}>{d}</T><T {...q} y={ty + 34} s={13}>{e}</T></g> })}</> })(),
    },
    {
      h: 176, alt: "한류형은 단락전류가 최대가 되기 전에 끊고, 비한류형은 전류가 0이 되는 때에 끊는다",
      caption: "점선은 퓨즈가 없을 때의 단락전류입니다. 한류형은 다 커지기 전에 눌러서 끊습니다.",
      body: <>{[[14, "한류형", "전압 0점에서 끊음"], [194, "비한류형", "전류 0점에서 끊음"]].map(([X, n, d], k) => { const x = Number(X), at = (t: number): [number, number] => [x + t * 36, 128 - 78 * Math.sin(t)]; return <g key={x}><T x={x + 76} y={20} b>{n}</T><path d={k ? path(at, 0, PI) + "Z" : path(at, 0, 0.72) + `L${x + 66} 128Z`} fill="#FBE3CC" stroke={RUST} strokeWidth={2.5} /><C a={0} b={3.45} at={at} c={SOFT} w={1.5} d /><L p={[x, 128, x + 152, 128]} c={SOFT} w={1.5} /><Dot x={k ? x + PI * 36 : x + 66} y={128} c={RED} r={6} /><T x={x + 76} y={168} c={RED} b s={13}>{d}</T></g> })}</>,
    },
  ],
  breaker: [
    {
      h: 212, alt: "설계전류 40, 차단기 정격 50, 전선 허용전류 60암페어 차례. 확실히 동작하는 전류 72.5는 허용전류의 1.45배인 87보다 작다",
      caption: "쓰는 전류 ≤ 차단기 ≤ 전선. 이 차례가 지켜지면 전선이 타기 전에 차단기가 먼저 떨어집니다.",
      body: (() => { const x = (a: number) => 20 + a * 3.55; return <>{([[40, "I", "B", "쓰는 전류", "#D5E3EE", 20], [50, "I", "n", "차단기 정격", "#F3B98A", 60], [60, "I", "Z", "전선 허용전류", "#C9DDC5", 100]] as [number, string, string, string, string, number][]).map(([v, a, b, t, f, y]) => <g key={b}><rect x={20} y={y} width={x(v) - 20} height={28} rx={3} fill={f} /><T x={28} y={y + 19} a="start" b>{a}<Sub>{b}</Sub> {t}</T><T x={x(v) + 8} y={y + 19} a="start">{v}[A]</T></g>)}<L p={[20, 10, 20, 196]} c={SOFT} w={1.5} />
        <rect x={20} y={144} width={x(72.5) - 20} height={22} rx={3} fill="#F3B98A" /><T x={28} y={160} a="start" s={13} b>I<Sub>2</Sub> 확실히 떨어지는 전류 72.5</T><rect x={20} y={170} width={x(87) - 20} height={22} rx={3} fill="#C9DDC5" /><T x={28} y={186} a="start" s={13} b>1.45 × I<Sub>Z</Sub> = 87</T></> })(),
    },
    {
      h: 176, alt: "순시트립 범위. B형 3에서 5배, C형 5에서 10배, D형 10에서 20배",
      caption: "기동전류가 큰 부하일수록 C형, D형을 씁니다. B형을 쓰면 켤 때마다 떨어집니다.",
      body: (() => { const x = (k: number) => 30 + k * 15.4; return <>{[0, 3, 5, 10, 20].map((k) => <g key={k}><L p={[x(k), 16, x(k), 140]} c={LINE} w={1.2} /><T x={x(k)} y={158} s={13} c={SOFT}>{k}</T></g>)}<L p={[30, 140, 344, 140]} c={SOFT} /><rect x={48} y={102} width={132} height={24} fill={PAPER} />{([["B형", 3, 5, 24, "전등·콘센트"], ["C형", 5, 10, 62, "보통의 전동기"], ["D형", 10, 20, 100, "기동전류가 아주 큰 부하"]] as [string, number, number, number, string][]).map(([n, a, b, y, d]) => <g key={n}><rect x={x(a)} y={y} width={x(b) - x(a)} height={28} rx={3} fill={RUST} /><T x={(x(a) + x(b)) / 2} y={y + 19} c="#fff" b s={13}>{n}</T><T x={n === "D형" ? x(a) - 8 : x(b) + 8} y={y + 19} a={n === "D형" ? "end" : "start"} s={13}>{d}</T></g>)}<T x={344} y={174} a="end" s={13} c={SOFT}>정격전류의 몇 배</T></> })(),
    },
  ],
  trprotect: [
    {
      h: 262, alt: "변압기 본체와 콘서베이터를 잇는 관에 부흐홀츠계전기, 본체에 충격압력계전기와 방압안전장치, 양쪽 전선의 변류기에 비율차동계전기",
      caption: "주황은 전류를 보는 전기적 보호, 파랑은 기름·가스·압력을 보는 기계적 보호입니다.",
      body: <><rect x={88} y={112} width={150} height={112} rx={6} fill="#EFE3CD" stroke={INK} strokeWidth={2.5} /><rect x={93} y={132} width={140} height={88} fill="#F6D9A8" /><Coil x={140} y={146} n={5} v w={2.5} /><Coil x={172} y={146} n={5} v flip w={2.5} /><T x={210} y={210} s={13}>기름</T>
        <L p={[104, 112, 104, 60, 20, 60]} c={RUST} w={3} /><L p={[134, 112, 134, 34, 20, 34]} c={RUST} w={3} /><T x={100} y={27} s={13}>1차</T><T x={82} y={53} s={13}>2차</T><g transform="rotate(90 52 34)"><Ct x={52} y={34} /></g><g transform="rotate(90 52 60)"><Ct x={52} y={60} /></g><L p={[52, 72, 52, 98]} c={RUST} d /><L p={[52, 24, 52, 14, 34, 14, 34, 98]} c={RUST} d w={1.2} /><Ring x={43} y={116} r={18} c={RUST} s={13}>87</Ring><T x={43} y={154} c={RUST} b s={13}>비율차동</T><T x={43} y={171} c={RUST} b s={13}>계전기</T>
        <rect x={236} y={42} width={104} height={40} rx={18} fill="#EFE3CD" stroke={INK} strokeWidth={2.5} /><T x={288} y={67} s={13}>콘서베이터</T><L p={[214, 112, 214, 98, 288, 98, 288, 82]} w={8} c="#8A7A66" /><rect x={238} y={86} width={30} height={24} rx={4} fill={BLUE} stroke={INK} strokeWidth={2} /><T x={258} y={130} a="start" c={BLUE} b s={13}>부흐홀츠계전기</T><T x={258} y={147} a="start" s={13} c={SOFT}>(가스·기름 흐름)</T>
        <L p={[184, 112, 184, 96]} w={9} c="#8A7A66" /><rect x={174} y={86} width={20} height={12} rx={2} fill={BLUE} stroke={INK} strokeWidth={2} /><T x={178} y={78} c={BLUE} b s={13}>방압안전장치</T><rect x={232} y={176} width={16} height={22} rx={3} fill={BLUE} stroke={INK} strokeWidth={2} /><T x={256} y={186} a="start" c={BLUE} b s={13}>충격압력계전기</T><T x={256} y={203} a="start" s={13} c={SOFT}>(압력 급상승)</T><Soil y={224} h={38} /></>,
    },
  ],
  generator: [
    {
      h: 226, alt: "두 발전기 전압의 크기, 위상, 주파수, 파형이 다를 때의 모습과 그때 생기는 전류",
      caption: "갈색과 파란색이 완전히 겹쳐야 병렬로 이을 수 있습니다. 어긋난 만큼 두 발전기 사이에 전류가 흐릅니다.",
      body: <><L p={[180, 6, 180, 222]} c={LINE} w={1.5} /><L p={[6, 114, 354, 114]} c={LINE} w={1.5} /><Pair x={12} y={16} name="크기가 다르면" bad="무효순환전류" f={(t) => 0.6 * Math.sin(t)} /><Pair x={192} y={16} name="위상이 다르면" bad="동기화전류" f={(t) => Math.sin(t - 0.7)} /><Pair x={12} y={130} name="주파수가 다르면" bad="난조(흔들림)" f={(t) => Math.sin(t * 1.25)} /><Pair x={192} y={130} name="파형이 다르면" bad="고조파 순환전류" f={(t) => Math.sin(t) + 0.28 * Math.sin(5 * t)} /></>,
    },
  ],
  reactor: [
    {
      h: 252, alt: "선로와 직렬로 한류리액터, 변압기 중성점과 대지 사이에 소호리액터, 선로와 대지 사이에 분로리액터, 콘덴서와 직렬로 직렬리액터",
      caption: "같은 코일이라도 다는 자리에 따라 이름과 목적이 다릅니다.",
      body: <><L p={[8, 64, 26, 64]} w={3} /><Coil x={26} y={64} n={4} r={7} c={RED} w={3} /><L p={[82, 64, 352, 64]} w={3} /><T x={54} y={36} c={RED} b>한류리액터</T><T x={54} y={92} s={13}>단락전류 제한</T>
        <rect x={116} y={50} width={42} height={30} fill={PAPER} /><Trafo x={129} y={64} r={13} h /><T x={138} y={36} s={13} c={SOFT}>변압기</T><L p={[138, 78, 138, 118]} /><Coil x={138} y={118} n={4} r={6} v c={GREEN} w={3} /><L p={[138, 166, 138, 182]} /><Earth x={138} y={180} /><T x={130} y={138} a="end" c={GREEN} b>소호리액터</T><T x={130} y={157} a="end" s={13}>지락전류 제한</T><T x={146} y={108} a="start" s={13} c={SOFT}>중성점</T>
        <Dot x={212} y={64} /><L p={[212, 64, 212, 118]} /><Coil x={212} y={118} n={4} r={6} v c={BLUE} w={3} /><L p={[212, 166, 212, 182]} /><Earth x={212} y={180} /><T x={212} y={224} c={BLUE} b>분로리액터</T><T x={212} y={243} s={13}>페란티 현상 방지</T>
        <Dot x={310} y={64} /><L p={[310, 64, 310, 84]} /><Coil x={310} y={84} n={4} r={6} v c={RUST} w={3} /><L p={[310, 132, 310, 180]} /><g transform="rotate(90 310 156)"><Cap x={310} y={156} /></g><Earth x={310} y={180} /><T x={310} y={224} c={RUST} b>직렬리액터</T><T x={310} y={243} s={13}>제5고조파 제거</T><T x={288} y={161} a="end" s={13} c={SOFT}>콘덴서</T></>,
    },
  ],
  ups: [
    {
      h: 216, alt: "교류 입력, 컨버터, DC 필터, 인버터, 교류 출력 차례이고 직류 모선에 축전지가 달린 UPS 구성도",
      caption: "평소에는 파란 길로 흐르며 축전지를 채우고, 정전이 되면 빨간 길로 축전지가 이어 줍니다.",
      body: upsLine(),
    },
    {
      h: 196, alt: "축전지실: 폭발성 가스를 내보내는 환기장치, 비접지측 도체의 개폐기와 과전류보호장치",
      caption: "충전할 때 나오는 가스는 터질 수 있어 환기장치가 꼭 필요합니다.",
      body: batteryRoom(),
    },
  ],
  ess: [
    {
      h: 216, alt: "이차전지에서 과전압·저전압·과전류, 제어장치 이상, 내부 온도 상승 가운데 하나라도 생기면 전로를 끊는다",
      caption: "전기, 제어, 온도. 셋 가운데 하나라도 이상하면 자동으로 끊습니다.",
      body: <><rect x={20} y={36} width={104} height={142} rx={6} fill="#EFE3CD" stroke={INK} strokeWidth={2.5} /><T x={72} y={26} b>이차전지</T>{[0, 1, 2].map((r) => [0, 1].map((q) => <rect key={`${r}${q}`} x={32 + q * 42} y={48 + r * 42} width={36} height={34} rx={3} fill={r === 1 && q === 1 ? "#F3B98A" : "#D6E6D3"} stroke={INK} strokeWidth={1.5} />))}
        {[["①", "과전압·저전압·과전류", 60], ["②", "제어장치에 이상", 106], ["③", "모듈 내부 온도 상승", 152]].map(([n, t, y]) => <g key={n}><Box x={148} y={Number(y) - 17} w={196} h={32} f="#FBF1E6" /><T x={160} y={Number(y) + 4} a="start" c={RED} b>{n}</T><T x={180} y={Number(y) + 4} a="start" b>{t}</T><L p={[124, Number(y) - 1, 148, Number(y) - 1]} d c={RED} /></g>)}
        <L p={[72, 178, 72, 198, 150, 198]} w={3} c={RUST} /><L p={[150, 198, 176, 184]} w={3} c={RED} /><Dot x={150} y={198} c={RED} r={5} /><Dot x={182} y={198} c={RED} r={5} /><L p={[182, 198, 230, 198]} w={3} c={RUST} /><T x={240} y={203} a="start" c={RED} b>전로를 자동 차단</T></>,
    },
  ],
  solar: [
    {
      h: 236, alt: "태양전지 모듈, 접속함, 인버터, 계통 차례와 각 자리의 안전 요구사항",
      caption: "모듈은 빛이 있으면 늘 전기를 냅니다. 인버터를 꺼도 접속함까지는 살아 있습니다.",
      body: <><Ring x={26} y={24} r={12} f={AMP} c={RUST} />{[0, 45, 90, 135, 180, 225, 270, 315].map((d) => { const g = (d * PI) / 180; return <L key={d} p={[26 + 16 * Math.cos(g), 24 + 16 * Math.sin(g), 26 + 21 * Math.cos(g), 24 + 21 * Math.sin(g)]} c={RUST} /> })}
        <g transform="translate(20 62)"><polygon points="14,0 72,0 58,46 0,46" fill="#27506F" stroke={INK} strokeWidth={2} />{[1, 2, 3].map((i) => <L key={i} p={[14 + i * 14.5, 0, i * 14.5, 46]} c="#9DB7C9" w={1.2} />)}<L p={[9, 15, 67, 15]} c="#9DB7C9" w={1.2} /><L p={[5, 31, 63, 31]} c="#9DB7C9" w={1.2} /></g><T x={52} y={130} b>모듈</T>
        <L p={[84, 86, 116, 86]} c={RED} w={3} /><Box x={116} y={66} w={56} h={40} c={RED}>접속함</Box><L p={[172, 86, 204, 86]} c={RED} w={3} /><Box x={204} y={66} w={56} h={40} f="#FBE3CC">인버터</Box><L p={[260, 86, 292, 86]} c={RUST} w={3} /><Box x={292} y={66} w={54} h={40} f="#D5E3EE">계통</Box><T x={144} y={54} c={RED} b s={13}>직류 (늘 살아 있음)</T><T x={286} y={54} c={RUST} b s={13}>교류</T>
        <L p={[52, 136, 52, 154]} c={SOFT} w={1.2} /><L p={[144, 106, 144, 176]} c={SOFT} w={1.2} /><L p={[276, 86, 276, 198]} c={SOFT} w={1.2} /><T x={14} y={170} a="start" s={13}>① 충전부 가리기</T><T x={84} y={192} a="start" s={13}>② 충전 상태 경고 붙이기</T><T x={350} y={214} a="end" s={13}>③ 이상이 있으면 회로를 분리</T></>,
    },
    {
      h: 200, alt: "계통과 태양광의 전압 파형에서 높이 차이가 전압 차, 옆으로 어긋난 것이 위상각 차, 간격 차이가 주파수 차",
      caption: "두 파형을 거의 겹치게 맞춘 뒤 스위치를 넣는 것이 동기화입니다. 용량이 클수록 더 정확히 맞춥니다.",
      body: <><L p={[20, 100, 344, 100]} c={LINE} w={1.5} /><C a={0} b={4.4 * PI} n={200} at={(t) => [20 + t * 23, 100 - 62 * Math.sin(t)]} c={INK} w={3} /><C a={0} b={4.4 * PI} n={200} at={(t) => [20 + t * 23, 100 - 48 * Math.sin((t - 0.55) * 1.04)]} c={RUST} w={3} /><T x={92} y={26} a="start" b s={13}>계통</T><T x={92} y={72} a="start" c={RUST} b s={13}>태양광</T>
        <L p={[56, 38, 82, 38]} d w={1.2} c={SOFT} /><L p={[56, 52, 82, 52]} d w={1.2} c={SOFT} /><T x={8} y={34} a="start" c={RED} b s={13}>전압 차</T><A p={[92.3, 134, 107, 134]} c={RED} w={1.5} /><L p={[92.3, 100, 92.3, 142]} d w={1.2} c={SOFT} /><L p={[104.6, 100, 104.6, 142]} d w={1.2} c={SOFT} /><T x={98} y={182} c={RED} b s={13}>위상각 차</T><L p={[98, 146, 98, 168]} w={1.2} c={SOFT} /><T x={262} y={182} c={RED} b s={13}>주파수 차 = 물결의 간격 차</T></>,
    },
  ],
  motor: [
    {
      h: 210, alt: "발전제동은 저항에서 열로, 역상제동은 두 선을 바꿔 반대로 돌리는 힘, 회생제동은 전기를 전원으로 되돌림",
      caption: "돌던 힘이 저항의 열로 가면 발전, 반대 힘에 부딪히면 역상, 전원으로 돌아가면 회생입니다.",
      body: <>{[60, 180, 300].map((x, i) => <g key={x}>{i > 0 && <L p={[x - 60, 8, x - 60, 202]} c={LINE} w={1.5} />}<T x={x} y={22} b c={RUST}>{["발전제동", "역상제동", "회생제동"][i]}</T><Ring x={x} y={142} r={22} s={16}>M</Ring></g>)}
        <Res x={42} y={84} w={36} c={RED} /><L p={[42, 84, 42, 116, 48, 124]} c={RUST} /><L p={[78, 84, 78, 116, 72, 124]} c={RUST} />{[50, 60, 70].map((x) => <C key={x} a={0} b={1} at={(t) => [x + 3 * Math.sin(t * 8), 72 - t * 26]} c={RED} w={1.8} />)}<T x={60} y={186} s={13}>저항에서</T><T x={60} y={202} s={13}>열로 없앰</T>
        {[0, 1, 2].map((i) => <T key={i} x={164 + i * 16} y={48} s={13}>{"RST"[i]}</T>)}<L p={[164, 54, 164, 70, 180, 98, 180, 120]} c={RUST} /><L p={[180, 54, 180, 70, 164, 98, 164, 127]} c={BLUE} /><L p={[196, 54, 196, 127]} c={GREEN} /><path d="M154 158a30 30 0 0 1 -2 -28" fill="none" stroke={RED} strokeWidth={2.5} /><polygon points="151,122 146,134 158,132" fill={RED} /><T x={180} y={186} s={13}>두 선을 바꿔</T><T x={180} y={202} s={13}>반대로 돌림</T>
        <Box x={270} y={38} w={60} h={28} f="#D5E3EE">전원</Box><A p={[300, 118, 300, 68]} c={GREEN} w={5} /><T x={300} y={186} s={13}>전기를 전원에</T><T x={300} y={202} s={13}>되돌림</T></>,
    },
  ],
}
