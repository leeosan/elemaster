import type { ReactNode } from "react"
import { A, AMP, BLUE, Box, C, Dot, GREEN, INK, L, LINE, PAPER, RED, Ring, RUST, SOFT, T, type Figure } from "@/app/components/draw"

// 3분 원리 그림. 열쇠 = src/lib/principles.ts 의 fig·after. 폭 360, 글자 13 이상(draw.tsx 규칙).
//  - 움직이는 것은 슬립 그림 하나(자기장과 회전자)뿐이고, 기기에서 움직임 줄이기를 켜면 멈춘다.
//  - 길이로 보이는 값(슬립 막대, 몫)은 실제 비율대로 그린다. 움직임만 차이를 크게 했고 그렇다고 적었다.

const SPIN = `@keyframes pr-spin{to{transform:rotate(360deg)}}.pr-spin{animation:pr-spin linear infinite}@media (prefers-reduced-motion:reduce){.pr-spin{animation:none}}`
/** (x,y) 둘레로 sec 초에 한 바퀴. start = 처음 각도 */
const Turn = ({ x, y, sec, start = 0, children }: { x: number; y: number; sec?: number; start?: number; children: ReactNode }) =>
  <g transform={`translate(${x} ${y}) rotate(${start})`}><g className={sec ? "pr-spin" : undefined} style={sec ? { animationDuration: `${sec}s`, transformOrigin: "0 0" } : undefined}>{children}</g></g>
/** 전동기 단면: 바깥 띠의 주황 덩이 = 자기장, 안쪽 원의 금 = 회전자 */
const Motor = ({ x, y, field, rotor, lag = 0 }: { x: number; y: number; field?: number; rotor?: number; lag?: number }) => (
  <g>
    <circle cx={x} cy={y} r={52} fill="none" stroke={LINE} strokeWidth={14} />
    <Turn x={x} y={y} sec={field}><path d="M-17 -49A52 52 0 0 1 17 -49" fill="none" stroke={AMP} strokeWidth={14} /><path d="M17 -57l11 13l-15 4z" fill={RUST} /></Turn>
    <circle cx={x} cy={y} r={36} fill="#FBF1E6" stroke={INK} strokeWidth={2} />
    <Turn x={x} y={y} sec={rotor} start={-lag}><line x1={0} y1={0} x2={0} y2={-34} stroke={INK} strokeWidth={4} /><circle cx={0} cy={-26} r={6} fill={INK} /></Turn>
    <Dot x={x} y={y} r={5} />
  </g>
)
/** 둥근 화살표: (x,y) 둘레를 위에서부터 시계 방향으로 deg 만큼 */
const Arc = ({ x, y, r, deg, c = RUST }: { x: number; y: number; r: number; deg: number; c?: string }) => {
  const at = (t: number): [number, number] => [x + r * Math.sin(t), y - r * Math.cos(t)], e = (deg * Math.PI) / 180, [x2, y2] = at(e), [x1, y1] = at(e - 0.28)
  return <g><C at={at} a={0} b={e - 0.2} c={c} w={4} /><A p={[x1, y1, x2, y2]} c={c} w={4} /></g>
}
/** 이어진 네모 n 개(몫). first = 첫 칸 색 */
const Parts = ({ x, y, w, h = 34, n, labels, first = AMP, rest = PAPER }: { x: number; y: number; w: number; h?: number; n: number; labels: string[]; first?: string; rest?: string }) =>
  <g>{Array.from({ length: n }, (_, i) => <g key={i}><rect x={x + i * w} y={y} width={w} height={h} fill={i ? rest : first} stroke={INK} strokeWidth={1.5} /><T x={x + i * w + w / 2} y={y + h / 2 + 5} b>{labels[i]}</T></g>)}</g>
