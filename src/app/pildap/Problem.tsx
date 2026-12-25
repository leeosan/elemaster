import type { ReactNode } from "react"
import type { Item } from "./load"
import OftenBox from "./Often"
import Sources from "./Sources"
import Text from "./Text"

/** 필답 문제 하나: 빈출 → 문제 → 답과 풀이(누르면 열림) → 풀이 영상과 원문. children = 풀이 끝에 덧붙일 것.
 *  회차별 쪽에서는 서버가, 회차 단추(Picker)에서는 누를 때 브라우저가 그린다. */
export default function Problem({ item, children }: { item: Item; children?: ReactNode }) {
  return (
    <>
      {item.text ? (
        <>
          <OftenBox q={item} often={item.often} />
          <Text text={item.text.question} />
          <details className="group mt-4">
            <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center rounded bg-amp px-4 text-[15px] font-bold text-ink hover:brightness-105 [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">답과 풀이 보기</span><span className="hidden group-open:inline">답과 풀이 접기</span>
            </summary>
            <div className="mt-4 border-t border-line pt-4"><Text text={item.text.answer} />{children}</div>
          </details>
        </>
      ) : <p>문제는 원문에서 볼 수 있습니다.</p>}
      <Sources item={item} />
    </>
  )
}
