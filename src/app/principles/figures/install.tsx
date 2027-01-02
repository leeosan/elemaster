import { A, AMP, BLUE, Box, Coil, Dot, GREEN, INK, L, PAPER, RED, Ring, RUST, SOFT, T } from "@/app/components/draw"
import { Halves, type Figs } from "./kit"

export const INSTALL_FIGS: Figs = {
  "lx-flow": {
    h: 196, alt: "전등에서 나온 빛 10000 가운데 절반은 벽과 천장에 먹히고 5000이 20제곱미터 바닥에 닿아 250럭스가 된다",
    caption: "닿은 빛 5,000 ÷ 넓이 20 = 250lx입니다.",
    body: <><polygon points="180,34 70,150 290,150" fill="#FFE9B8" /><L p={[24, 12, 336, 12]} w={3} c={SOFT} /><L p={[24, 12, 24, 150]} w={3} c={SOFT} /><L p={[336, 12, 336, 150]} w={3} c={SOFT} /><rect x={24} y={150} width={312} height={12} fill={AMP} stroke={INK} strokeWidth={1.5} /><circle cx={180} cy={28} r={12} fill="#FFD166" stroke={INK} strokeWidth={2} /><T x={204} y={34} a="start" b>10,000lm</T><A p={[166, 34, 34, 66]} c={SOFT} w={2} /><A p={[192, 40, 326, 90]} c={SOFT} w={2} /><T x={66} y={92} s={13} c={SOFT}>벽이 먹음</T><A p={[160, 52, 130, 144]} c={RUST} w={4} /><A p={[180, 52, 180, 144]} c={RUST} w={4} /><A p={[200, 52, 230, 144]} c={RUST} w={4} /><T x={180} y={184} c={RUST} b>바닥 20m²에 5,000lm</T></>,
  },
  "pm-lift": {
    h: 186, alt: "아래 물통에서 1초에 100킬로그램의 물을 10미터 위 물통으로 올리는 펌프",
    caption: "9.8 × 0.1 × 10 = 9.8kW. 여기에 효율과 여유를 더합니다.",
    body: <><rect x={30} y={134} width={110} height={42} fill="#DCE4EB" stroke={INK} strokeWidth={2} /><T x={85} y={160}>아래 물통</T><rect x={200} y={14} width={110} height={42} fill="#DCE4EB" stroke={INK} strokeWidth={2} /><T x={255} y={40}>위 물통</T><L p={[140, 150, 176, 150, 176, 30, 200, 30]} c={BLUE} w={7} /><Ring x={176} y={150} r={17} f={AMP} s={16}>P</Ring><A p={[176, 116, 176, 64]} c={RUST} w={4} /><T x={164} y={82} a="end" c={RUST} b>1초에 100kg</T><A p={[330, 36, 330, 156]} both w={2} /><T x={322} y={102} a="end" b>10m</T><L p={[150, 176, 346, 176]} d c={SOFT} w={1.2} /></>,
  },
  "ct-cancel": {
    h: 212, alt: "왼쪽은 2차 전류가 1차의 자기장을 지워 철심이 조용하고, 오른쪽은 2차가 열려 철심의 자기장이 커지고 높은 전압이 생긴다",
    caption: "1차 전류는 어느 쪽이나 같습니다.",
    body: <><Halves l="2차가 이어짐" r="2차가 열림" h={212} />{([[90, 0], [270, 1]] as const).map(([x, o]) => <g key={x}><circle cx={x} cy={92} r={44} fill="none" stroke={o ? RED : "#E3D6BF"} strokeWidth={18} /><circle cx={x} cy={92} r={53} fill="none" stroke={INK} strokeWidth={1.5} /><circle cx={x} cy={92} r={35} fill="none" stroke={INK} strokeWidth={1.5} /><L p={[x - 22, 92, x + 22, 92]} w={7} c={RUST} /><T x={x} y={80} s={13} c={RUST} b>1차</T>{[0, 1, 2].map((i) => <L key={i} p={[x - 12 + i * 12, 124, x - 12 + i * 12, 148]} w={3.5} c={BLUE} />)}{[-1, 1].map((d) => <L key={d} p={o ? [x + d * 12, 148, x + d * 30, 164] : [x + d * 12, 148, x + d * 26, 148, x + d * 26, 166, x + d * 15, 166]} c={BLUE} />)}{o ? <><circle cx={x - 32} cy={166} r={4} fill={PAPER} stroke={BLUE} strokeWidth={2} /><circle cx={x + 32} cy={166} r={4} fill={PAPER} stroke={BLUE} strokeWidth={2} /><T x={x} y={180} s={13} c={RED} b>수천 V</T></> : <Ring x={x} y={166} r={15} f="#FBF1E6">A</Ring>}<T x={x} y={204} c={o ? RED : GREEN} b>{o ? "철심이 뜨겁다" : "철심이 조용하다"}</T></g>)}</>,
  },
  "ct-pt": {
    h: 186, alt: "선로에 CT는 한 줄로 끼어 전류계로, PT는 두 선 사이에 나란히 이어져 전압계로 간다",
    caption: "CT는 이어 두고, PT는 열어 두는 쪽이 안전합니다.",
    body: <><L p={[20, 34, 80, 34]} w={4} /><Coil x={80} y={34} n={4} r={7} w={3} c={RUST} /><L p={[136, 34, 340, 34]} w={4} /><L p={[20, 168, 340, 168]} w={4} /><Coil x={80} y={58} n={4} r={7} flip c={BLUE} w={3} /><L p={[80, 58, 64, 58, 64, 104, 88, 104]} c={BLUE} /><L p={[136, 58, 152, 58, 152, 104, 128, 104]} c={BLUE} /><Ring x={108} y={104} r={20} f="#FBF1E6" s={17}>A</Ring><T x={108} y={20} c={RUST} b>CT 직렬</T><T x={108} y={146} c={RED} b>열지 말 것</T>
      <Dot x={220} y={34} /><Dot x={220} y={168} /><L p={[220, 34, 220, 72]} /><Coil x={220} y={72} n={4} r={7} v c={RUST} w={3} /><L p={[220, 128, 220, 168]} /><Coil x={244} y={72} n={4} r={7} v flip c={BLUE} w={3} /><L p={[244, 72, 296, 72, 296, 80]} c={BLUE} /><L p={[244, 128, 296, 128, 296, 120]} c={BLUE} /><Ring x={296} y={100} r={20} f="#FBF1E6" s={17}>V</Ring><T x={264} y={20} c={RUST} b>PT 병렬</T><T x={282} y={152} c={RED} b>잇지 말 것</T></>,
  },
}
