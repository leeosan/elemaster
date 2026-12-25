"use client"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase"
import { ADMIN_EMAIL } from "@/lib/admin"
import { PUBLIC_MAX_YEAR } from "@/lib/public-questions"
import Link from "next/link"
import SilgiLinks from "@/app/components/SilgiLinks"
import { StudyVideoLink } from "@/app/components/SimVideoLink"


export default function CBTPage() {
  const [examTypes, setExamTypes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      setIsAdmin(user?.email === ADMIN_EMAIL)
    })
    // 종목마다 공개 문제(PUBLIC_MAX_YEAR 까지) 수를 세어 문제가 없는 종목은 "준비 중" (2026-12-18)
    supabase.from("exam_types").select("*").eq("is_active", true).then(async ({ data }) => {
      const types = data || []
      const counts = await Promise.all(types.map((t: any) =>
        supabase.from("questions").select("id", { count: "exact", head: true }).eq("exam_type_id", t.id).lte("year", PUBLIC_MAX_YEAR).then(r => r.count ?? 0)))
      setExamTypes(types.map((t: any, i: number) => ({ ...t, questionCount: counts[i] })))
      setLoading(false)
    })
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">필기 CBT</h1>
        <p className="text-gray-500 text-sm mb-8">시험 종목을 선택하세요. 이 사이트로 공부하는 모습은 <StudyVideoLink />에서 볼 수 있습니다.</p>
        {loading ? (
          <p className="text-gray-400 text-center py-20">불러오는 중...</p>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {examTypes.map(exam => (
              <div key={exam.id} className="bg-white rounded-xl shadow p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-gray-800">{exam.name}</h2>
                  {exam.questionCount > 0
                    ? <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full tabular">필기 · {exam.questionCount.toLocaleString("ko-KR")}문제</span>
                    : <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">준비 중</span>}
                </div>
                <p className="text-gray-500 text-sm mb-4">{exam.description}</p>
                {exam.questionCount === 0 ? (
                  <p className="text-sm text-gray-600">아직 문제가 없습니다. 문제를 넣는 대로 열겠습니다.</p>
                ) : (
                <div className="flex gap-2">
                  <Link
                    href={`/cbt/start?exam=${exam.id}&mode=random`}
                    className="flex-1 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold text-center hover:bg-blue-700"
                  >
                    랜덤 모의고사
                  </Link>
                  <Link
                    href={`/cbt/past?exam=${exam.id}`}
                    className="flex-1 py-2 bg-white border border-blue-600 text-blue-600 rounded-lg text-sm font-semibold text-center hover:bg-blue-50"
                  >
                    과년도 풀기
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/cbt/popular"
                      className="flex-1 py-2 bg-white border border-green-600 text-green-600 rounded-lg text-sm font-semibold text-center hover:bg-green-50"
                    >
                      최다출제
                    </Link>
                  )}
                </div>
                )}
              </div>
            ))}
          </div>
        )}
        <SilgiLinks className="mt-6" />
      </div>
    </div>
  )
}