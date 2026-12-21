import { TOPIC_ENGLISH } from "./topic-english"

// 자료의 제목·설명을 보고 맞는 주제를 고름 (2026-12-21, AI 없이 낱말 세기). 서버에서만 쓴다.
//  - 주제의 말 = topic_tags.keywords + 주제 이름의 낱말 + 영어 말(topic-english.ts). 여러 주제가 같이 쓰는 말은 그만큼 가볍게.
//  - 한글 말은 띄어쓰기를 빼고 찾고, 영어 말은 낱말 단위로 찾는다("sr" 이 "usr" 에 걸리지 않게).

export type MatchTopic = { id: number; topic: string; keywords: unknown }
export type Ranked = { id: number; score: number; inTitle: boolean }

const TITLE_POINTS = 3, DESC_POINTS = 1
const DESC_CHARS = 600           // 설명 뒤쪽은 다른 영상 목록·해시태그라 앞부분만 봄
const GENERIC = new Set(["원리", "특성", "종류", "구조", "개념", "정의", "비교", "계산", "회로", "방식", "구성", "역할", "기본", "정리", "분석", "해석", "설계", "시설", "설비", "활용", "응용",
  "개요", "표현", "전기", "제어", "발전", "시스템", "직렬", "병렬", "현상", "효율", "손실", "필터", "영상", "정상", "정류", "부정", "포트", "버스", "위상", "주파수", "극성", "펌프", "개선", "인증", "정합", "도구", "고압", "저압", "동기", "논리", "전력용", "전압", "전류", "저항", "전력", "연결", "이론", "생산", "검사", "운전", "방지", "용량", "교류", "직류", "용어", "운전조건"])
// 영어 글에 흔한 말이라 뜻이 없는 약어(IT 계통, AND/OR/NOT 게이트, PM …)
const LATIN_STOP = new Set(["it", "or", "and", "not", "pm", "la", "ds", "sr", "sc", "is", "in", "on", "to", "up", "down", "up/down", "full", "half", "power factor"])

const squash = (s: string) => s.toLowerCase().replace(/싸이/g, "사이").replace(/[\s·()[\]/,.\-_'’]/g, "")
/** 영어 글: 붙임표·따옴표를 고르게(flip-flop = flip flop, ohm's = ohms), 앞뒤 빈칸. */
const plain = (s: string) => ` ${s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9가-힣%/]+/g, " ").replace(/([a-z0-9])(?=[가-힣])|([가-힣])(?=[a-z0-9])/g, "$& ").trim()} `
const isLatin = (w: string) => !/[가-힣]/.test(w)

type Word = { latin: boolean; text: string }

function wordsOf(t: MatchTopic): Word[] {
  const kw = Array.isArray(t.keywords) ? t.keywords.filter((k): k is string => typeof k === "string") : []
  const en = TOPIC_ENGLISH[t.id]?.[2].split(",") ?? []
  const out = new Map<string, Word>()
  const nameWords = t.topic.split(/[\s·()/,]+/).map((w) => (w.length > 2 ? w.replace(/(의|와|과)$/, "") : w))   // "변압기의" → "변압기"
  for (const raw of [...kw, ...nameWords, ...en]) {
    const w = raw.trim()
    if (!w) continue
    const latin = isLatin(w)
    const text = latin ? plain(w).trim() : squash(w)
    // 한 글자·숫자만·식(=)은 뜻이 약해 뺌. 영어 두 글자는 전문 약어라 둔다(5S, QC …).
    if (text.length < 2 || /^[\d\s%/]+$/.test(text) || w.includes("=") || GENERIC.has(text) || (latin && LATIN_STOP.has(text))) continue
    out.set((latin ? "a:" : "k:") + text, { latin, text })
  }
  return [...out.values()]
}

/** 주제 목록으로 만든 함수: (제목, 설명) → 점수가 있는 주제, 높은 순. */
export function makeMatcher(topics: MatchTopic[]): (title: string, desc?: string | null) => Ranked[] {
  const list = topics.map((t) => ({ id: t.id, words: wordsOf(t) }))
  const shared = new Map<string, number>()
  for (const t of list) for (const w of t.words) shared.set(w.text, (shared.get(w.text) ?? 0) + 1)
  // 긴 말일수록 뜻이 뚜렷함: 두 글자 1, 네 글자 1.5, 열두 글자부터 3.5
  const weight = (w: Word) => (1 + Math.min(10, w.text.replace(/\s/g, "").length - 2) * 0.25) / (shared.get(w.text) ?? 1)
  const all = [...new Map(list.flatMap((t) => t.words).map((w) => [w.text, w])).values()]

  return (title, desc) => {
    const d = (desc ?? "").slice(0, DESC_CHARS)
    const T = { k: squash(title), a: plain(title) }, D = { k: squash(d), a: plain(d) }
    const has = (x: { k: string; a: string }, w: Word) => (w.latin ? x.a.includes(` ${w.text} `) : x.k.includes(w.text))
    // 더 긴 말의 일부로 나온 말은 가볍게("dc motor speed control" 안의 "dc motor")
    const hits = all.filter((w) => has(T, w)).map((w) => w.text)
    const part = (w: Word) => (hits.some((h) => h.length > w.text.length && h.includes(w.text)) ? 0.35 : 1)
    const out: Ranked[] = []
    for (const t of list) {
      let score = 0, inTitle = false
      for (const w of t.words) {
        if (has(T, w)) { score += TITLE_POINTS * weight(w) * part(w); inTitle = true }
        else if (has(D, w)) score += DESC_POINTS * weight(w)
      }
      if (score > 0) out.push({ id: t.id, score, inTitle })
    }
    return out.sort((x, y) => y.score - x.score || x.id - y.id)
  }
}

/** 찾던 주제(from)에 그대로 둘지, 훨씬 잘 맞는 다른 주제로 옮길지. 어디에도 안 맞으면 null. */
export function placeTopic(ranked: Ranked[], from: number): number | null {
  const own = ranked.find((r) => r.id === from)
  const best = ranked[0]
  if (!best) return null
  if (best.id !== from && best.inTitle && best.score >= 3 && best.score > (own?.score ?? 0) * 2) return best.id
  return own ? from : null
}

/** 찾던 주제 없이 글만 보고 고름(붙여 넣은 자료). 뚜렷하지 않으면 null. */
export function guessTopic(ranked: Ranked[]): number | null {
  const [a, b] = ranked
  if (!a || !a.inTitle || a.score < 2) return null
  return !b || a.score > b.score * 1.1 ? a.id : null
}
