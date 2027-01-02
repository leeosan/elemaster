import { THEORY } from "./theory"
import { MACHINE } from "./machine"
import { POWER } from "./power"
import { ELECTRONICS } from "./electronics"
import { DIGITAL } from "./digital"
import { INSTALL } from "./install"
import { MANAGE } from "./manage"

export * from "./types"
/** 과목 차례(필수개념과 같다). 과목 안은 배우기 좋은 차례. */
export const LESSONS = [...THEORY, ...MACHINE, ...POWER, ...ELECTRONICS, ...INSTALL, ...DIGITAL, ...MANAGE]
