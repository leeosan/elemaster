import { A, AMP, BLUE, Box, C, Dot, GREEN, INK, L, LINE, PAPER, RED, Ring, RUST, SOFT, T } from "@/app/components/draw"
import { Arc, Bits, Motor, Parts, Shunt, SPIN, type Figs } from "./kit"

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
}
