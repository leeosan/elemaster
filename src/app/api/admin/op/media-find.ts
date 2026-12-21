import { BadInput, dbFail, posInt, type Db, type Op, type Row } from "./shared"
import {
  DESC_MAX, eachLimit, EXAM_TYPE, loadKeys, loadTopics, nextOrder, NO_TARGET, rowFor, SOURCE_MAX, str, targetLabel, TITLE_MAX, youtubeInfo,
  type Target,
} from "./media"

// 관리자 "자료 관리"의 [새 영상 찾기]·[끊긴 영상 점검] (2026-12-21). AI 호출 없음, YouTube Data API v3 만.
//  - 키 = 서버 환경변수 YOUTUBE_API_KEY (브라우저로 나가지 않음).
//  - 새 영상 찾기는 주제 하나씩 부른다(화면이 차례로). 주제 하나 = search.list 1번(기본 하루 100번) + videos.list 1번(하루 10,000 가운데 1).
//    찾은 것은 비공개로만 넣는다. 이미 표에 있는 영상(어느 대상이든·비공개든)은 다시 넣지 않으므로, 버릴 영상은 지우지 말고 비공개로 둔다.
//  - 끊긴 영상 점검: 키가 있으면 videos.list(50개씩), 없으면 유튜브 oEmbed 로. 끊긴 것은 두 번 확인한 뒤 공개를 끄고 설명 앞에 [끊김 …] 을 붙인다.
//    끊긴 것이 절반을 넘으면 유튜브 쪽 문제로 보고 아무것도 바꾸지 않는다.

const API = "https://www.googleapis.com/youtube/v3"
const API_TIMEOUT_MS = 8000
const SEARCH_RESULTS = 15        // 주제마다 받아 볼 후보
const PER_TOPIC = 3              // 주제마다 넣는 최대 개수
const MIN_SECONDS = 181          // 3분 이하(쇼츠 포함)는 뺌
const MONTHS = [6, 12, 24, 36]
const OEMBED_PARALLEL = 8
const DEAD_MARK = /^\[끊김 [^\]]*\]\s*/

// 검색말 앞에 붙이는 과목 말 (주제 이름만으로는 다른 분야 영상이 섞임)
const SUBJECT_QUERY: Record<string, string> = {
  "전기이론": "전기기사 회로이론", "전기기기": "전기기사 전기기기", "전력전자": "전력전자", "전기설비": "전기설비 KEC",
  "송배전공학": "전기기사 전력공학", "디지털공학": "디지털 논리회로", "공업경영": "공업경영 품질경영",
}

type YtVideo = {
  id: string
  snippet?: { title?: string; description?: string; channelTitle?: string; publishedAt?: string; liveBroadcastContent?: string }
  contentDetails?: { duration?: string; regionRestriction?: { allowed?: string[]; blocked?: string[] }; contentRating?: { ytRating?: string } }
  status?: { embeddable?: boolean; privacyStatus?: string; uploadStatus?: string }
}

function apiKey(): string {
  const key = process.env.YOUTUBE_API_KEY?.trim()
  if (!key) throw new BadInput("서버에 YOUTUBE_API_KEY 가 없습니다. Vercel → Settings → Environment Variables 에 넣고 다시 배포하세요")
  return key
}

