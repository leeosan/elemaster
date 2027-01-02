import { A, AMP, BLUE, Box, Dot, Gate, GREEN, INK, L, LINE, Not, PAPER, RED, RUST, SOFT, T } from "@/app/components/draw"
import { Bits, Halves, type Figs } from "./kit"

/** 표: 첫 줄은 제목 */
const Table = ({ x, y, w, h = 26, rows, hot }: { x: number; y: number; w: number; h?: number; rows: string[][]; hot?: (r: number, c: number) => string | undefined }) =>
  <g>{rows.map((r, j) => r.map((v, i) => <g key={`${j}${i}`}><rect x={x + i * w} y={y + j * h} width={w} height={h} fill={hot?.(j, i) ?? (j ? PAPER : "#E3D6BF")} stroke={INK} strokeWidth={1.2} /><T x={x + i * w + w / 2} y={y + j * h + h / 2 + 5} s={15} b>{v}</T></g>))}</g>
/** NAND: 왼쪽 가운데 (x,y), 출력은 x + 42 */
const Nand = ({ x, y, tie }: { x: number; y: number; tie?: boolean }) => <g><Gate k="AND" x={x} y={y} /><circle cx={x + 38} cy={y} r={4} fill={PAPER} stroke={INK} strokeWidth={2} />{tie && <L p={[x, y - 8, x - 12, y - 8, x - 12, y + 8, x, y + 8]} />}</g>

