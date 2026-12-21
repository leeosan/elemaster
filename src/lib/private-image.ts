// 2019년 이후 원본 기출의 그림 (2026-12-22): 공개 저장소(exam-images)에 두면 로그인 없이 열리므로 비공개 저장소에 둔다.
//  - 비공개 저장소 = exam-images-admin (공개 주소 없음). 관리자만 /api/admin/image 로 받는다.
//  - 이미 공개 저장소 주소가 적힌 원본(문제 글은 고치지 않음)은 공개 주소가 안 열리면 화면이 관리자 경로로 다시 연다(OrigImg).
//  - 관리자 문제 편집에서 2019년 이후 문제에 올리는 그림은 처음부터 비공개 저장소로 간다(/api/admin/upload).
export const PRIVATE_IMAGE_BUCKET = "exam-images-admin"
const PUBLIC_MARK = "/storage/v1/object/public/exam-images/"
const NAME = /^[\w.-]{1,120}$/

/** 관리자만 열리는 그림 주소 */
export const privateImageSrc = (name: string) => `/api/admin/image?f=${encodeURIComponent(name)}`

/** 저장소 안의 파일 이름으로 쓸 수 있는지(폴더·이상한 글자 없음) */
export const isImageName = (name: string) => NAME.test(name) && !name.startsWith(".")

/** 공개 저장소 맨 위 파일의 주소면 파일 이름, 아니면 null */
export function publicImageName(url: string | null | undefined): string | null {
  if (!url) return null
  const i = url.indexOf(PUBLIC_MARK)
  if (i < 0) return null
  const name = decodeURIComponent(url.slice(i + PUBLIC_MARK.length).split(/[?#]/)[0])
  return isImageName(name) ? name : null
}