/** YouTube Data API 한 번. 키는 주소가 아니라 헤더로 보낸다(기록에 남지 않게). */
async function yt<T>(path: string, params: Record<string, string>): Promise<T> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), API_TIMEOUT_MS)
  try {
    const r = await fetch(`${API}/${path}?${new URLSearchParams(params)}`, {
      signal: ctrl.signal, cache: "no-store", headers: { "X-Goog-Api-Key": apiKey() },
    })
    const j = (await r.json().catch(() => null)) as { error?: { message?: string; errors?: { reason?: string }[] } } | null
    if (r.ok && j) return j as T
    const reason = j?.error?.errors?.[0]?.reason ?? ""
    if (reason === "quotaExceeded" || reason === "dailyLimitExceeded") throw new BadInput("오늘 유튜브 할당량을 다 썼습니다. 한국 시간 오후 4~5시에 다시 채워집니다")
    if (reason === "rateLimitExceeded" || r.status === 429) throw new BadInput("유튜브가 잠시 막았습니다(짧은 시간에 너무 많이 부름). 몇 분 뒤 다시 하세요")
    throw new BadInput(`유튜브 API 오류 ${r.status}${reason ? ` ${reason}` : ""}: ${(j?.error?.message ?? "까닭을 받지 못함").slice(0, 200)}`)
  } catch (e) {
    if (e instanceof BadInput) throw e
    throw new BadInput(`유튜브 API 에 연결하지 못했습니다(${API_TIMEOUT_MS / 1000}초)`)
  } finally {
    clearTimeout(timer)
  }
}

async function videosByIds(ids: string[]): Promise<Map<string, YtVideo>> {
  const out = new Map<string, YtVideo>()
  for (let i = 0; i < ids.length; i += 50) {
    const j = await yt<{ items?: YtVideo[] }>("videos", { part: "snippet,contentDetails,status", id: ids.slice(i, i + 50).join(",") })
    if (!Array.isArray(j.items)) throw new BadInput("유튜브 API 응답을 읽지 못했습니다")
    for (const v of j.items) out.set(v.id, v)
  }
  return out
}

/** 사이트 안에서 못 트는 까닭. 틀 수 있으면 null. */
function whyDead(v: YtVideo | undefined): string | null {
  if (!v) return "지워졌거나 비공개"
  if (v.status?.privacyStatus === "private") return "비공개로 바뀜"
  if (v.status?.uploadStatus && !["processed", "uploaded"].includes(v.status.uploadStatus)) return "유튜브에서 내려감"
  if (v.status?.embeddable === false) return "퍼가기 막힘"
  if (v.contentDetails?.contentRating?.ytRating === "ytAgeRestricted") return "나이 제한(퍼가기 안 됨)"
  const reg = v.contentDetails?.regionRestriction
  if (reg?.blocked?.includes("KR") || (reg?.allowed && !reg.allowed.includes("KR"))) return "한국에서 막힘"
  return null
}

/** "PT1H2M3S" → 초. 생방송 예정 등 길이가 없으면 0. */
function isoSeconds(d: string | undefined): number {
  const m = (d ?? "").match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/)
  return m ? Number(m[1] ?? 0) * 86400 + Number(m[2] ?? 0) * 3600 + Number(m[3] ?? 0) * 60 + Number(m[4] ?? 0) : 0
}
const fmtLen = (s: number) => (s >= 3600 ? `${Math.floor(s / 3600)}시간 ${Math.floor((s % 3600) / 60)}분` : `${Math.floor(s / 60)}분 ${s % 60}초`)

const kstDay = (d: Date) => new Date(d.getTime() + 9 * 3600_000).toISOString().slice(0, 10)
const squash = (s: string) => s.toLowerCase().replace(/[\s·()[\]/,.\-_]/g, "")

/** 제목·설명에 있어야 하는 말: 주제의 열쇠말 + 주제 이름의 낱말(두 글자 넘는 것). */
function topicWords(topic: string, keywords: unknown): string[] {
  const fromTopic = topic.split(/[\s·()/,]+/)
  const kw = Array.isArray(keywords) ? keywords.filter((k): k is string => typeof k === "string") : []
  const generic = new Set(["원리", "특성", "종류", "구조", "개념", "정의", "비교", "계산", "회로", "방식", "구성", "역할", "기본", "정리", "분석", "해석", "설계", "시설", "설비", "활용", "응용", "개요", "표현", "전기", "제어"])
  return [...new Set([...kw, ...fromTopic].map(squash).filter((w) => w.length >= 2 && !generic.has(w) && !/^\d+$/.test(w)))]
}

const today = () => kstDay(new Date())

