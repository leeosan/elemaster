import { notFound } from "next/navigation"
import { pageMeta } from "@/lib/seo"
import { LESSONS } from "@/lib/principles"
import { CONCEPTS, anchorOf } from "@/lib/concepts"
import { loadConceptVideos } from "@/lib/concept-videos"
import { linkedLesson } from "@/lib/principle-links"
import { FigureView } from "@/app/components/draw"
import Lesson from "../Lesson"
import { FIGURES } from "../figures"
import { loadPast } from "../load"

// 3분 원리 수업 하나. 기출은 5분마다 새로 읽는다.
export const revalidate = 300
export const dynamicParams = false
export const generateStaticParams = () => LESSONS.map((l) => ({ topic: l.slug }))
type Props = { params: Promise<{ topic: string }> }

export async function generateMetadata({ params }: Props) {
  const { topic } = await params
  const l = LESSONS.find((x) => x.slug === topic)
  if (!l) return {}
  return pageMeta({
    path: `/principles/${l.slug}`,
    title: `${l.name}, ${l.memo ? "덜 외우고 기억하기" : "이유부터 알기"}: 3분 원리 | EleMaster`,
    description: `${l.teaser} 전기기능장 필기 ${l.subject}의 ${l.name}을 ${l.memo ? "이유를 알고 묶어서 줄여 외웁니다" : "예상, 이유, 공식, 기출 차례로 3분 만에 알아봅니다"}.`,
    type: "article",
  })
}

export default async function LessonPage({ params }: Props) {
  const { topic } = await params
  const at = LESSONS.findIndex((x) => x.slug === topic)
  if (at < 0) notFound()
  const lesson = LESSONS[at], next = LESSONS[(at + 1) % LESSONS.length]
  const subject = CONCEPTS.find((s) => s.slug === lesson.concept[0]), i = subject?.topics.findIndex((t) => t.name === lesson.concept[1]) ?? -1
  const concept = i >= 0 ? `/concepts/${lesson.concept[0]}#${anchorOf(i)}` : "/concepts"
  const hasVideo = !!subject && i >= 0 && !!linkedLesson(lesson.slug) && (await loadConceptVideos(subject))[i].length > 0
  const names = lesson.pages.flatMap((p) => (p.k === "past" || p.k === "cover" ? [] : p.k === "ask" ? [p.fig, p.after] : [p.fig])).filter((f) => f !== undefined)
  const figs = Object.fromEntries(names.map((f) => [f, <FigureView key={f} f={FIGURES[f]} />]))
  return <Lesson key={lesson.slug} lesson={lesson} past={await loadPast(lesson)} figs={figs} next={{ slug: next.slug, name: next.name }}
    concept={concept} video={hasVideo ? `${concept}v` : null} />
}
