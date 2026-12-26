import { oncePlaces } from "@/lib/cbt-types"

// 한 번만 나온 과년도 기출이 이어지는 필수개념(문제 번호와 주소뿐, 문제 글 없음). 늘 같은 자료라 빌드 때 한 번 만들어 둔다.
export const dynamic = "force-static"

export function GET() {
  return Response.json(oncePlaces())
}
