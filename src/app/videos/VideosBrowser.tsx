"use client"
import { useMemo, useState } from "react"
import Link from "next/link"
import { MediaGrid } from "../cbt/RelatedMedia"
import type { Media } from "@/lib/media-url"

// /videos 화면 (서버가 넘긴 공개 자료로만 그림, 추가 DB 요청 없음).
// 왼쪽(넓은 화면) = 과목 → 단원 → 주제 목록(영상 있는 것만, 개수), 좁은 화면 = 위쪽 고르기 칸.
// 오른쪽 = 고른 주제 영상 + 같은 단원 전체·과목 전체·기능장 전체에 붙인 영상. 썸네일만, 누르면 재생(문제 화면과 같은 MediaGrid).

export type TopicRow = { id: number; subject: string; chapter: string; topic: string }
export type VideoRow = Media & { target: "exam" | "subject" | "chapter" | "topic"; subject: string | null; chapter: string | null; topic_id: number | null; sort_order: number }

// 과목 순서 (/cbt/popular 와 같음). 목록에 없는 과목은 뒤에 이름 순.
const SUBJECT_ORDER = ["전기이론", "전기기기", "전기설비", "전력전자", "송배전공학", "디지털공학", "공업경영"]
const CARD = "bg-paper border border-line rounded"

type Sel = { kind: "topic"; id: number } | { kind: "chapter"; subject: string; chapter: string } | { kind: "subject"; subject: string } | { kind: "exam" }

