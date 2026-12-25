"use client"
import { useCallback, useEffect, useRef, useState } from "react"
import type { Pic, Row } from "./picture"

const NUMBER = "min-w-5 h-5 px-1 text-xs"
/** 그림이 번호를 붙이기에 좁으면(휴대폰에서 [전체]) 번호 대신 점만 찍는다 */
const DOT = " @max-[560px]:min-w-2 @max-[560px]:h-2 @max-[560px]:px-0 @max-[560px]:text-[0px]"

type Props = { pic: Pic; rows: { row: Row; no: number }[]; now: number | null; tall?: boolean; onPick: (id: number) => void }

/** 원본 그림. 코일 자리에 줄 번호를 붙여 아래 래더와 한 줄씩 견주게 한다. 번호를 누르면 그 줄로 간다.
 *  tall = 접점이 코일 위로 길게 놓인 그림(시퀀스 회로도): 줄을 고르면 그 세로줄이 보이게 키운다. */
export default function PictureView({ pic, rows, now, tall, onPick }: Props) {
  const [zoom, setZoom] = useState<number | null>(null)   // null = 손대지 않음
  const box = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null)
  const show = useCallback((el: HTMLImageElement | null) => {
    if (!el) return
    const url = URL.createObjectURL(pic.blob)
    el.src = url
    return () => URL.revokeObjectURL(url)
  }, [pic.blob])

  const at = rows.find((r) => r.row.id === now)?.row, placed = at?.x != null && at.y != null
  useEffect(() => {
    const b = box.current
    if (!b || at?.x == null || at.y == null) return
    b.scrollTo({ left: (at.x / pic.width) * b.scrollWidth - b.clientWidth / 2, top: (at.y / pic.height) * b.scrollHeight - b.clientHeight * (tall ? 0.86 : 0.5), behavior: "smooth" })
  }, [at, pic, zoom, tall])

  const whole = zoom === 1 || (zoom === null && !(tall && placed))
  // 손대지 않았을 때: 고른 줄이 있으면 접점이 잘 보이는 크기, 없으면 전체(좁은 화면에서는 번호가 겹치지 않을 만큼)
  const scale = (by: number) => { const b = box.current; if (b) setZoom(Math.min(6, Math.max(1, (b.scrollWidth / b.clientWidth) * by))) }
  const small = "min-w-8 h-8 px-2 rounded border border-gray-300 bg-white/95 text-sm font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-40"
  return (
    <div className="relative">
      <div ref={box} className={`overflow-auto border border-gray-200 rounded-lg bg-[#fff] ${rows.length ? "max-h-[40vh]" : "max-h-[60vh]"} ${whole ? "" : "cursor-grab active:cursor-grabbing"}`}
        onPointerDown={(e) => { if (e.pointerType === "mouse" && box.current) drag.current = { x: e.clientX, y: e.clientY, left: box.current.scrollLeft, top: box.current.scrollTop } }}
        onPointerMove={(e) => { const d = drag.current, b = box.current; if (d && b && e.buttons) { b.scrollLeft = d.left - (e.clientX - d.x); b.scrollTop = d.top - (e.clientY - d.y) } }}
        onPointerUp={() => { drag.current = null }} onPointerLeave={() => { drag.current = null }}>
        <div className="@container relative select-none" style={{ width: zoom ? `${zoom * 100}%` : `max(100%, ${!whole ? 1600 : rows.length ? 760 : 0}px)`, aspectRatio: `${pic.width} / ${pic.height}` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={show} alt="붙여 넣은 회로 그림" draggable={false} className="block w-full h-full" />
          {rows.map(({ row, no }) => row.x != null && row.y != null && (
            <button key={row.id} type="button" onClick={() => onPick(row.id)} aria-label={`${no}번 줄 ${row.coils.join("·")}`}
              className={"absolute -translate-x-1/2 w-max rounded font-bold leading-5 text-center " + (row.id === now ? NUMBER + " bg-blue-600 text-white ring-2 ring-blue-300 z-10" : NUMBER + DOT + (row.ok ? " bg-green-700 text-white" : " bg-amp text-ink"))}
              style={{ left: `${(row.x / pic.width) * 100}%`, top: `${((row.y + pic.width * 0.0095) / pic.height) * 100}%` }}>{no}</button>
          ))}
        </div>
      </div>
      <div className="absolute right-3 top-2 z-10 flex gap-1">
        <button type="button" className={small} onClick={() => scale(1 / 1.4)} disabled={zoom === 1} aria-label="그림 작게">－</button>
        <button type="button" className={small} onClick={() => scale(1.4)} aria-label="그림 크게">＋</button>
        <button type="button" className={small} onClick={() => setZoom(1)} disabled={zoom === 1}>전체</button>
      </div>
    </div>
  )
}
