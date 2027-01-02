// 끝낸 주제 표시: 이 브라우저에만 적는다(localStorage). 막혀 있으면 표시만 빠지고 수업은 그대로 된다.
import { useSyncExternalStore } from "react"

const KEY = "elemaster_principles_done_v1", EVENT = "elemaster-principles-done"
const read = () => { try { return localStorage.getItem(KEY) ?? "" } catch { return "" } }

export function markDone(slug: string) {
  const have = read().split(",").filter(Boolean)
  if (have.includes(slug)) return
  try { localStorage.setItem(KEY, [...have, slug].join(",")); window.dispatchEvent(new Event(EVENT)) } catch { /* 저장 못 함 */ }
}

const watch = (run: () => void) => {
  window.addEventListener("storage", run); window.addEventListener(EVENT, run)
  return () => { window.removeEventListener("storage", run); window.removeEventListener(EVENT, run) }
}
/** 끝낸 주제들. 서버에서는 비어 있다. */
export const useDone = () => new Set(useSyncExternalStore(watch, read, () => "").split(",").filter(Boolean))
