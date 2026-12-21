// 개념 태그 (2026-12-22): 태그 목록은 하나 = topic_tags(과목 > 단원 > 주제, 175개).
//  - 원본 기출은 question_topics(문제 → 주제)로 이어져 있고 원본은 고치지 않는다.
//  - 새로 쓴 문제(ai_exams_v2)는 concept_tag 칸에 "과목 > 단원 > 주제" 글을 그대로 둔다(같은 개념은 같은 이름).
export type Topic = { id: number; subject: string; chapter: string; topic: string }

export const SEP = " > "
export const tagOf = (t: Pick<Topic, "subject" | "chapter" | "topic">) => [t.subject, t.chapter, t.topic].join(SEP)

/** "과목 > 단원 > 주제" → 세 조각(아니면 null) */
export function splitTag(tag: string | null | undefined): { subject: string; chapter: string; topic: string } | null {
  const p = String(tag ?? "").split(SEP)
  return p.length === 3 && p.every((x) => x.trim()) ? { subject: p[0], chapter: p[1], topic: p[2] } : null
}

/** 화면에 짧게: "단원 > 주제" */
export const shortTag = (tag: string | null | undefined) => { const p = splitTag(tag); return p ? p.chapter + SEP + p.topic : String(tag ?? "") }
