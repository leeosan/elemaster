import type { ReactNode } from "react"
import { A, AMP, BLUE, Box, INK, L, LINE, PAPER, Ring, RUST, SOFT, T, type Figure } from "@/app/components/draw"

// PLC 기본개념의 설명 그림(lib/plc-basics.ts 의 { fig }). 도구는 components/draw.tsx.
const HOT = "#CFE0EE"
const Lamp = ({ x, y, on, r = 17, children }: { x: number; y: number; on?: boolean; r?: number; children: ReactNode }) =>
  <Ring x={x} y={y} r={r} f={on ? AMP : "#EEE4D2"} c={on ? RUST : INK} s={13}>{children}</Ring>
/** 자판 하나 */
const Cap = ({ x, y, w, children }: { x: number; y: number; w: number; children: ReactNode }) =>
  <g><rect x={x - w / 2} y={y - 13} width={w} height={27} rx={5} fill={LINE} /><rect x={x - w / 2} y={y - 14} width={w} height={24} rx={5} fill={PAPER} stroke={INK} strokeWidth={1.6} /><T x={x} y={y + 3} s={13} b>{children}</T></g>

/** 래더 기호: 가운데 (x,y), 폭 64 */
function Mark({ x, y, k }: { x: number; y: number; k: string }) {
  const wire = (g: number) => <><L p={[x - 34, y, x - g, y]} w={1.8} /><L p={[x + g, y, x + 34, y]} w={1.8} /></>
  if (k === "coil") return <g>{wire(15)}<path d={`M${x - 8} ${y - 13}Q${x - 21} ${y} ${x - 8} ${y + 13}M${x + 8} ${y - 13}Q${x + 21} ${y} ${x + 8} ${y + 13}`} fill="none" stroke={INK} strokeWidth={2.4} /></g>
  if (k === "box") return <g>{wire(28)}<rect x={x - 28} y={y - 13} width={56} height={26} fill={PAPER} stroke={INK} strokeWidth={2} /><T x={x} y={y + 5} s={13} b>TON</T></g>
  const g = k === "P" || k === "N" ? 10 : 7
  return <g>{wire(g)}<L p={[x - g, y - 13, x - g, y + 13]} w={2.4} /><L p={[x + g, y - 13, x + g, y + 13]} w={2.4} />{k === "b" && <L p={[x - 11, y + 14, x + 11, y - 14]} />}{g === 10 && <T x={x} y={y + 5} s={13} b>{k}</T>}</g>
}

const KEYS = [["a", "F3", "a접점"], ["b", "F4", "b접점"], ["coil", "F9", "코일"], ["P", "Shift+F1", "양변환 접점"], ["N", "Shift+F2", "음변환 접점"], ["box", "F10", "명령 상자"]]
// 두 과제의 흐름: 스위치, 하는 일 둘
const TASKS: [y: number, name: string, sw: string, fill: string, steps: [string, string][]][] = [
  [50, "1과제", "SS_A", HOT, [["모드 고르기", "PB_A, PB_B"], ["타이머", "몇 초째인가"]]],
  [146, "2과제", "SS_B", "#F7CFA3", [["횟수 세기", "PB_A, PB_B"], ["계산과 비교", "어느 램프인가"]]],
]
// 수직선: 값 v 의 자리
const V = (v: number) => 16 + v * 18.4
const FLOW = [["입출력 표", "PB_A = P0, PL_A = P40"], ["운전", "시작, 정지 → M0"], ["시간과 횟수", "T0, C0"], ["계산", "D0, D1"], ["램프", "M0 과 비교 → P40, P41"]]

// 타임차트 그림: 0초 = x 84, 1초 = 42
const S = (t: number) => 84 + t * 42
const wave = (on: [number, number][], y: number, from = -0.35, to = 6.3) => [S(from), y, ...on.flatMap(([a, b]) => [S(a), y, S(a), y - 24, S(b), y - 24, S(b), y]), S(to), y]
const PLA: [number, number][] = [[0, 1], [2, 3], [4, 5], [6, 6.3]], PLB: [number, number][] = [[1, 4], [5, 6.3]]

