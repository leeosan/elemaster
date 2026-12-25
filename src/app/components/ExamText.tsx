// 기출 문제의 글·그림·보기 (2026-12-25): 시험·오답·북마크·최다출제 화면이 같이 쓴다.
import Bars from "./Bars"
import OrigImg from "./OrigImg"

/** 문제 그림 한 장 (없으면 아무것도 그리지 않음). */
export function QuestionImage({ src }: { src: string | null | undefined }) {
  if (!src) return null
  return (
    <div className="mt-3 mb-2 flex justify-center">
      <OrigImg src={src} alt="문제 이미지" className="max-w-full rounded-lg border border-gray-200" style={{ maxHeight: "250px" }} />
    </div>
  )
}

/** 펼친 줄의 문제 글 전체와 그림 (목록에서는 문제 글이 한 줄로 잘린다). */
export function QuestionBody({ text, image }: { text: string | null | undefined; image: string | null | undefined }) {
  return (
    <div className="mb-3">
      <p className="text-sm text-gray-800 font-medium leading-relaxed whitespace-pre-wrap break-words"><Bars text={text} /></p>
      <QuestionImage src={image} />
    </div>
  )
}

/** 보기 하나. 그림 보기는 글 전체가 ![설명](주소) 이다. */
export function OptionText({ text }: { text: string | null | undefined }) {
  const image = text?.match(/^!\[([^\]]*)\]\(([^)]+)\)$/)
  if (image) return <OrigImg src={image[2]} alt={image[1] || "보기"} className="inline-block max-w-full h-auto my-1" />
  return <Bars text={text} />
}
