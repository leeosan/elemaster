import { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo'
import { CONCEPTS } from '@/lib/concepts'
import { LESSONS } from '@/lib/principles'
import { PARTS, ROUNDS } from '@/lib/pildap'
import { TOPICS } from '@/lib/plc-basics'
import { ALL_ROUNDS as PLC_ROUNDS } from '@/lib/plc-exam'

// 로그인 없이 내용이 보이는 주소만 넣는다 (2026-12-24). 회원 전용(/cbt/past·/cbt/popular·/cbt/start·/ai-cbt·/ai-mock·/mypage)은 빼고
// 그 페이지들은 noindex. /simulator 는 실행만 회원 전용이고 소개·단계 설명은 누구나 볼 수 있어 넣는다.
type Freq = 'daily' | 'weekly' | 'monthly'
const PAGES: [path: string, priority: number, changeFrequency: Freq][] = [
  ['', 1.0, 'weekly'],
  ['/simulator', 0.9, 'weekly'],
  ['/silgi-guide', 0.9, 'monthly'],
  ['/pildap', 0.9, 'weekly'],
  ['/pildap/often', 0.9, 'monthly'],
  ['/pildap/mix', 0.8, 'monthly'],
  ...PARTS.map((p): [string, number, Freq] => [`/pildap/${p.slug}`, 0.8, 'monthly']),
  ...ROUNDS.map((r): [string, number, Freq] => [`/pildap/round/${r}`, 0.8, 'monthly']),
  ['/plc', 0.9, 'weekly'],
  ...TOPICS.map((t): [string, number, Freq] => [`/plc/${t.slug}`, 0.8, 'monthly']),
  ['/plc/videos', 0.8, 'weekly'],
  ['/plc/exam', 0.9, 'weekly'],
  ...PLC_ROUNDS.map((r): [string, number, Freq] => [`/plc/exam/${r}`, 0.8, 'monthly']),
  ['/cbt', 0.9, 'weekly'],
  ['/quiz', 0.8, 'weekly'],
  ['/concepts', 0.9, 'monthly'],
  ...CONCEPTS.map((s): [string, number, Freq] => [`/concepts/${s.slug}`, 0.8, 'monthly']),
  ['/principles', 0.8, 'monthly'],
  ...LESSONS.map((l): [string, number, Freq] => [`/principles/${l.slug}`, 0.8, 'monthly']),
  ['/videos', 0.8, 'weekly'],
  ['/exam-info', 0.7, 'monthly'],
  ['/calculator', 0.7, 'monthly'],
  ['/tools/karnaugh', 0.7, 'monthly'],
  ['/community', 0.6, 'daily'],
  ['/electrician', 0.5, 'monthly'],
  ['/electrician/silgi', 0.5, 'monthly'],
]

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(([path, priority, changeFrequency]) => ({ url: `${SITE_URL}${path}`, priority, changeFrequency }))
}
