import { THEORY_FIGS } from "./theory"
import { MACHINE_FIGS } from "./machine"
import { POWER_FIGS } from "./power"
import { ELECTRONICS_FIGS } from "./electronics"
import { INSTALL_FIGS } from "./install"
import { MANAGE_FIGS } from "./manage"
import { MEMO_FIGS } from "./memo"
import { DIGITAL_FIGS } from "./digital"
import type { Figs } from "./kit"

// 열쇠 = src/lib/principles 의 fig·after. 서버에서 그려 수업 화면에 필요한 것만 보낸다([topic]/page.tsx).
export const FIGURES: Figs = { ...THEORY_FIGS, ...MACHINE_FIGS, ...POWER_FIGS, ...ELECTRONICS_FIGS, ...INSTALL_FIGS, ...DIGITAL_FIGS, ...MANAGE_FIGS, ...MEMO_FIGS }
