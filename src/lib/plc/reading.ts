// AI 가 답한 글 → 표(Reading). 바로 읽은 답과 Claude 채팅에서 복사해 온 답을 같은 길로 받는다. 2026-12-25 "이미지 → PLC"
import { cleanName, formatLogic, parseLogic } from "./logic"
import { DEFAULT_SECONDS, type Kind, type Reading } from "./program"

/** 화면에 그대로 보일 수 있는 실패 글. */
export class ReadError extends Error {}

const KINDS: Kind[] = ["sequence", "ladder", "condition", "other"]
const text = (v: unknown) => (typeof v === "string" ? v.trim() : "")
const rows = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => !!x && typeof x === "object") : [])
const positive = (v: unknown) => (typeof v === "number" && v > 0 ? v : null)
/** 식을 읽지 못하면 적힌 그대로 두어 화면에서 고치게 한다. */
const formula = (v: unknown) => { const s = text(v); try { return formatLogic(parseLogic(s)) } catch { return s } }

export function readAnswer(answer: string, size: { width: number; height: number }): Reading {
  let raw: Record<string, unknown>
  try { raw = JSON.parse(answer.slice(answer.indexOf("{"), answer.lastIndexOf("}") + 1)) } catch { throw new ReadError("답을 표로 풀지 못했습니다. { 로 시작해 } 로 끝나는 답 전체가 있어야 합니다") }
  if (!Array.isArray(raw.rungs)) throw new ReadError("답에 회로 줄(rungs)이 없습니다. 안내 글을 그대로 붙였는지 확인하세요")
  const at = (v: unknown, max: number) => (typeof v === "number" && v >= 0 && v <= max ? Math.round(v) : null)
  const rungs = rows(raw.rungs).map((r) => ({
    coils: (Array.isArray(r.coils) ? r.coils.map(text) : text(r.coils).split(/[,\s]+/)).map(cleanName).filter(Boolean),
    logic: formula(r.logic), x: at(r.x, size.width), y: at(r.y, size.height),
  }))
  // 그림에 시간이 없는 타이머도 빠뜨리지 않고, 임시 값이라고 표시해 둔다
  const given = new Map(rows(raw.timers).map((t) => [cleanName(text(t.name)), positive(t.seconds)] as const))
  for (const c of rungs.flatMap((r) => r.coils)) if (/^T\d*$/.test(c) && !given.has(c)) given.set(c, null)
  return {
    kind: KINDS.find((k) => k === raw.kind) ?? "sequence",
    title: text(raw.title),
    rungs,
    timers: [...given].map(([name, s]) => (s ? { name, seconds: s } : { name, seconds: DEFAULT_SECONDS, guess: true })),
    counters: rows(raw.counters).map((c) => ({ name: cleanName(text(c.name)), count: Math.round(positive(c.count) ?? 1), reset: formula(c.reset) })),
    unsure: rows(raw.unsure).map((u) => ({ coil: cleanName(text(u.coil)), note: text(u.note) })).filter((u) => u.note),
  }
}
