import type { Figure } from "@/app/components/draw"
import { LOGIC } from "./logic"
import { CALC } from "./calc"
import { GROUND } from "./ground"
import { EQUIPMENT } from "./equipment"
import { RULES } from "./rules"

/** 필답 주제 id(lib/pildap.ts) → 그림들 */
export const FIGURES: Record<string, Figure[]> = { ...LOGIC, ...CALC, ...GROUND, ...EQUIPMENT, ...RULES }