export default function VideosBrowser({ topics, videos, concepts }: { topics: TopicRow[]; videos: VideoRow[]; concepts: Record<number, { name: string; href: string }> }) {
  const tree = useMemo(() => build(topics, videos), [topics, videos])
  const [sel, setSel] = useState<Sel | null>(() => tree.first)

  if (!tree.first) return <p className="mt-8 text-[15px] text-muted">아직 공개된 영상이 없습니다.</p>

  const groups = sel ? groupsFor(sel, tree) : []
  const selKey = sel ? keyOf(sel) : ""
  const concept = sel?.kind === "topic" ? concepts[sel.id] : undefined

  return (
    <div className="mt-6 lg:grid lg:grid-cols-[280px_1fr] lg:gap-8">
      {/* 좁은 화면: 고르기 칸 */}
      <label className="lg:hidden block">
        <span className="text-[13px] font-semibold text-muted">주제 고르기</span>
        <select value={selKey} onChange={e => setSel(parseKey(e.target.value))}
          className="mt-1 w-full border border-line rounded px-3 py-2.5 text-[15px] bg-white">
          {tree.exam.length > 0 && <option value="exam">기능장 전체 ({tree.exam.length})</option>}
          {tree.subjects.map(s => (
            <optgroup key={s.name} label={`${s.name} (${s.total})`}>
              {s.own.length > 0 && <option value={keyOf({ kind: "subject", subject: s.name })}>{s.name} 전체 ({s.own.length})</option>}
              {s.chapters.map(c => [
                c.own.length > 0 && <option key={"c" + c.name} value={keyOf({ kind: "chapter", subject: s.name, chapter: c.name })}>{c.name} · 단원 전체 ({c.own.length})</option>,
                ...c.topics.map(t => <option key={t.id} value={keyOf({ kind: "topic", id: t.id })}>{c.name} · {t.topic} ({t.count})</option>),
              ])}
            </optgroup>
          ))}
        </select>
      </label>

      {/* 넓은 화면: 목록 */}
      <nav aria-label="과목·단원·주제" className="hidden lg:block">
        <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-1">
          {tree.exam.length > 0 && <Item on={selKey === "exam"} onClick={() => setSel({ kind: "exam" })} label="기능장 전체" count={tree.exam.length} strong />}
          {tree.subjects.map(s => (
            <div key={s.name} className="mt-4 first:mt-0">
              <div className="flex items-baseline justify-between px-2 pb-1 border-b border-line">
                <span className="text-[15px] font-bold">{s.name}</span>
                <span className="text-[12px] text-muted tabular">{s.total}</span>
              </div>
              {s.own.length > 0 && <Item on={selKey === keyOf({ kind: "subject", subject: s.name })} onClick={() => setSel({ kind: "subject", subject: s.name })} label={`${s.name} 전체`} count={s.own.length} />}
              {s.chapters.map(c => (
                <div key={c.name} className="mt-1.5">
                  {c.own.length > 0 ? (
                    <Item on={selKey === keyOf({ kind: "chapter", subject: s.name, chapter: c.name })} onClick={() => setSel({ kind: "chapter", subject: s.name, chapter: c.name })}
                      label={`${c.name} · 단원 전체`} count={c.own.length} />
                  ) : (
                    <p className="px-2 pt-1 text-[12px] font-semibold text-muted">{c.name}</p>
                  )}
                  {c.topics.map(t => (
                    <Item key={t.id} on={selKey === keyOf({ kind: "topic", id: t.id })} onClick={() => setSel({ kind: "topic", id: t.id })} label={t.topic} count={t.count} indent />
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </nav>

      {/* 영상 */}
      <section className="mt-6 lg:mt-0 min-w-0" aria-label="영상 목록">
        {concept && (
          <p className="mb-4 text-[15px]"><Link href={concept.href} className="font-semibold text-rust underline">필수개념 읽기: {concept.name}</Link></p>
        )}
        {groups.map(g => (
          <div key={g.title} className="mb-8">
            <h2 className="text-[17px] font-bold">{g.title} <span className="text-[14px] font-normal text-muted tabular">{g.items.length}</span></h2>
            {g.sub && <p className="mt-0.5 text-[13px] text-muted">{g.sub}</p>}
            <div className="mt-3"><MediaGrid key={selKey + g.title} items={g.items} cardClass={CARD} /></div>
          </div>
        ))}
      </section>
    </div>
  )
}

function Item({ on, onClick, label, count, indent, strong }: { on: boolean; onClick: () => void; label: string; count: number; indent?: boolean; strong?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-current={on ? "true" : undefined}
      className={`w-full flex items-baseline justify-between gap-2 text-left rounded px-2 py-1.5 text-[14px] ${indent ? "pl-4" : ""} ${strong ? "font-semibold" : ""}
        ${on ? "bg-wood text-onwood" : "hover:bg-paper"}`}>
      <span className="min-w-0">{label}</span>
      <span className={`shrink-0 text-[12px] tabular ${on ? "text-onwood/80" : "text-muted"}`}>{count}</span>
    </button>
  )
}

// ── 묶기 ───────────────────────────────────────────────────────────
type TopicNode = TopicRow & { count: number }
type ChapterNode = { name: string; own: VideoRow[]; topics: TopicNode[] }
type SubjectNode = { name: string; own: VideoRow[]; chapters: ChapterNode[]; total: number }
type Tree = { exam: VideoRow[]; subjects: SubjectNode[]; byTopic: Map<number, VideoRow[]>; topicOf: Map<number, TopicRow>; first: Sel | null }

function build(topics: TopicRow[], videos: VideoRow[]): Tree {
  const byTopic = new Map<number, VideoRow[]>()
  const bySubject = new Map<string, VideoRow[]>()
  const byChapter = new Map<string, VideoRow[]>()
  const exam: VideoRow[] = []
  for (const v of videos) {
    if (v.target === "topic" && v.topic_id != null) push(byTopic, v.topic_id, v)
    else if (v.target === "chapter" && v.subject && v.chapter) push(byChapter, v.subject + "\u0000" + v.chapter, v)
    else if (v.target === "subject" && v.subject) push(bySubject, v.subject, v)
    else if (v.target === "exam") exam.push(v)
  }
  const topicOf = new Map(topics.map(t => [t.id, t]))
  const names = [...new Set(topics.map(t => t.subject))].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b, "ko"))
  const subjects: SubjectNode[] = []
  for (const name of names) {
    const chapters: ChapterNode[] = []
    for (const t of topics.filter(t => t.subject === name)) {
      let c = chapters.find(c => c.name === t.chapter)
      if (!c) { c = { name: t.chapter, own: byChapter.get(name + "\u0000" + t.chapter) ?? [], topics: [] }; chapters.push(c) }
      const count = byTopic.get(t.id)?.length ?? 0
      if (count > 0) c.topics.push({ ...t, count })
    }
    const kept = chapters.filter(c => c.own.length > 0 || c.topics.length > 0)
    const own = bySubject.get(name) ?? []
    const total = own.length + kept.reduce((a, c) => a + c.own.length + c.topics.reduce((b, t) => b + t.count, 0), 0)
    if (total > 0) subjects.push({ name, own, chapters: kept, total })
  }
  const s0 = subjects[0], c0 = s0?.chapters[0]
  const first: Sel | null = c0?.topics[0] ? { kind: "topic", id: c0.topics[0].id }
    : c0 ? { kind: "chapter", subject: s0.name, chapter: c0.name }
    : s0 ? { kind: "subject", subject: s0.name }
    : exam.length ? { kind: "exam" } : null
  return { exam, subjects, byTopic, topicOf, first }
}

function groupsFor(sel: Sel, tree: Tree): { title: string; sub?: string; items: VideoRow[] }[] {
  const out: { title: string; sub?: string; items: VideoRow[] }[] = []
  const add = (title: string, items: VideoRow[] | undefined, sub?: string) => { if (items && items.length) out.push({ title, sub, items }) }
  const subjectNode = (name: string) => tree.subjects.find(s => s.name === name)
  if (sel.kind === "topic") {
    const t = tree.topicOf.get(sel.id)
    if (!t) return out
    add(t.topic, tree.byTopic.get(t.id), `${t.subject} · ${t.chapter}`)
    add(`${t.chapter} 단원 전체`, subjectNode(t.subject)?.chapters.find(c => c.name === t.chapter)?.own, t.subject)
    add(`${t.subject} 과목 전체`, subjectNode(t.subject)?.own)
  } else if (sel.kind === "chapter") {
    add(`${sel.chapter} 단원 전체`, subjectNode(sel.subject)?.chapters.find(c => c.name === sel.chapter)?.own, sel.subject)
    add(`${sel.subject} 과목 전체`, subjectNode(sel.subject)?.own)
  } else if (sel.kind === "subject") {
    add(`${sel.subject} 과목 전체`, subjectNode(sel.subject)?.own)
  }
  add("기능장 전체", tree.exam)
  return out
}

const rank = (s: string) => { const i = SUBJECT_ORDER.indexOf(s); return i < 0 ? 99 : i }
function push<K>(m: Map<K, VideoRow[]>, k: K, v: VideoRow) { const a = m.get(k); if (a) a.push(v); else m.set(k, [v]) }
function keyOf(s: Sel): string {
  switch (s.kind) {
    case "topic": return `t:${s.id}`
    case "chapter": return `c:${s.subject}\u0000${s.chapter}`
    case "subject": return `s:${s.subject}`
    case "exam": return "exam"
  }
}
function parseKey(k: string): Sel {
  if (k === "exam") return { kind: "exam" }
  if (k.startsWith("t:")) return { kind: "topic", id: Number(k.slice(2)) }
  if (k.startsWith("c:")) { const [subject, chapter] = k.slice(2).split("\u0000"); return { kind: "chapter", subject, chapter } }
  return { kind: "subject", subject: k.slice(2) }
}