const Bits = ({ x, y, v, w = 30, h = 32, f = PAPER, c = INK }: { x: number; y: number; v: string; w?: number; h?: number; f?: string; c?: string }) =>
  <g>{[...v].map((b, i) => <g key={i}><rect x={x + i * w} y={y} width={w} height={h} fill={f} stroke={INK} strokeWidth={1.5} /><T x={x + i * w + w / 2} y={y + h / 2 + 6} s={18} c={c} b>{b}</T></g>)}</g>

/** 전류계와 옆길. i = [들어온 전류, 전류계, 옆길], w = 옆길 전류의 굵기 */
const Shunt = ({ y, i, w, wide, name }: { y: number; i: [string, string, string]; w: number; wide?: boolean; name: string }) => (
  <g>
    <L p={[20, y + 45, 90, y + 45]} /><L p={[90, y + 12, 90, y + 78]} /><L p={[90, y + 12, 270, y + 12]} /><L p={[90, y + 78, 270, y + 78]} /><L p={[270, y + 12, 270, y + 78]} /><L p={[270, y + 45, 340, y + 45]} />
    <Dot x={90} y={y + 45} /><Dot x={270} y={y + 45} />
    <Ring x={180} y={y + 12} r={17} f="#FBF1E6" s={15}>A</Ring><Box x={wide ? 150 : 155} y={y + (wide ? 65 : 69)} w={wide ? 60 : 50} h={wide ? 26 : 18} f={AMP} />
    <A p={[28, y + 45, 76, y + 45]} c={RUST} w={w + 1} /><T x={52} y={y + 32} c={RUST} b>{i[0]}</T>
    <A p={[102, y + 12, 146, y + 12]} c={RUST} w={2} /><T x={124} y={y + 1} c={RUST} b>{i[1]}</T>
    <A p={[102, y + 78, 146, y + 78]} c={RUST} w={w} /><T x={120} y={y + 101} c={RUST} b>{i[2]}</T>
    <T x={220} y={y + 1} a="start">전류계</T><T x={180} y={y + 108}>{name}</T>
  </g>
)