export const FIGURES: Record<string, Figure> = {
  tasks: {
    h: 200, caption: "스위치로 과제를 고릅니다. 램프 다섯 개는 두 과제가 함께 씁니다.",
    alt: "SS_A 를 켜면 1과제: 버튼으로 모드를 고르고 타이머로 몇 초째인지 본다. SS_B 를 켜면 2과제: 버튼을 누른 횟수를 세고 계산과 비교로 어느 램프인지 정한다. 둘 다 램프 PL_A 부터 PL_E 까지로 이어진다.",
    body: <g>
      {TASKS.map(([y, name, sw, fill, steps]) => (
        <g key={sw}>
          <T x={28} y={y - 22} b c={RUST}>{name}</T><Box x={3} y={y - 14} w={50} h={28}>{sw}</Box><A p={[53, y, 66, y]} />
          {steps.map(([t, u], i) => <g key={t}><rect x={68 + i * 114} y={y - 26} width={100} height={52} rx={5} fill={fill} stroke={INK} strokeWidth={1.8} /><T x={118 + i * 114} y={y - 4} b>{t}</T><T x={118 + i * 114} y={y + 16} s={13} c={SOFT}>{u}</T></g>)}
          <A p={[168, y, 180, y]} /><L p={[282, y, 298, y]} />
        </g>
      ))}
      <L p={[298, 22, 298, 174]} />
      {["PL_A", "PL_B", "PL_C", "PL_D", "PL_E"].map((n, i) => <g key={n}><L p={[298, 22 + i * 38, 322, 22 + i * 38]} /><Lamp x={339} y={22 + i * 38} on={i === 0}>{n}</Lamp></g>)}
    </g>,
  },
  root: {
    h: 128, caption: "13은 9 이상 16 미만입니다. 그래서 제곱근의 정수 부분은 3입니다.",
    alt: "0부터 17까지 수직선. 1, 4, 9, 16 에 세로줄이 있고 그 사이에 제곱근의 정수 부분 1, 2, 3, 4 가 적혀 있다. 13 은 9 와 16 사이라 3 이다.",
    body: <g>
      {[[1, 4], [4, 9], [9, 16], [16, 18.4]].map(([a, b], i) => <g key={a}><rect x={V(a)} y={48} width={V(b) - V(a)} height={34} fill={i === 2 ? "#F7CFA3" : PAPER} stroke={INK} strokeWidth={1.6} /><T x={(V(a) + V(b)) / 2} y={71} s={17} b c={i === 2 ? RUST : INK}>{i + 1}</T></g>)}
      {[1, 4, 9, 16].map((v) => <g key={v}><L p={[V(v), 82, V(v), 90]} w={1.8} /><T x={V(v)} y={106} b>{v}</T><T x={V(v)} y={123} s={13} c={SOFT}>{`${Math.sqrt(v)} × ${Math.sqrt(v)}`}</T></g>)}
      <A p={[V(13), 26, V(13), 46]} c={RUST} /><T x={V(13)} y={20} s={16} b c={RUST}>13</T><T x={16} y={36} a="start" s={13} c={SOFT}>칸 안의 수가 제곱근</T>
    </g>,
  },
  io: {
    h: 176, caption: "버튼과 램프 사이를 프로그램이 이어 줍니다.",
    alt: "왼쪽 버튼 PB_A, PB_B 와 스위치 SS_A 가 PLC 의 입력 P0, P1, P3 에, 오른쪽 출력 P40, P41, P42 가 램프 PL_A, PL_B, PL_C 에 이어진 그림. 가운데는 프로그램.",
    body: <g>
      {["PB_A", "PB_B", "SS_A"].map((n, i) => <g key={n}><Box x={4} y={24 + i * 42} w={56} h={28}>{n}</Box><L p={[60, 38 + i * 42, 104, 38 + i * 42]} /></g>)}
      <rect x={104} y={8} width={152} height={138} rx={6} fill={PAPER} stroke={INK} strokeWidth={2.4} />
      {["P0", "P1", "P3"].map((n, i) => <T key={n} x={112} y={43 + i * 42} a="start" s={13} b c={BLUE}>{n}</T>)}
      {["P40", "P41", "P42"].map((n, i) => <T key={n} x={249} y={43 + i * 42} a="end" s={13} b c={RUST}>{n}</T>)}
      <g><L p={[146, 34, 146, 104]} w={1.8} /><L p={[212, 34, 212, 104]} w={1.8} />{[0, 1, 2].map((i) => { const y = 48 + i * 22; return <g key={i}><L p={[146, y, 160, y]} w={1.6} /><L p={[160, y - 6, 160, y + 6]} w={1.8} /><L p={[167, y - 6, 167, y + 6]} w={1.8} /><L p={[167, y, 188, y]} w={1.6} /><circle cx={194} cy={y} r={6} fill="none" stroke={INK} strokeWidth={1.8} /><L p={[200, y, 212, y]} w={1.6} /></g> })}</g>
      <T x={179} y={27} b>PLC</T><T x={179} y={134} s={13} c={SOFT}>프로그램</T>
      {["PL_A", "PL_B", "PL_C"].map((n, i) => <g key={n}><L p={[256, 38 + i * 42, 312, 38 + i * 42]} /><Lamp x={331} y={38 + i * 42} r={19} on={i === 0}>{n}</Lamp></g>)}
      <T x={32} y={168} s={13} c={SOFT}>버튼, 스위치</T><T x={128} y={168} s={13} c={BLUE}>입력</T><T x={234} y={168} s={13} c={RUST}>출력</T><T x={331} y={168} s={13} c={SOFT}>램프</T>
    </g>,
  },
  scan: {
    h: 128, caption: "세 가지를 끝없이 되풀이합니다. 한 바퀴가 1스캔입니다.",
    alt: "스캔 한 바퀴: 입력 읽기, 프로그램 계산(위에서 아래로), 출력 내보내기를 차례로 하고 다시 처음으로 돌아간다.",
    body: <g>
      {[["① 입력 읽기", "버튼 상태"], ["② 계산", "위에서 아래로"], ["③ 내보내기", "램프 켜고 끄기"]].map(([t, u], i) => (
        <g key={t}><rect x={3 + i * 124} y={8} width={106} height={58} rx={5} fill={i === 1 ? HOT : PAPER} stroke={INK} strokeWidth={2} /><T x={56 + i * 124} y={33} b>{t}</T><T x={56 + i * 124} y={54} s={13} c={SOFT}>{u}</T></g>
      ))}
      <A p={[110, 37, 126, 37]} /><A p={[234, 37, 250, 37]} />
      <L p={[304, 67, 304, 98, 56, 98]} c={RUST} /><A p={[56, 98, 56, 68]} c={RUST} /><T x={180} y={118} s={13} c={RUST} b>다시 처음부터</T>
    </g>,
  },
  keys: {
    h: 226, caption: "기호와 놓는 키. 키를 누르면 번호를 적는 칸이 나옵니다.",
    alt: "래더 기호와 단축키. a접점 F3, b접점 F4, 코일 F9, 양변환 접점 Shift+F1, 음변환 접점 Shift+F2, 명령 상자 F10.",
    body: <g>{KEYS.map(([k, key, name], i) => {
      const x = 60 + (i % 3) * 120, y = 24 + Math.floor(i / 3) * 114
      return <g key={k}><Mark x={x} y={y} k={k} /><Cap x={x} y={y + 40} w={key.length > 3 ? 74 : 40}>{key}</Cap><T x={x} y={y + 72} s={13}>{name}</T></g>
    })}</g>,
  },
  word: {
    h: 118, caption: "워드 P0004 하나에 비트 P40부터 P4F까지 16개가 들어 있습니다.",
    alt: "4번 워드 P0004 를 16칸으로 나눈 그림. 오른쪽 끝이 0번 비트 P40, 왼쪽 끝이 F번 비트 P4F. 오른쪽 다섯 칸 P40~P44 가 램프 자리.",
    body: <g>
      <L p={[12, 28, 12, 20, 348, 20, 348, 28]} c={SOFT} w={1.6} /><rect x={122} y={8} width={116} height={24} fill={PAPER} /><T x={180} y={25} b>워드 P0004</T>
      {"FEDCBA9876543210".split("").map((d, i) => <g key={d}><rect x={12 + i * 21} y={40} width={21} height={30} fill={i > 10 ? AMP : PAPER} stroke={INK} strokeWidth={1.4} /><T x={22.5 + i * 21} y={60} b>{d}</T></g>)}
      <T x={12} y={90} a="start" s={13}>P4F</T><T x={348} y={90} a="end" s={13}>P40</T>
      <L p={[244, 76, 244, 98, 300, 98]} c={RUST} w={1.4} /><T x={238} y={112} a="end" s={13} c={RUST} b>램프 다섯 개: P40~P44</T><L p={[244, 98, 244, 108]} c={RUST} w={1.4} />
    </g>,
  },
  binary: {
    h: 134, caption: "켤 램프의 값을 더합니다. 21을 넣으면 PL_E, PL_C, PL_A가 켜집니다.",
    alt: "램프 다섯 개의 값. PL_E 16, PL_D 8, PL_C 4, PL_B 2, PL_A 1. 16 더하기 4 더하기 1 은 21 이라 PL_E, PL_C, PL_A 가 켜진 그림.",
    body: <g>
      {[["PL_E", 16, 1], ["PL_D", 8, 0], ["PL_C", 4, 1], ["PL_B", 2, 0], ["PL_A", 1, 1]].map(([n, v, on], i) => (
        <g key={n}><T x={40 + i * 70} y={20} s={17} b c={on ? RUST : SOFT}>{v}</T><Lamp x={40 + i * 70} y={54} r={22} on={!!on}>{n}</Lamp><T x={40 + i * 70} y={96} s={13} c={SOFT}>{`P${44 - i}`}</T></g>
      ))}
      <T x={180} y={126} s={16} b>16 + 4 + 1 = 21</T>
    </g>,
  },
  split: {
    h: 116, caption: "타이머 T0 하나를 셋으로 나눕니다. 숫자는 0.1초 단위입니다.",
    alt: "T0 현재값 0에서 60까지를 세 구간으로 나눈 그림. 20 미만은 PL_A, 20 이상 40 미만은 PL_B, 40 이상은 PL_C.",
    body: <g>
      {["PL_A", "PL_B", "PL_C"].map((n, i) => <g key={n}><rect x={20 + i * 106} y={14} width={106} height={36} fill={["#F7CFA3", HOT, "#E4D6BC"][i]} stroke={INK} strokeWidth={1.6} /><T x={73 + i * 106} y={37} s={15} b>{n}</T></g>)}
      {[0, 20, 40, 60].map((v, i) => <g key={v}><L p={[20 + i * 106, 50, 20 + i * 106, 58]} w={1.6} /><T x={20 + i * 106} y={74} b>{v}</T></g>)}
      {["20 미만", "20 이상 40 미만", "40 이상"].map((t, i) => <T key={t} x={73 + i * 106} y={102} s={13} c={RUST}>{t}</T>)}
    </g>,
  },
  cut: {
    h: 226, caption: "바뀌는 곳마다 세로줄을 긋고 초를 적습니다. 4초마다 같은 모양이 되풀이됩니다.",
    alt: "타임차트. PB_A 를 누른 때가 0초. PL_A 는 0~1초와 2~3초, PL_B 는 1~4초에 켜지고 4초마다 되풀이된다. 0, 1, 2, 3, 4초에 세로줄이 있다.",
    body: <g>
      {[0, 1, 2, 3, 4].map((t) => <g key={t}><L p={[S(t), 12, S(t), 172]} c={t === 0 || t === 4 ? RUST : SOFT} w={t === 0 || t === 4 ? 2 : 1.4} d /><T x={S(t)} y={190} b c={t === 0 || t === 4 ? RUST : INK}>{t}</T></g>)}
      <T x={336} y={190} s={13} c={SOFT}>초</T>
      {([["PB_A", [[0, 0.4]], 46], ["PL_A", PLA, 106], ["PL_B", PLB, 164]] as [string, [number, number][], number][]).map(([n, on, y]) => (
        <g key={n}>{n !== "PB_A" && on.map(([a, b]) => <rect key={a} x={S(a)} y={y - 24} width={(b - a) * 42} height={24} fill="#F7CFA3" />)}<T x={8} y={y - 7} a="start" b>{n}</T><L p={wave(on, y)} /></g>
      ))}
      <A p={[S(0), 206, S(4), 206]} c={RUST} both /><rect x={S(2) - 44} y={196} width={88} height={20} fill={PAPER} /><T x={S(2)} y={211} s={13} b c={RUST}>한 묶음 4초</T>
    </g>,
  },
  flow: {
    h: 196, caption: "래더도 이 차례로 위에서 아래로 적으면 읽기 쉽습니다.",
    alt: "짜는 순서 다섯 단계. 입출력 표, 운전, 시간과 횟수, 계산, 램프.",
    body: <g>{FLOW.map(([t, u], i) => (
      <g key={t}><rect x={40} y={6 + i * 38} width={316} height={30} rx={4} fill={i === 4 ? "#F7CFA3" : PAPER} stroke={INK} strokeWidth={1.6} /><Ring x={18} y={21 + i * 38} r={12} c={RUST}>{i + 1}</Ring>
        {i < 4 && <A p={[18, 34 + i * 38, 18, 46 + i * 38]} c={RUST} w={1.4} />}<T x={52} y={26 + i * 38} a="start" b>{t}</T><T x={346} y={26 + i * 38} a="end" s={13} c={SOFT}>{u}</T></g>
    ))}</g>,
  },
}
