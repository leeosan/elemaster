import type { Item } from "./load"
import Picker from "./Picker"

export type AskedRow = { what: string; items: Item[] }

/** "이렇게 나왔습니다": 묻는 꼴마다 나온 회차. 회차를 누르면 그 아래에서 문제가 열린다 */
export default function Asked({ name, rows }: { name: string; rows: AskedRow[] }) {
  return (
    <section aria-label={`${name}: 나온 회차`} className="mt-5 border-t border-line pt-4">
      <h3 className="text-[17px] font-bold">이렇게 나왔습니다</h3>
      <p className="mt-0.5 text-[14px] text-muted">회차를 누르면 문제와 풀이가 열립니다.</p>
      <ul className="mt-3 space-y-4">
        {rows.map((row) => <li key={row.what}><p className="leading-snug">{row.what}</p><Picker items={row.items} /></li>)}
      </ul>
    </section>
  )
}
