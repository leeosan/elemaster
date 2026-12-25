import type { ReactNode } from "react"

// 이 화면에서 같이 쓰는 단추·칸 모양 (다른 관리자 탭과 같은 색)
export const BTN = "px-3 py-1.5 rounded-lg text-sm font-semibold border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40"
export const BTN_MAIN = "px-5 py-2 rounded-lg text-base font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40"
export const INPUT = "border border-gray-300 rounded-lg px-2.5 py-1.5 text-sm bg-white"

export function Card({ title, side, children }: { title: string; side?: ReactNode; children: ReactNode }) {
  return (
    <section className="bg-white rounded-xl shadow p-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 mb-3">
        <h2 className="text-lg font-bold text-gray-800">{title}</h2>
        {side}
      </div>
      {children}
    </section>
  )
}

/** 둘 가운데 하나 고르기. */
export function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-lg border border-gray-300 overflow-hidden">
      {options.map(([v, name]) => (
        <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}
          className={"px-3 py-1.5 text-sm font-semibold " + (v === value ? "bg-gray-700 text-white" : "bg-white text-gray-600 hover:bg-gray-50")}>{name}</button>
      ))}
    </div>
  )
}
