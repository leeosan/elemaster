import { THEORY } from "./theory"
import { MACHINE } from "./machine"
import { POWER } from "./power"
import { ELECTRONICS } from "./electronics"
import { DIGITAL } from "./digital"
import { INSTALL } from "./install"
import { MANAGE } from "./manage"
import { MEMO_ELECTRONICS, MEMO_INSTALL, MEMO_MANAGE } from "./memo"

export * from "./types"
/** 과목 차례(필수개념과 같다). 과목 안은 배우기 좋은 차례, 외우는 주제(memo)는 그 과목의 뒤에. */
export const LESSONS = [...THEORY, ...MACHINE, ...POWER, ...ELECTRONICS, ...MEMO_ELECTRONICS, ...INSTALL, ...MEMO_INSTALL, ...DIGITAL, ...MANAGE, ...MEMO_MANAGE]
