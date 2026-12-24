import type { Metadata } from "next"
import { anonClient } from "@/lib/supabase-server"
import { pageMeta } from "@/lib/seo"

type Props = { params: Promise<{ id: string }> }

// 글마다 자기 제목·주소. 글을 못 읽으면(없는 글 등) 색인하지 않는다.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const { data } = await anonClient().from("posts").select("title").eq("id", id).maybeSingle()
  const title = typeof data?.title === "string" ? data.title.trim() : ""
  return pageMeta({
    path: `/community/${encodeURIComponent(id)}`,
    title: `${title || "게시글"} | EleMaster 커뮤니티`,
    description: title ? `EleMaster 전기 자격증 커뮤니티 글: ${title}` : "EleMaster 커뮤니티 게시글.",
    index: !!title,
  })
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