export const MEDIA_FIND_OPS: Record<string, Op> = {
  // 주제 하나의 최근 영상 → 퍼가기 되는 새 영상만 비공개로 넣음
  "media.findNew": async (db, a) => {
    const topicId = posInt(a.topicId, "주제 id")
    const months = Number(a.months ?? 12)
    if (!MONTHS.includes(months)) throw new BadInput("기간이 올바르지 않습니다")
    apiKey()   // 없으면 DB 를 읽기 전에 알림
    const { data: tp, error } = await db.from("topic_tags").select("id, subject, chapter, topic, keywords").eq("id", topicId).maybeSingle()
    if (error) throw dbFail("주제 읽기", error)
    if (!tp) throw new BadInput("없는 주제입니다")

    const after = new Date()
    after.setMonth(after.getMonth() - months)
    const q = `${SUBJECT_QUERY[tp.subject as string] ?? "전기"} ${String(tp.topic).replace(/[()/·]/g, " ").replace(/\s+/g, " ").trim()}`
    const found = await yt<{ items?: { id?: { videoId?: string } }[] }>("search", {
      part: "snippet", type: "video", videoEmbeddable: "true", videoSyndicated: "true", safeSearch: "strict",
      regionCode: "KR", relevanceLanguage: "ko", order: "relevance", maxResults: String(SEARCH_RESULTS),
      publishedAfter: after.toISOString(), q,
    })
    const ids = [...new Set((found.items ?? []).map((i) => i.id?.videoId).filter((v): v is string => !!v && /^[A-Za-z0-9_-]{11}$/.test(v)))]
    const existing = await loadKeys(db)
    const have = new Set(existing.filter((r) => r.provider === "youtube").map((r) => r.external_id))
    const fresh = ids.filter((id) => !have.has(id))
    const out = { topicId, query: q, found: ids.length, already: ids.length - fresh.length, blocked: 0, short: 0, offTopic: 0, inserted: [] as { id: number; title: string }[] }
    if (fresh.length === 0) return out

    const info = await videosByIds(fresh)
    const words = topicWords(String(tp.topic), tp.keywords)
    const good: { v: YtVideo; sec: number; inTitle: boolean }[] = []
    for (const id of fresh) {
      const v = info.get(id)
      if (!v || whyDead(v) || v.status?.privacyStatus !== "public" || (v.snippet?.liveBroadcastContent ?? "none") !== "none") { out.blocked++; continue }
      const sec = isoSeconds(v.contentDetails?.duration)
      if (sec < MIN_SECONDS) { out.short++; continue }
      const title = squash(v.snippet?.title ?? ""), desc = squash(v.snippet?.description ?? "")
      const inTitle = words.some((w) => title.includes(w))
      if (!inTitle && !words.some((w) => desc.includes(w))) { out.offTopic++; continue }
      good.push({ v, sec, inTitle })
    }
    good.sort((x, y) => Number(y.inTitle) - Number(x.inTitle))   // 제목에 주제 말이 있는 것 먼저(나머지는 유튜브 순서 그대로)
    const t: Target = { target: "topic", ...NO_TARGET, topic_id: topicId }
    let order = nextOrder(existing, t)
    for (const { v, sec } of good.slice(0, PER_TOPIC)) {
      const title = str(v.snippet?.title, TITLE_MAX) ?? `유튜브 영상 ${v.id}`
      const row = rowFor({ provider: "youtube", externalId: v.id, isVertical: false, startSeconds: null, url: `https://www.youtube.com/watch?v=${v.id}` }, t, {
        title, source: str(v.snippet?.channelTitle, SOURCE_MAX), thumbnail_url: null, sort_order: order, is_public: false,
        description: `자동 검색 ${today()} · 올린 날 ${v.snippet?.publishedAt ? kstDay(new Date(v.snippet.publishedAt)) : "모름"} · ${fmtLen(sec)}`,
      })
      const ins = await db.from("media_links").insert(row).select("id")
      if (ins.error) {
        if (ins.error.code === "23505") continue   // 그 사이 누가 넣음
        throw dbFail("새 영상 저장", ins.error)
      }
      out.inserted.push({ id: Number((ins.data?.[0] as Row).id), title })
      order += 10
    }
    return out
  },

  // 끊긴 영상 점검: 못 트는 것은 공개를 끄고 표시, 다시 살아난 것은 표시만 지움(공개는 사람이)
  "media.checkLinks": async (db) => {
    const { rows, topics } = await loadYoutubeRows(db)
    const ids = [...new Set(rows.map((r) => r.external_id))]
    const by = process.env.YOUTUBE_API_KEY?.trim() ? "api" : "oembed"
    const first = await deadReasons(ids, by)
    const suspects = ids.filter((id) => first.dead.has(id))
    if (suspects.length > 5 && suspects.length > ids.length / 2) {
      throw new BadInput(`영상 ${ids.length}개 가운데 ${suspects.length}개가 끊긴 것으로 나옵니다. 유튜브 쪽 문제일 수 있어 아무것도 바꾸지 않았습니다. 나중에 다시 하세요`)
    }
    const second = suspects.length ? await deadReasons(suspects, by) : { dead: new Map<string, string>(), unknown: new Set<string>() }
    const unknown = new Set([...first.unknown, ...second.unknown])

    const view = (r: LinkRow, reason: string | null) => ({ id: r.id, title: r.title, url: r.url, label: targetLabel(r, topics), reason })
    const hidden: ReturnType<typeof view>[] = [], already: ReturnType<typeof view>[] = [], recovered: ReturnType<typeof view>[] = []
    for (const r of rows) {
      const reason = second.dead.get(r.external_id)
      const desc = r.description ?? "", marked = DEAD_MARK.test(desc), clean = desc.replace(DEAD_MARK, "")
      if (reason) {
        if (r.is_public || !marked) {
          await patch(db, r.id, { is_public: false, description: `[끊김 ${today()}: ${reason}] ${clean}`.trim().slice(0, DESC_MAX) })
        }
        (r.is_public ? hidden : already).push(view(r, reason))
      } else if (marked && !unknown.has(r.external_id)) {
        await patch(db, r.id, { description: clean || null })
        recovered.push(view(r, null))
      }
    }
    return { by, videos: ids.length, hidden, already, recovered, unknown: unknown.size }
  },
}

