// 문제 글 끝에 붙은 그림 한 장: 마지막 줄이 ![설명](주소) (2026-12-21 새로 쓴 문제의 그림. ai_exams_v2 에 그림 칸이 없어 글에 붙임).
export type QuestionParts = { text: string; image: { src: string; alt: string } | null }

const IMAGE_LINE = /\n?!\[([^\]\n]*)\]\((https:\/\/[^)\s]+)\)\s*$/

export function splitQuestion(raw: string): QuestionParts {
  const m = raw.match(IMAGE_LINE)
  return m ? { text: raw.slice(0, m.index).trimEnd(), image: { alt: m[1] || "문제 그림", src: m[2] } } : { text: raw, image: null }
}

export const joinQuestion = ({ text, image }: QuestionParts) => (image ? `${text.trimEnd()}\n![${image.alt}](${image.src})` : text)