export const FIGURES: Record<string, Figure> = {
  // ── 유도전동기의 슬립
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

  // ── 배율기와 분류기
  "meter-ask": {
    h: 130, alt: "30볼트 전원과 10볼트까지 재는 전압계, 그리고 어떻게 이을지 모르는 저항 하나",
    caption: "그냥 이으면 전압계에 30V가 걸려 망가질 수 있습니다.",
    body: <><Box x={14} y={42} w={84} h={46} f="#FBF1E6">30V 전원</Box><Ring x={180} y={65} r={28} f="#FBF1E6" s={18}>V</Ring><T x={180} y={114}>10V까지만</T><Box x={264} y={52} w={80} h={26} f={AMP}>저항</Box><T x={304} y={100} c={RUST} b>어떻게 이을까?</T></>,
  },
  "meter-series": {
    h: 182, alt: "30볼트에 전압계와 저항을 한 줄로 이어 전압계가 10볼트, 저항이 20볼트를 나눠 가진 회로",
    caption: "10V + 20V = 30V. 전압계는 제 몫만 받습니다.",
    body: <><L p={[40, 150, 40, 56, 320, 56, 320, 150, 40, 150]} /><Ring x={120} y={56} r={22} f="#FBF1E6" s={16}>V</Ring><Box x={200} y={43} w={80} h={26} f={AMP}>배율기</Box>
      <T x={120} y={22} c={RUST} b>10V</T><T x={240} y={22} c={RUST} b>20V</T><T x={120} y={98}>전압계</T><Box x={128} y={134} w={104} h={32} f="#FBF1E6">30V 전원</Box></>,
  },
  "meter-parallel": {
    h: 132, alt: "5암페어가 들어와 전류계로 1암페어, 나란한 저항으로 4암페어가 갈라진 회로",
    caption: "1A + 4A = 5A. 전류계는 제 몫만 받습니다.",
    body: <g transform="translate(0 10)"><Shunt y={6} i={["5A", "1A", "4A"]} w={5} name="분류기" /></g>,
  },
  "meter-rm": {
    h: 122, alt: "전압 3몫 가운데 전압계가 1몫, 배율기가 2몫을 맡는 막대",
    caption: "3배까지 재려면 전압도 저항도 1 대 2로 나눕니다.",
    body: <><Parts x={30} y={34} w={100} n={3} labels={["10V", "10V", "10V"]} /><T x={80} y={24} b>전압계</T><T x={230} y={24} b>배율기</T><L p={[133, 74, 133, 82, 327, 82, 327, 74]} c={RUST} /><L p={[33, 74, 33, 82, 127, 82, 127, 74]} c={SOFT} /><T x={80} y={104} c={SOFT}>저항 1몫</T><T x={230} y={104} c={RUST} b>저항 2몫 = 3 − 1</T></>,
  },
  "meter-rs": {
    h: 122, alt: "전류 5몫 가운데 전류계가 1몫, 분류기가 4몫을 보내는 막대",
    caption: "4배를 보내야 하니 저항은 거꾸로 4분의 1입니다.",
    body: <><Parts x={30} y={34} w={60} n={5} labels={["1A", "1A", "1A", "1A", "1A"]} /><T x={60} y={24} b>전류계</T><T x={210} y={24} b>분류기</T><L p={[93, 74, 93, 82, 327, 82, 327, 74]} c={RUST} /><L p={[33, 74, 33, 82, 87, 82, 87, 74]} c={SOFT} /><T x={60} y={104} c={SOFT}>1몫</T><T x={210} y={104} c={RUST} b>4몫 = 5 − 1, 저항은 1/4</T></>,
  },
  "meter-wide": {
    h: 132, alt: "분류기 저항을 작게 하자 옆길로 9암페어가 흘러 전체 10암페어까지 잴 수 있게 된 회로",
    caption: "저항을 전류계의 1/4에서 1/9로 줄이면 5A가 아니라 10A까지 잽니다.",
    body: <g transform="translate(0 10)"><Shunt y={6} i={["10A", "1A", "9A"]} w={8} wide name="더 작은 저항" /></g>,
  },

  // ── 2의 보수
  "comp-ask": {
    h: 112, alt: "0000을 가리키는 네 자리 계기판과 거꾸로 도는 화살표",
    caption: "자동차의 주행거리 계기판처럼 도는 숫자판입니다.",
    body: <><Bits x={100} y={18} v="0000" w={40} h={48} /><A p={[250, 90, 110, 90]} c={RUST} w={3} /><T x={258} y={95} a="start" c={RUST} b>한 칸 뒤로</T></>,
  },
  "comp-wheel": {
    h: 186, alt: "십진 계기판은 0002, 0001, 0000, 9999, 9998로 내려가고 이진 계기판은 0010, 0001, 0000, 1111, 1110으로 내려간다. 0 아래 두 칸이 마이너스 1과 마이너스 2",
    caption: "0000에서 내려간 칸 수가 곧 음수의 크기입니다.",
    body: <><T x={90} y={18} b>0~9 계기판</T><T x={188} y={18} b>뜻</T><T x={280} y={18} b>0과 1 계기판</T>{([["0002", "2", "0010"], ["0001", "1", "0001"], ["0000", "0", "0000"], ["9999", "−1", "1111"], ["9998", "−2", "1110"]] as const).map(([d, m, b], i) => <g key={d}><Bits x={42} y={28 + i * 31} v={d} w={24} h={27} f={i > 2 ? "#F6E1CA" : PAPER} /><T x={188} y={47 + i * 31} s={17} c={i > 2 ? RUST : INK} b>{m}</T><Bits x={232} y={28 + i * 31} v={b} w={24} h={27} f={i > 2 ? "#F6E1CA" : PAPER} /></g>)}</>,
  },
  "comp-add": {
    h: 196, alt: "0101에 뒤집은 1010을 더하면 1111이고, 여기에 1을 더하면 넘친 1은 사라지고 0000이 된다",
    caption: "더한 두 수 1010과 1을 합친 1011이 5의 짝, 곧 −5입니다.",
    body: <><T x={14} y={28} a="start">5</T><Bits x={130} y={6} v="0101" /><T x={14} y={66} a="start">모두 뒤집은 수</T><T x={118} y={66} s={18} b>+</T><Bits x={130} y={44} v="1010" f="#F6E1CA" /><L p={[106, 82, 256, 82]} />
      <T x={14} y={110} a="start">모두 1</T><Bits x={130} y={88} v="1111" /><T x={14} y={148} a="start">하나 더</T><T x={118} y={148} s={18} b>+</T><Bits x={220} y={126} v="1" f="#F6E1CA" /><L p={[90, 164, 256, 164]} />
      <T x={110} y={190} s={18} c={RED}><tspan textDecoration="line-through">1</tspan></T>{[0, 1, 2, 3].map((i) => <T key={i} x={145 + i * 30} y={190} s={18} b>0</T>)}<T x={98} y={190} a="end" s={13} c={RED}>넘쳐서 사라짐</T></>,
  },
  "comp-flow": {
    h: 88, alt: "0101을 모두 뒤집어 1010, 1을 더해 1011",
    caption: "5에서 −5로 가는 길입니다.",
    body: <>{([[6, "0101", "5"], [132, "1010", "1의 보수"], [258, "1011", "−5"]] as const).map(([x, v, t], i) => <g key={v}><Bits x={x} y={30} v={v} w={24} h={30} f={i === 2 ? AMP : PAPER} /><T x={x + 48} y={80} b={i !== 1}>{t}</T></g>)}
      <A p={[105, 45, 129, 45]} c={RUST} /><A p={[231, 45, 255, 45]} c={RUST} /><T x={117} y={20} c={RUST} b>뒤집기</T><T x={243} y={20} c={RUST} b>+ 1</T></>,
  },
  "comp-range": {
    h: 124, alt: "마이너스 8부터 마이너스 1까지 여덟 칸, 0부터 7까지 여덟 칸. 왼쪽 반은 맨 앞이 1, 오른쪽 반은 맨 앞이 0",
    caption: "8칸씩 나눴지만 오른쪽은 0부터 시작해 +7에서 끝납니다.",
    body: <>{Array.from({ length: 16 }, (_, i) => i - 8).map((n, i) => <g key={n}><rect x={12 + i * 21} y={38} width={21} height={32} fill={n < 0 ? "#F6E1CA" : n ? PAPER : AMP} stroke={INK} strokeWidth={1.2} /><T x={22.5 + i * 21} y={59} s={13} b>{n < 0 ? `−${-n}` : n}</T></g>)}
      <T x={96} y={24} c={RUST} b>음수 8가지</T><T x={264} y={24} b>0과 양수 8가지</T><T x={12} y={92} a="start" s={13}>1000</T><T x={180} y={92} a="end" s={13}>1111</T><T x={183} y={92} a="start" s={13}>0000</T><T x={348} y={92} a="end" s={13}>0111</T><T x={96} y={114} c={RUST}>맨 앞이 1</T><T x={264} y={114}>맨 앞이 0</T></>,
  },
  "comp-back": {
    h: 88, alt: "1011을 모두 뒤집어 0100, 1을 더해 0101",
    caption: "−5에서 5로 돌아오는 길도 똑같습니다.",
    body: <>{([[6, "1011", "−5"], [132, "0100", "뒤집은 수"], [258, "0101", "5"]] as const).map(([x, v, t], i) => <g key={v}><Bits x={x} y={30} v={v} w={24} h={30} f={i === 2 ? AMP : PAPER} /><T x={x + 48} y={80} b={i !== 1}>{t}</T></g>)}
      <A p={[105, 45, 129, 45]} c={RUST} /><A p={[231, 45, 255, 45]} c={RUST} /><T x={117} y={20} c={RUST} b>뒤집기</T><T x={243} y={20} c={RUST} b>+ 1</T></>,
  },
}
