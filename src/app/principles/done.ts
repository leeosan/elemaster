// 끝낸 주제 표시 (2027-01-02 lee: 회원별로).
//  - 회원: DB 표 principle_done(자기 줄만, docs/db/2027-01-02-principle-done.sql). 어느 기기에서나 같은 표시.
//  - 비회원: 이 브라우저(KEY)에만. 로그인하면 보이지 않고, 계정으로 가져올지 묻는다(자동으로 옮기지 않음).
//  - 저장에 실패하면 회원 번호별로 WAIT 에 적어 두고 다음에 열 때 다시 보낸다. 그 회원으로 로그인했을 때만 보인다.
import { useSyncExternalStore } from "react"
import { createClient } from "@/lib/supabase"

const KEY = "elemaster_principles_done_v1", WAIT = "elemaster_principles_wait_v1", NO = "elemaster_principles_keep_v1"
type PerUser = Record<string, string[]>
/** who: null = 로그인 확인 중(아무것도 표시하지 않음). offer = 이 기기에서 가져올 수 있는 주제, waiting = 아직 저장 못 한 주제 */
export type DoneState = { who: "guest" | "member" | null; done: ReadonlySet<string>; offer: string[]; waiting: number; lost: boolean }

const EMPTY: DoneState = { who: null, done: new Set(), offer: [], waiting: 0, lost: false }
let state = EMPTY
let uid: string | null | undefined              // undefined = 아직 모름
let saved = new Set<string>()                   // 계정에 저장된 것
let lost = false                                // 계정 기록을 읽지 못함
let loaded = false
const early: string[] = []                      // 로그인 확인 전에 끝낸 주제
const runs = new Set<() => void>()

const read = (key: string) => { try { return localStorage.getItem(key) ?? "" } catch { return "" } }
const write = (key: string, v: string) => { try { if (v) localStorage.setItem(key, v); else localStorage.removeItem(key) } catch { /* 저장 못 함 */ } }
const device = () => read(KEY).split(",").filter(Boolean)
const perUser = (key: string): PerUser => { try { return Object(JSON.parse(read(key) || "{}")) } catch { return {} } }
const mine = (key: string) => (uid && perUser(key)[uid]) || []
function setMine(key: string, list: string[]) {
  if (!uid) return
  const all = perUser(key)
  if (list.length > 0) all[uid] = [...new Set(list)]; else delete all[uid]
  write(key, Object.keys(all).length > 0 ? JSON.stringify(all) : "")
}

function show() {
  if (uid === undefined) state = EMPTY
  else if (uid === null) state = { ...EMPTY, who: "guest", done: new Set(device()) }
  else {
    const wait = mine(WAIT), done = new Set([...saved, ...wait]), no = mine(NO)
    state = { who: "member", done, lost, waiting: wait.length, offer: loaded ? device().filter((s) => !done.has(s) && !no.includes(s)) : [] }
  }
  runs.forEach((run) => run())
}

/** 못 보낸 것까지 계정에 저장한다. 성공한 것만 WAIT 에서 뺀다. */
async function send(): Promise<boolean> {
  const me = uid, list = mine(WAIT)
  if (!me || list.length === 0) return true
  try {
    const { error } = await createClient().from("principle_done").upsert(list.map((slug) => ({ user_id: me, slug })), { onConflict: "user_id,slug", ignoreDuplicates: true })
    if (error) throw error
  } catch { return false }
  if (uid !== me) return true                   // 그 사이 다른 회원이 됨: WAIT 에 남겨도 다음에 다시 보내면 그만
  list.forEach((s) => saved.add(s))
  setMine(WAIT, mine(WAIT).filter((s) => !list.includes(s)))
  show()
  return true
}

async function load() {
  const me = uid
  try {
    const { data, error } = await createClient().from("principle_done").select("slug")
    if (error) throw error
    if (uid !== me) return
    saved = new Set([...saved, ...data.map((r) => r.slug as string)]); lost = false; loaded = true
  } catch { if (uid !== me) return; lost = !loaded }
  show()
  void send()
}

function became(next: string | null) {
  if (next !== uid) { uid = next; saved = new Set(); lost = false; loaded = false; show() }   // 앞 회원의 표시를 바로 지운다
  if (uid) void load()
  early.splice(0).forEach(markDone)
}

let started = false
function start() {
  if (started) return
  started = true
  window.addEventListener("storage", show)
  // 처음 한 번(INITIAL_SESSION), 로그인·로그아웃, 다른 탭에서 돌아올 때 온다. 이 안에서 바로 Supabase 를 부르면 서로 기다리므로 미룬다.
  createClient().auth.onAuthStateChange((event, session) => { if (event !== "TOKEN_REFRESHED") setTimeout(() => became(session?.user.id ?? null)) })
}

export function markDone(slug: string) {
  start()
  if (uid === undefined) early.push(slug)
  else if (state.done.has(slug)) return
  else if (uid === null) { write(KEY, [...device(), slug].join(",")); show() }
  else { setMine(WAIT, [...mine(WAIT), slug]); show(); void send() }
}

/** 이 기기의 표시를 내 기록으로 가져온다. 저장된 것만 이 기기에서 지운다(로그아웃한 뒤 남에게 보이지 않게). */
export async function takeDevice(): Promise<boolean> {
  const list = state.offer, before = mine(WAIT)
  setMine(WAIT, [...before, ...list])
  if (await send()) { write(KEY, device().filter((s) => !list.includes(s)).join(",")); show(); return true }
  setMine(WAIT, before)
  return false
}
/** 가져오지 않는다: 같은 표시는 이 회원에게 다시 묻지 않는다. */
export function leaveDevice() { setMine(NO, [...mine(NO), ...state.offer]); show() }

const watch = (run: () => void) => { start(); runs.add(run); return () => { runs.delete(run) } }
/** 끝낸 주제들. 서버에서는 비어 있다. */
export const useDone = () => useSyncExternalStore(watch, () => state, () => EMPTY)