type LinkRow = Target & { id: number; external_id: string; url: string; title: string; description: string | null; is_public: boolean }

async function loadYoutubeRows(db: Db) {
  const rows: LinkRow[] = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("media_links")
      .select("id, external_id, url, title, description, is_public, target, subject, chapter, topic_id, question_id")
      .eq("exam_type_id", EXAM_TYPE).eq("provider", "youtube").order("id").range(from, from + 999)
    if (error) throw dbFail("자료 목록 읽기", error)
    rows.push(...((data ?? []) as LinkRow[]))
    if ((data ?? []).length < 1000) break
  }
  return { rows, topics: await loadTopics(db) }
}

/** 못 트는 영상 id → 까닭. 확인 못 한 것(시간 초과 등)은 unknown 으로 따로(숨기지 않음). */
async function deadReasons(ids: string[], by: "api" | "oembed") {
  const dead = new Map<string, string>(), unknown = new Set<string>()
  if (by === "api") {
    const info = await videosByIds(ids)
    for (const id of ids) { const why = whyDead(info.get(id)); if (why) dead.set(id, why) }
  } else {
    await eachLimit(ids, OEMBED_PARALLEL, async (id) => {
      const { status } = await youtubeInfo({ externalId: id })
      if (status === "blocked") dead.set(id, "퍼가기 막힘 또는 비공개")
      else if (status === "missing") dead.set(id, "지워짐")
      else if (status === "unknown") unknown.add(id)
    })
  }
  return { dead, unknown }
}

async function patch(db: Db, id: number, p: Row) {
  const { error } = await db.from("media_links").update({ ...p, updated_at: new Date().toISOString() }).eq("id", id)
  if (error) throw dbFail("끊긴 영상 표시", error)
}
