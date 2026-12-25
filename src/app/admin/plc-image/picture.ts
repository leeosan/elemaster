// 브라우저에서: 붙여 넣은 그림을 AI 가 읽기 좋은 크기로 맞추기 + 지난 작업을 이 브라우저에 남기기(IndexedDB, 서버에는 남기지 않음).
import type { Counter, Kind, Mode, Reading, Rung, Timer } from "@/lib/plc/program"
import type { ReadInfo } from "@/lib/plc/read-picture"

export type Pic = { blob: Blob; width: number; height: number }

// AI 가 그대로 받는 한도: 28px 칸으로 세어 긴 변 2576px, 4784칸. 넘으면 AI 쪽에서 줄여 좌표가 어긋난다.
const fits = (w: number, h: number) => {
  const a = Math.ceil(w / 28), b = Math.ceil(h / 28)
  return a * 28 <= 2576 && b * 28 <= 2576 && a * b <= 4784
}
const MAX_BYTES = 3.9 * 1024 * 1024

/** 큰 그림은 줄이고, 작은 캡처는 2배까지 키운다(막대가 붙었는지 떨어졌는지가 잘 보이게). */
export async function fitPicture(file: Blob): Promise<Pic> {
  let bmp: ImageBitmap
  try { bmp = await createImageBitmap(file) } catch { throw new Error("그림 파일을 열지 못했습니다. PNG·JPG·WebP 인지 확인하세요") }
  let k = 2
  while (!fits(Math.round(bmp.width * k), Math.round(bmp.height * k))) k -= 0.005
  for (; ; k *= 0.8) {
    const width = Math.round(bmp.width * k), height = Math.round(bmp.height * k)
    const cv = document.createElement("canvas")
    cv.width = width; cv.height = height
    const g = cv.getContext("2d")!
    g.fillStyle = "#fff"; g.fillRect(0, 0, width, height)
    g.imageSmoothingQuality = "high"
    g.drawImage(bmp, 0, 0, width, height)
    for (const [type, q] of [["image/png", undefined], ["image/jpeg", 0.92]] as const) {
      const blob = await new Promise<Blob | null>((ok) => cv.toBlob(ok, type, q))
      if (blob && blob.size <= MAX_BYTES) { bmp.close(); return { blob, width, height } }
    }
  }
}

/** 표 한 줄 + 화면에서 쓰는 것(ok = 원본과 견줘 확인함). */
export type Row = Rung & { id: number; ok: boolean }
export type Work = {
  id: string; at: number; pic: Pic | null; kind: Kind; title: string
  rows: Row[]; timers: Timer[]; counters: Counter[]; own: Record<string, string>
  unsure: { coil: string; note: string }[]; info: ReadInfo | null
  second: Reading | null   // 한 번 더 읽은 표
  mode: Mode
}
export type WorkName = { id: string; at: number; title: string; left: number }

const KEEP = 30
function open(): Promise<IDBDatabase> {
  return new Promise((ok, bad) => {
    const q = indexedDB.open("plc-image", 1)
    q.onupgradeneeded = () => q.result.createObjectStore("works", { keyPath: "id" })
    q.onsuccess = () => ok(q.result)
    q.onerror = () => bad(q.error)
  })
}
async function run<T>(mode: IDBTransactionMode, act: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open()
  try { return await new Promise<T>((ok, bad) => { const q = act(db.transaction("works", mode).objectStore("works")); q.onsuccess = () => ok(q.result); q.onerror = () => bad(q.error) }) }
  finally { db.close() }
}
export async function listWorks(): Promise<WorkName[]> {
  const all = await run<Work[]>("readonly", (s) => s.getAll())
  return all.sort((a, b) => b.at - a.at).map((w) => ({ id: w.id, at: w.at, title: w.title, left: w.rows.filter((r) => !r.ok).length }))
}
export const getWork = (id: string) => run<Work | undefined>("readonly", (s) => s.get(id))
export const dropWork = (id: string) => run("readwrite", (s) => s.delete(id))
export async function saveWork(w: Work) {
  await run("readwrite", (s) => s.put(w))
  for (const old of (await listWorks()).slice(KEEP)) await dropWork(old.id)
}

/** 클립보드에는 PNG 만 넣을 수 있다. */
export async function pngOf(pic: Pic): Promise<Blob> {
  if (pic.blob.type === "image/png") return pic.blob
  const bmp = await createImageBitmap(pic.blob), cv = document.createElement("canvas")
  cv.width = pic.width; cv.height = pic.height
  cv.getContext("2d")!.drawImage(bmp, 0, 0)
  bmp.close()
  return new Promise((ok, bad) => cv.toBlob((b) => (b ? ok(b) : bad(new Error("그림을 바꾸지 못했습니다"))), "image/png"))
}