export const DIGITAL_FIGS: Figs = {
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
  "hx-group": {
    h: 124, alt: "0010 1111을 네 자리씩 끊어 2와 F로 바꾼다",
    caption: "0010은 2, 1111은 15라서 F. 그래서 2F입니다.",
    body: <><Bits x={38} y={20} v="0010" w={34} h={36} /><Bits x={188} y={20} v="1111" w={34} h={36} f="#F6E1CA" /><A p={[106, 60, 106, 84]} c={RUST} w={3} /><A p={[256, 60, 256, 84]} c={RUST} w={3} /><T x={106} y={112} s={26} b>2</T><T x={256} y={112} s={26} c={RUST} b>F</T><T x={290} y={108} a="start" s={13}>= 15</T></>,
  },
  "hx-weight": {
    h: 128, alt: "16진수 2F의 2는 16이 두 개, F는 1이 열다섯 개라서 47",
    caption: "10진수 47의 4가 40인 것처럼, 2F의 2는 32입니다.",
    body: <><Box x={60} y={16} w={80} h={44} f={AMP}><tspan fontSize={24} fontWeight={700}>2</tspan></Box><Box x={170} y={16} w={80} h={44} f="#F6E1CA"><tspan fontSize={24} fontWeight={700}>F</tspan></Box><T x={100} y={82} c={SOFT}>16의 자리</T><T x={210} y={82} c={SOFT}>1의 자리</T><T x={100} y={110} b>2 × 16</T><T x={155} y={110} b>+</T><T x={210} y={110} b>15 × 1</T><T x={290} y={110} c={RUST} b>= 47</T></>,
  },
  "gy-wheel": {
    h: 184, alt: "3에서 4로 갈 때 2진수는 011에서 100으로 세 자리가 바뀌고, 그레이 코드는 010에서 110으로 한 자리만 바뀐다",
    caption: "주황색이 바뀌는 자리입니다.",
    body: <><Halves l="보통의 2진수" r="그레이 코드" h={184} /><T x={20} y={62} b>3</T><T x={20} y={134} b>4</T><Bits x={46} y={40} v="011" w={34} h={34} /><Bits x={46} y={112} v="100" w={34} h={34} f={AMP} /><A p={[97, 78, 97, 108]} c={RED} w={3} /><T x={97} y={172} c={RED} b>세 자리가 한꺼번에</T><Bits x={220} y={40} v="010" w={34} h={34} /><Bits x={220} y={112} v="1" w={34} h={34} f={AMP} /><Bits x={254} y={112} v="10" w={34} h={34} /><A p={[237, 78, 237, 108]} c={GREEN} w={3} /><T x={271} y={172} c={GREEN} b>한 자리만</T></>,
  },
  "gy-xor": {
    h: 166, alt: "2진수 0110의 맨 앞은 그대로 내리고 이웃한 두 자리를 견주어 다르면 1을 적어 그레이 코드 0101을 얻는다",
    caption: "이웃한 둘이 다르면 1, 같으면 0입니다.",
    body: <><T x={44} y={42} b>2진수</T><T x={44} y={142} b>그레이</T>{[..."0110"].map((b, i) => <g key={i}><rect x={90 + i * 64} y={18} width={40} height={38} fill={PAPER} stroke={INK} strokeWidth={1.5} /><T x={110 + i * 64} y={44} s={20} b>{b}</T><rect x={90 + i * 64} y={118} width={40} height={38} fill="#F6E1CA" stroke={INK} strokeWidth={1.5} /><T x={110 + i * 64} y={144} s={20} c={RUST} b>{"0101"[i]}</T><A p={[110 + i * 64, 58, 110 + i * 64, 116]} c={RUST} w={2.5} />{i > 0 && <><L p={[110 + (i - 1) * 64, 58, 106 + i * 64, 84]} c={BLUE} /><T x={118 + i * 64} y={94} a="start" s={13} c={BLUE} b>{["", "다름", "같음", "다름"][i]}</T></>}</g>)}<T x={118} y={94} a="start" s={13}>그대로</T></>,
  },
  "dm-venn": {
    h: 196, alt: "두 원이 겹친 그림. 왼쪽은 겹친 가운데만 빼고 모두 칠했고, 오른쪽은 두 원 바깥만 칠했다",
    caption: "왼쪽은 겹친 곳만 빼고 모두, 오른쪽은 두 원의 바깥만 칠해집니다.",
    body: <><defs><clipPath id="dm-a"><circle cx={70} cy={86} r={34} /></clipPath></defs><rect x={12} y={30} width={156} height={112} fill={AMP} stroke={INK} strokeWidth={1.5} /><circle cx={110} cy={86} r={34} fill={PAPER} clipPath="url(#dm-a)" /><circle cx={70} cy={86} r={34} fill="none" stroke={INK} strokeWidth={2} /><circle cx={110} cy={86} r={34} fill="none" stroke={INK} strokeWidth={2} /><T x={54} y={91} b>A</T><T x={126} y={91} b>B</T><T x={90} y={20} b>둘 다는 아니다</T><T x={90} y={166}><Not>A·B</Not></T><T x={90} y={188} c={RUST} b><Not>A</Not> + <Not>B</Not></T>
      <rect x={192} y={30} width={156} height={112} fill={AMP} stroke={INK} strokeWidth={1.5} /><circle cx={250} cy={86} r={34} fill={PAPER} /><circle cx={290} cy={86} r={34} fill={PAPER} /><circle cx={250} cy={86} r={34} fill="none" stroke={INK} strokeWidth={2} /><circle cx={290} cy={86} r={34} fill="none" stroke={INK} strokeWidth={2} /><T x={234} y={91} b>A</T><T x={306} y={91} b>B</T><T x={270} y={20} b>어느 것도 아니다</T><T x={270} y={166}><Not>A + B</Not></T><T x={270} y={188} c={RUST} b><Not>A</Not>·<Not>B</Not></T></>,
  },
  "ug-build": {
    h: 206, alt: "NAND 하나로 NOT, 두 개로 AND, 세 개로 OR를 만드는 회로",
    caption: "입력을 묶은 NAND가 NOT 노릇을 합니다.",
    body: <><T x={16} y={35} a="start" b>NOT</T><L p={[92, 30, 120, 30]} /><Nand x={132} y={30} tie /><L p={[174, 30, 206, 30]} /><T x={84} y={35} b>A</T><T x={218} y={35} b><Not>A</Not></T>
      <T x={16} y={91} a="start" b>AND</T><L p={[92, 78, 132, 78]} /><L p={[92, 94, 132, 94]} /><Nand x={132} y={86} /><L p={[174, 86, 204, 86]} /><Nand x={216} y={86} tie /><L p={[258, 86, 290, 86]} /><T x={84} y={82} b>A</T><T x={84} y={102} b>B</T><T x={312} y={91} b>A·B</T>
      <T x={16} y={165} a="start" b>OR</T><L p={[92, 138, 120, 138]} /><L p={[92, 182, 120, 182]} /><Nand x={132} y={138} tie /><Nand x={132} y={182} tie /><L p={[174, 138, 194, 138, 194, 152, 216, 152]} /><L p={[174, 182, 194, 182, 194, 168, 216, 168]} /><Nand x={216} y={160} /><L p={[258, 160, 290, 160]} /><T x={84} y={143} b>A</T><T x={84} y={187} b>B</T><T x={318} y={165} b>A + B</T></>,
  },
  "ab-switch": {
    h: 156, alt: "A 접점 하나인 길과, A와 B 접점이 한 줄로 이어진 길이 나란히 전등으로 간다",
    caption: "아랫길도 A가 켜져야 열립니다. 그런데 그때는 윗길이 이미 열려 있습니다.",
    body: <><L p={[20, 76, 50, 76, 50, 40, 250, 40, 250, 76, 282, 76]} c={RUST} w={4} /><L p={[50, 76, 50, 112, 250, 112, 250, 76]} /><Box x={126} y={24} w={48} h={32} f={AMP}>A</Box><Box x={78} y={96} w={48} h={32} f={AMP}>A</Box><Box x={172} y={96} w={48} h={32} f={PAPER}>B</Box><circle cx={304} cy={76} r={22} fill="#FFE9B8" stroke={INK} strokeWidth={2} /><T x={304} y={81} b>전등</T><T x={150} y={148} s={13} c={SOFT}>있으나 마나 한 길</T></>,
  },
  "km-order": {
    h: 164, alt: "00, 01, 10, 11 차례에서는 01과 10 사이에 두 글자가 바뀌지만, 00, 01, 11, 10 차례에서는 늘 한 글자만 바뀐다",
    caption: "아래 차례는 끝의 10과 처음의 00도 한 글자만 다릅니다.",
    body: <>{([[22, ["00", "01", "10", "11"], [1, 2, 1], "그냥 세는 차례"], [102, ["00", "01", "11", "10"], [1, 1, 1], "카르노맵의 차례"]] as const).map(([y, v, d, n]) => <g key={y}><T x={14} y={y - 6} a="start" s={13} b>{n}</T>{v.map((t, i) => <g key={t}><rect x={20 + i * 88} y={y} width={54} height={32} fill={PAPER} stroke={INK} strokeWidth={1.5} /><T x={47 + i * 88} y={y + 22} s={17} b>{t}</T>{i < 3 && <><A p={[76 + i * 88, y + 16, 106 + i * 88, y + 16]} c={d[i] > 1 ? RED : GREEN} /><T x={91 + i * 88} y={y + 50} s={13} c={d[i] > 1 ? RED : GREEN} b>{d[i]}개</T></>}</g>)}</g>)}</>,
  },
  "km-group": {
    h: 172, alt: "세 글자 카르노맵에서 A가 1인 아랫줄 네 칸을 묶고, BC가 11인 두 칸을 묶는다",
    caption: "아랫줄 4칸은 A, 세로 2칸은 BC. 그래서 A + BC입니다.",
    body: <><T x={60} y={28} b>A＼BC</T>{["00", "01", "11", "10"].map((t, i) => <T key={t} x={124 + i * 62} y={28} b>{t}</T>)}{[0, 1].map((r) => <g key={r}><T x={60} y={70 + r * 52} b>{r}</T>{[0, 1, 2, 3].map((c) => <g key={c}><rect x={94 + c * 62} y={38 + r * 52} width={62} height={52} fill={PAPER} stroke={INK} strokeWidth={1.2} /><T x={125 + c * 62} y={71 + r * 52} s={18} b={!!r || c === 2} c={r || c === 2 ? INK : LINE}>{r || c === 2 ? 1 : 0}</T></g>)}</g>)}<rect x={100} y={97} width={236} height={39} rx={14} fill="none" stroke={RUST} strokeWidth={3.5} /><rect x={225} y={44} width={48} height={97} rx={14} fill="none" stroke={BLUE} strokeWidth={3.5} /><T x={130} y={164} c={RUST} b>A만 그대로</T><T x={264} y={164} c={BLUE} b>BC만 그대로</T></>,
  },
  "ad-half": {
    h: 166, alt: "A와 B를 더한 표. 서로 다르면 합이 1, 둘 다 1이면 올림이 1",
    caption: "합은 서로 다를 때, 올림은 둘 다 1일 때만 1입니다.",
    body: <><Table x={24} y={14} w={46} h={28} rows={[["A", "B", "올림", "합"], ["0", "0", "0", "0"], ["0", "1", "0", "1"], ["1", "0", "0", "1"], ["1", "1", "1", "0"]]} hot={(r, c) => (r && ((c === 3 && (r === 2 || r === 3)) || (c === 2 && r === 4)) ? AMP : undefined)} /><T x={280} y={60} c={RUST} b>합 = XOR</T><T x={280} y={82}>다르면 1</T><T x={280} y={116} c={RUST} b>올림 = AND</T><T x={280} y={138}>둘 다 1이면 1</T></>,
  },
  "ad-full": {
    h: 166, alt: "반가산기 두 개를 이어 x, y, z를 더하고, 두 올림을 OR로 묶은 전가산기",
    caption: "먼저 x와 y를 더하고, 그 합에 z를 더합니다.",
    body: <><T x={16} y={36} b>x</T><T x={16} y={62} b>y</T><T x={16} y={112} b>z</T><L p={[26, 31, 50, 31]} /><L p={[26, 57, 50, 57]} /><Box x={50} y={18} w={74} h={52} f={AMP}>반가산기</Box><L p={[124, 30, 168, 30]} /><T x={144} y={23} s={13} b>합</T><L p={[26, 107, 140, 107, 140, 56, 168, 56]} /><Box x={168} y={18} w={74} h={52} f={AMP}>반가산기</Box><L p={[242, 30, 320, 30]} /><T x={338} y={35} c={RUST} b>S</T><L p={[100, 70, 100, 146, 262, 146]} c={BLUE} /><L p={[205, 70, 205, 128, 262, 128]} c={BLUE} /><T x={112} y={90} a="start" s={13} c={BLUE} b>올림</T><T x={212} y={100} a="start" s={13} c={BLUE} b>올림</T><Gate k="OR" x={258} y={137} /><L p={[294, 137, 320, 137]} c={BLUE} /><T x={338} y={142} c={RUST} b>C</T></>,
  },
  "jk-time": {
    h: 206, alt: "클록이 올라가는 순간마다 J와 K를 보고 Q가 켜지고, 그대로 있고, 뒤집히고, 켜진다",
    caption: "점선(클록이 올라가는 순간)에서만 Q가 바뀝니다.",
    body: <>{[0, 1, 2, 3].map((i) => <L key={i} p={[92 + i * 66, 14, 92 + i * 66, 182]} d c={SOFT} w={1.2} />)}<T x={30} y={36} b>클록</T><L p={[60, 42, ...[0, 1, 2, 3].flatMap((i) => [92 + i * 66, 42, 92 + i * 66, 20, 124 + i * 66, 20, 124 + i * 66, 42]), 346, 42]} c={INK} w={2.5} /><T x={30} y={82} b>J K</T>{["1 0", "0 0", "1 1", "1 1"].map((t, i) => <T key={i} x={96 + i * 66} y={82} a="start" s={16} c={BLUE} b>{t}</T>)}{["켜라", "그대로", "뒤집기", "뒤집기"].map((t, i) => <T key={i} x={96 + i * 66} y={106} a="start" s={13}>{t}</T>)}<T x={30} y={162} b>Q</T><L p={[60, 170, 92, 170, 92, 130, 224, 130, 224, 170, 290, 170, 290, 130, 346, 130]} c={RUST} w={3.5} /><T x={184} y={150} s={13} c={RUST} b>1</T><T x={258} y={162} s={13} c={RUST} b>0</T><T x={320} y={150} s={13} c={RUST} b>1</T></>,
  },
}
