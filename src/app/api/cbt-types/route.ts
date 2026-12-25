import { cbtTypes } from "@/lib/cbt-types"

// 필기 기출의 출제 유형표 (문제 글 없음). 늘 같은 자료라 빌드 때 한 번 만들어 둔다.
export const dynamic = "force-static"

export function GET() {
  return Response.json(cbtTypes())
}
