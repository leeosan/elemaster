"use client"
import React, { useState, useEffect } from "react"
import { adminOp, adminUsers, adminDeleteUser, adminUpload, AdminApiError, errText } from "./adminApi"
import Link from "next/link"
import { useRouter } from "next/navigation"
import MediaTab from "./MediaTab"
import RewriteTab from "./RewriteTab"
import OptCell from "./OptCell"
import OrigImg from "@/app/components/OrigImg"


// 🎮 시뮬레이터 의견 (2026-12-21): 데모 /simulator 의 [의견 보내기] 를 서버 경로(feedback.list)로 읽기만 한다
type FeedbackRow = {
  id: number; user_id: string | null; email: string | null; build: string; message: string
  screen: string | null; sim_opened: boolean; user_agent: string | null; created_at: string
}
type FeedbackList = { total: number; rows: FeedbackRow[] }

// 브라우저 글(user agent)을 "Chrome 131 · Windows" 처럼 짧게 (앞에 있는 것이 먼저: Edge·웨일·삼성은 글에 Chrome 도 들어 있음)
const UA_BROWSERS: [RegExp, string][] = [
  [/Edg\/(\d+)/, "Edge"], [/Whale\/(\d+)/, "웨일"], [/SamsungBrowser\/(\d+)/, "삼성 인터넷"],
  [/Firefox\/(\d+)/, "Firefox"], [/Chrome\/(\d+)/, "Chrome"], [/Version\/(\d+).*Safari/, "Safari"],
]
const UA_OSES: [RegExp, string][] = [
  [/Windows/, "Windows"], [/Android/, "Android"], [/iPhone|iPad/, "iOS"], [/Mac OS X/, "Mac"], [/Linux/, "Linux"],
]
function shortUa(ua: string | null): string {
  if (!ua) return "-"
  const b = UA_BROWSERS.map(([re, name]) => { const m = re.exec(ua); return m ? `${name} ${m[1]}` : null }).find(Boolean)
  const os = UA_OSES.find(([re]) => re.test(ua))?.[1]
  return [b, os].filter(Boolean).join(" · ") || ua.slice(0, 30)
}

// 신고 유형 라벨
const REPORT_TYPE_LABELS: { [key: string]: string } = {
  wrong_answer: "❌ 정답 오류",
  wrong_content: "📝 문제/보기 오류",
  wrong_image: "🖼 이미지 오류",
  etc: "💬 기타",
}

export default function AdminPage() {
  const [tab, setTab] = useState("questions")
  const [authorized, setAuthorized] = useState(false)
  const [loading, setLoading] = useState(true)
  // 2026-12-18: 관리자 화면은 서버 경로(/api/admin/*)로만 읽고 쓴다. 탭마다 불러오기 오류 글(null = 없음)
  const [errs, setErrs] = useState<Record<string, string | null>>({})
  const setErr = (k: string, v: string | null) => setErrs(prev => ({ ...prev, [k]: v }))
  const [authError, setAuthError] = useState<string | null>(null)
  const [questions, setQuestions] = useState<any[]>([])
  const [saving, setSaving] = useState<any>(null)
  const [search, setSearch] = useState("")
  // 2026-12-18: 문제 표는 처음 200줄만 그리고 [더 보기]로 늘린다(2341줄을 한 번에 그리면 화면이 몇 초씩 멈춤). 검색·연도 거르기는 전체에 적용
  const Q_PAGE = 200
  const [qLimit, setQLimit] = useState(Q_PAGE)
  const [filterYear, setFilterYear] = useState("")
  const [years, setYears] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [usersLoading, setUsersLoading] = useState(false)
  const [userSearch, setUserSearch] = useState("")
  const [posts, setPosts] = useState<any[]>([])
  const [postsLoading, setPostsLoading] = useState(false)
  const [postSearch, setPostSearch] = useState("")
  const [aiSets, setAiSets] = useState<any[]>([])
  const [aiLoading, setAiLoading] = useState(false)
  const [aiGenerating, setAiGenerating] = useState(false)
  const [topicSubject, setTopicSubject] = useState("전기이론")
  const [topicData, setTopicData] = useState<any[]>([])
  const [topicLoading, setTopicLoading] = useState(false)
  const [expandedTopic, setExpandedTopic] = useState<number | null>(null)
  const [topicQuestions, setTopicQuestions] = useState<any[]>([])
  const [questionsLoading, setQuestionsLoading] = useState(false)
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(null)
  const [selectedAiSet, setSelectedAiSet] = useState<number | null>(null)
  const [aiSetQuestions, setAiSetQuestions] = useState<any[]>([])
  const [aiSetLoading, setAiSetLoading] = useState(false)

  // 🚨 신고 관리 상태
  const [reports, setReports] = useState<any[]>([])
  const [reportsLoading, setReportsLoading] = useState(false)
  const [reportFilter, setReportFilter] = useState<"pending" | "all">("pending")
  const [reportSaving, setReportSaving] = useState<number | null>(null)
  const [pendingCount, setPendingCount] = useState(0)

  // 🎮 시뮬레이터 의견 상태
  const [feedback, setFeedback] = useState<FeedbackList | null>(null)
  const [feedbackLoading, setFeedbackLoading] = useState(false)

  // ✏️ AI 풀이(ai_explanations) 편집 상태
  const [aiEditId, setAiEditId] = useState<number | null>(null)      // 편집 중인 question_id
  const [aiEditContent, setAiEditContent] = useState("")
  const [aiEditLoading, setAiEditLoading] = useState(false)
  const [aiEditSaving, setAiEditSaving] = useState(false)
  const [aiEditExists, setAiEditExists] = useState(false)            // 기존 풀이 존재 여부

  // ✏️ 문제(지문/보기/이미지) 편집 상태
  const [qEditId, setQEditId] = useState<number | null>(null)        // 편집 중인 question_id
  const [qEditData, setQEditData] = useState<any>(null)              // {question_text, option_1~4, answer, image_url}
  const [qEditLoading, setQEditLoading] = useState(false)
  const [qEditSaving, setQEditSaving] = useState(false)
  const [qImgUploading, setQImgUploading] = useState(false)
  const [optImgUploading, setOptImgUploading] = useState<number | null>(null)  // 보기 이미지 업로드 중인 번호

  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        await adminOp("me")
      } catch (e) {
        if (e instanceof AdminApiError && (e.status === 401 || e.status === 403)) { router.replace("/"); return }
        setAuthError(errText(e))
        return
      }
      setAuthorized(true)
      fetchQuestions()
      fetchPendingCount()
    }
    checkAuth()
  }, [])

  const fetchPendingCount = async () => {
    try { setPendingCount(await adminOp<number>("reports.pendingCount")) } catch { /* 탭 글자의 숫자만: 실패하면 그대로 둔다(신고 탭이 오류를 보임) */ }
  }

  const fetchQuestions = async () => {
    setLoading(true)
    setErr("questions", null)
    try {
      const allData = await adminOp<any[]>("questions.list", {}, 30000)
      setQuestions(allData)
      const uniqueYears = [...new Set(allData.map((q: any) => q.year))].sort((a, b) => b - a)
      setYears(uniqueYears)
    } catch (e) {
      setErr("questions", "문제 목록을 불러오지 못했습니다: " + errText(e))
    } finally {
      setLoading(false)
    }
  }

  // 🚨 신고 목록 + 해당 문제 정보 조회
  const fetchReports = async () => {
    setReportsLoading(true)
    setErr("reports", null)
    try {
      setReports(await adminOp<any[]>("reports.list", { filter: reportFilter }))
    } catch (e) {
      setReports([])
      setErr("reports", "신고 목록을 불러오지 못했습니다: " + errText(e))
    } finally {
      setReportsLoading(false)
    }
    fetchPendingCount()
  }

  useEffect(() => {
    if (tab === "reports") fetchReports()
  }, [reportFilter])

  // 🚨 신고된 문제 정답 수정
  const fixAnswer = async (report: any, newAnswer: number) => {
    if (!confirm(`이 문제의 정답을 ${newAnswer}번으로 수정하시겠습니까?`)) return
    setReportSaving(report.id)
    try { await adminOp("questions.update", { id: report.question_id, patch: { answer: newAnswer } }) }
    catch (e) { alert("정답 수정 실패: " + errText(e)); setReportSaving(null); return }
    // 신고 목록 내 문제 정보 갱신 (같은 question_id 신고 모두)
    setReports(prev => prev.map(r =>
      r.question_id === report.question_id && r.question
        ? { ...r, question: { ...r.question, answer: newAnswer } }
        : r
    ))
    setQuestions(prev => prev.map(q => q.id === report.question_id ? { ...q, answer: newAnswer } : q))
    setReportSaving(null)
  }

  // 🚨 신고 상태 변경 (처리완료 / 반려)
  const resolveReport = async (report: any, status: "resolved" | "rejected", note?: string) => {
    setReportSaving(report.id)
    try { await adminOp("reports.update", { id: report.id, status, note: note || null }) }
    catch (e) { alert("처리 실패: " + errText(e)); setReportSaving(null); return }
    if (reportFilter === "pending") {
      setReports(prev => prev.filter(r => r.id !== report.id))
    } else {
      setReports(prev => prev.map(r => r.id === report.id ? { ...r, status } : r))
    }
    setReportSaving(null)
    fetchPendingCount()
  }

  // ✏️ AI 풀이 편집기 열기 (기존 내용 불러오기)
  const openAiEditor = async (questionId: number) => {
    if (aiEditId === questionId) { setAiEditId(null); setAiEditContent(""); return }
    setAiEditId(questionId)
    setAiEditLoading(true)
    setAiEditContent("")
    setErr("aiEdit", null)
    try {
      const data = await adminOp<{ content: string }>("aiExplanation.get", { questionId })
      setAiEditContent(data.content || "")
      setAiEditExists(!!data.content)
    } catch (e) {
      setErr("aiEdit", "AI 풀이를 불러오지 못했습니다: " + errText(e))
    } finally {
      setAiEditLoading(false)
    }
  }

  // ✏️ AI 풀이 저장 (등록/수정)
  const saveAiExplanation = async () => {
    if (aiEditId === null) return
    if (!aiEditContent.trim()) { alert("풀이 내용을 입력해주세요."); return }
    setAiEditSaving(true)
    try { await adminOp("aiExplanation.save", { questionId: aiEditId, content: aiEditContent.trim() }) }
    catch (e) { setAiEditSaving(false); alert("저장 실패: " + errText(e)); return }
    setAiEditSaving(false)
    setAiEditExists(true)
    alert("AI 풀이가 저장되었습니다. 사용자 화면에서 이 풀이가 우선 표시됩니다.")
  }

  // ✏️ AI 풀이 삭제 (삭제하면 사용자 화면에서 다시 AI 자동 생성)
  const deleteAiExplanation = async () => {
    if (aiEditId === null) return
    if (!confirm("이 문제의 저장된 AI 풀이를 삭제하시겠습니까?\n삭제하면 사용자 화면에서 다시 AI가 자동 생성합니다.")) return
    setAiEditSaving(true)
    try { await adminOp("aiExplanation.delete", { questionId: aiEditId }) }
    catch (e) { setAiEditSaving(false); alert("삭제 실패: " + errText(e)); return }
    setAiEditSaving(false)
    setAiEditContent("")
    setAiEditExists(false)
    alert("삭제되었습니다.")
  }

  // ✏️ AI 풀이 편집기 공용 렌더링
  const renderAiEditor = (questionId: number) => {
    if (aiEditId !== questionId) return null
    return (
      <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 mt-2">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-semibold text-purple-700">
            🤖 AI 암기법 & 풀이 편집 {aiEditExists
              ? <span className="text-xs bg-purple-200 text-purple-700 px-2 py-0.5 rounded-full ml-1">저장된 풀이 있음</span>
              : <span className="text-xs bg-gray-200 text-gray-500 px-2 py-0.5 rounded-full ml-1">미등록 (AI 자동생성 중)</span>}
          </p>
          <button onClick={() => { setAiEditId(null); setAiEditContent("") }} className="text-gray-400 text-xl leading-none">×</button>
        </div>
        {aiEditLoading ? (
          <p className="text-xs text-gray-400 text-center py-6">불러오는 중...</p>
        ) : errs.aiEdit ? (
          <p role="alert" className="text-xs text-red-700 text-center py-6 break-words">{errs.aiEdit}</p>
        ) : (
          <>
            <textarea value={aiEditContent} onChange={e => setAiEditContent(e.target.value)}
              placeholder={"정답: ② ...\n\n【풀이】\n...\n\n【핵심 포인트 / 암기법】\n..."}
              className="w-full border border-purple-200 rounded-lg px-3 py-2 text-sm resize-y focus:outline-none focus:border-purple-400 bg-white font-mono leading-relaxed"
              rows={12} />
            <p className="text-xs text-gray-400 mt-1 mb-2">💡 저장하면 사용자의 "AI 암기법 & 풀이 보기"에서 이 내용이 우선 표시됩니다. 삭제하면 다시 AI 자동 생성으로 돌아갑니다.</p>
            <div className="flex gap-2">
              <button onClick={saveAiExplanation} disabled={aiEditSaving}
                className="flex-1 py-2 bg-purple-600 text-white rounded-lg text-sm font-semibold hover:bg-purple-700 disabled:opacity-50">
                {aiEditSaving ? "저장 중..." : "💾 저장"}
              </button>
              {aiEditExists && (
                <button onClick={deleteAiExplanation} disabled={aiEditSaving}
                  className="px-4 py-2 bg-white border border-red-300 text-red-500 rounded-lg text-sm hover:bg-red-50 disabled:opacity-50">
                  삭제
                </button>
              )}
            </div>
          </>
        )}
      </div>
    )
  }

  // ✏️ 문제 편집기 열기 (현재 문제 전체 필드 불러오기)
  const openQuestionEditor = async (questionId: number) => {
    if (qEditId === questionId) { setQEditId(null); setQEditData(null); return }
    setQEditId(questionId)
    setQEditLoading(true)
    setQEditData(null)
    setErr("qEdit", null)
    try {
      setQEditData(await adminOp("questions.get", { id: questionId }))
    } catch (e) {
      setErr("qEdit", "문제를 불러오지 못했습니다: " + errText(e))
    } finally {
      setQEditLoading(false)
    }
  }

  // ✏️ 이미지 파일 업로드 → exam-images 버킷 → public URL 반환 (공용)
  const uploadToBucket = async (file: File): Promise<string | null> => {
    if (qEditId === null) return null
    try { return await adminUpload(file, qEditId) }
    catch (e) { alert("이미지 업로드 실패: " + errText(e)); return null }
  }

  // ✏️ 문제 이미지 업로드
  const uploadQuestionImage = async (file: File) => {
    if (!qEditData) return
    setQImgUploading(true)
    const url = await uploadToBucket(file)
    if (url) setQEditData((prev: any) => ({ ...prev, image_url: url }))
    setQImgUploading(false)
  }

  // ✏️ 보기(option) 이미지 업로드 → 해당 보기를 ![](url) 마크다운으로 채움
  const uploadOptionImage = async (num: number, file: File) => {
    if (!qEditData) return
    setOptImgUploading(num)
    const url = await uploadToBucket(file)
    if (url) setQEditData((prev: any) => ({ ...prev, [`option_${num}`]: `![](${url})` }))
    setOptImgUploading(null)
  }

  // ✏️ 문제 편집 저장
  const saveQuestionEdit = async () => {
    if (qEditId === null || !qEditData) return
    setQEditSaving(true)
    try {
      await adminOp("questions.update", { id: qEditId, patch: {
        question_text: qEditData.question_text,
        option_1: qEditData.option_1,
        option_2: qEditData.option_2,
        option_3: qEditData.option_3,
        option_4: qEditData.option_4,
        answer: qEditData.answer,
        image_url: qEditData.image_url || null,
      } })
    } catch (e) { setQEditSaving(false); alert("저장 실패: " + errText(e)); return }
    setQEditSaving(false)
    // 화면 상태 동기화
    setQuestions(prev => prev.map(q => q.id === qEditId ? { ...q, question_text: qEditData.question_text } : q))
    setReports(prev => prev.map(r => r.question_id === qEditId && r.question
      ? { ...r, question: { ...r.question, ...qEditData } } : r))
    alert("문제가 수정되었습니다.")
  }

  // ✏️ 문제 편집기 공용 렌더링
  const renderQuestionEditor = (questionId: number) => {
    if (qEditId !== questionId) return null
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mt-2">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold text-blue-700">📝 문제 지문 / 보기 / 이미지 편집</p>
          <button onClick={() => { setQEditId(null); setQEditData(null) }} className="text-gray-400 text-xl leading-none">×</button>
        </div>
        {qEditLoading ? (
          <p className="text-xs text-gray-400 text-center py-6">불러오는 중...</p>
        ) : errs.qEdit || !qEditData ? (
          <p role="alert" className="text-xs text-red-700 text-center py-6 break-words">{errs.qEdit || "문제를 불러오지 못했습니다"}</p>
        ) : (
          <>
            {/* 지문 */}
            <label className="block text-xs font-semibold text-gray-600 mb-1">문제 지문</label>
            <textarea value={qEditData.question_text || ""}
              onChange={e => setQEditData((p: any) => ({ ...p, question_text: e.target.value }))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-y focus:outline-none focus:border-blue-400 bg-white mb-3" rows={3} />

            {/* 보기 1~4 + 정답 라디오 + 보기별 이미지 */}
            <label className="block text-xs font-semibold text-gray-600 mb-1">보기 (왼쪽 ○ = 정답 · 📎 = 이미지 보기로 전환)</label>
            <div className="space-y-2 mb-3">
              {[1, 2, 3, 4].map(num => {
                const val = qEditData[`option_${num}`] || ""
                const imgMatch = typeof val === "string" ? val.match(/^!\[[^\]]*\]\(([^)]+)\)$/) : null
                return (
                  <div key={num} className={"rounded-lg border p-2 " + (qEditData.answer === num ? "border-green-400 bg-green-50/40" : "border-gray-200 bg-white")}>
                    <div className="flex items-center gap-2">
                      <input type="radio" name={`ans_${questionId}`} checked={qEditData.answer === num}
                        onChange={() => setQEditData((p: any) => ({ ...p, answer: num }))}
                        className="w-4 h-4 accent-green-600 cursor-pointer flex-shrink-0" title="정답으로 지정" />
                      <span className="text-sm text-gray-400 flex-shrink-0">{["①", "②", "③", "④"][num - 1]}</span>
                      <input type="text" value={val}
                        onChange={e => setQEditData((p: any) => ({ ...p, [`option_${num}`]: e.target.value }))}
                        placeholder="텍스트 입력 또는 📎로 이미지"
                        className="flex-1 min-w-0 border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-blue-400 bg-white" />
                      <label className={"px-2 py-1.5 rounded-lg text-xs font-semibold text-center cursor-pointer flex-shrink-0 " + (optImgUploading === num ? "bg-gray-200 text-gray-400" : "bg-blue-600 text-white hover:bg-blue-700")}>
                        {optImgUploading === num ? "..." : "📎"}
                        <input type="file" accept="image/*" className="hidden" disabled={optImgUploading === num}
                          onChange={e => { const f = e.target.files?.[0]; if (f) uploadOptionImage(num, f) }} />
                      </label>
                    </div>
                    {imgMatch && (
                      <div className="mt-1 ml-10 flex items-center gap-2">
                        <img src={imgMatch[1]} alt={`보기${num}`} className="max-h-16 rounded border border-gray-200" />
                        <button onClick={() => setQEditData((p: any) => ({ ...p, [`option_${num}`]: "" }))}
                          className="text-xs text-red-500 border border-red-200 rounded px-2 py-0.5 hover:bg-red-50">🗑 텍스트로</button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* 이미지 */}
            <label className="block text-xs font-semibold text-gray-600 mb-1">문제 이미지</label>
            {qEditData.image_url ? (
              <div className="mb-2">
                <OrigImg src={qEditData.image_url} alt="문제 이미지" className="max-w-full rounded-lg border border-gray-200 mb-1" style={{ maxHeight: "160px" }} />
                <button onClick={() => setQEditData((p: any) => ({ ...p, image_url: "" }))}
                  className="text-xs text-red-500 border border-red-200 rounded-lg px-2 py-1 hover:bg-red-50">🗑 이미지 제거</button>
              </div>
            ) : (
              <p className="text-xs text-gray-400 mb-2">등록된 이미지 없음</p>
            )}
            <div className="flex flex-col sm:flex-row gap-2 mb-3">
              <input type="text" value={qEditData.image_url || ""}
                onChange={e => setQEditData((p: any) => ({ ...p, image_url: e.target.value }))}
                placeholder="이미지 URL 직접 입력 또는 →"
                className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-blue-400 bg-white" />
              <label className={"px-3 py-1.5 rounded-lg text-xs font-semibold text-center cursor-pointer flex-shrink-0 " + (qImgUploading ? "bg-gray-200 text-gray-400" : "bg-blue-600 text-white hover:bg-blue-700")}>
                {qImgUploading ? "업로드 중..." : "📎 파일 업로드"}
                <input type="file" accept="image/*" className="hidden" disabled={qImgUploading}
                  onChange={e => { const f = e.target.files?.[0]; if (f) uploadQuestionImage(f) }} />
              </label>
            </div>

            <button onClick={saveQuestionEdit} disabled={qEditSaving}
              className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50">
              {qEditSaving ? "저장 중..." : "💾 문제 저장"}
            </button>
          </>
        )}
      </div>
    )
  }

  const fetchUsers = async () => {
    if (users.length > 0) return
    setUsersLoading(true)
    setErr("users", null)
    // 2026-12-18 보안 정리: 회원 목록은 서버 경로(관리자 확인)를 거쳐 읽는다 (admin_users_view 는 브라우저에서 못 읽음)
    try { setUsers(await adminUsers<any>()) }
    catch (e) { setErr("users", "회원 목록을 불러오지 못했습니다: " + errText(e)) }
    finally { setUsersLoading(false) }
  }

  const fetchPosts = async () => {
    setPostsLoading(true)
    setErr("posts", null)
    try { setPosts(await adminOp<any[]>("posts.list")) }
    catch (e) { setPosts([]); setErr("posts", "게시글을 불러오지 못했습니다: " + errText(e)) }
    finally { setPostsLoading(false) }
  }

  const fetchFeedback = async () => {
    setFeedbackLoading(true)
    setErr("feedback", null)
    try { setFeedback(await adminOp<FeedbackList>("feedback.list")) }
    catch (e) { setFeedback(null); setErr("feedback", "시뮬레이터 의견을 불러오지 못했습니다: " + errText(e)) }
    finally { setFeedbackLoading(false) }
  }

  const fetchAiSets = async () => {
    setAiLoading(true)
    setErr("ai", null)
    try { setAiSets(await adminOp<{ set: number; cnt: number }[]>("aiSets.list")) }
    catch (e) { setAiSets([]); setErr("ai", "AI 추천 세트를 불러오지 못했습니다: " + errText(e)) }
    finally { setAiLoading(false) }
  }

  const fetchTopics = async (subject: string) => {
    setTopicLoading(true)
    setErr("topics", null)
    try { setTopicData(await adminOp<any[]>("topics.list", { subject })) }
    catch (e) { setTopicData([]); setErr("topics", "빈출 주제를 불러오지 못했습니다: " + errText(e)) }
    finally { setTopicLoading(false) }
  }

  const fetchTopicQuestions = async (topicId: number) => {
    if (expandedTopic === topicId) {
      setExpandedTopic(null)
      setTopicQuestions([])
      return
    }
    setExpandedTopic(topicId)
    setQuestionsLoading(true)
    setErr("topicQuestions", null)
    try { setTopicQuestions(await adminOp<any[]>("topics.questions", { topicId })) }
    catch (e) { setTopicQuestions([]); setErr("topicQuestions", "주제 문제를 불러오지 못했습니다: " + errText(e)) }
    finally { setQuestionsLoading(false) }
  }

  const fetchAiSetQuestions = async (setNum: number) => {
    setAiSetLoading(true)
    setSelectedAiSet(setNum)
    setErr("aiSet", null)
    try { setAiSetQuestions(await adminOp<any[]>("aiSets.questions", { set: setNum })) }
    catch (e) { setAiSetQuestions([]); setErr("aiSet", "세트 문제를 불러오지 못했습니다: " + errText(e)) }
    finally { setAiSetLoading(false) }
  }

  const handleTabChange = (t: string) => {
    setTab(t)
    setSelectedAiSet(null)
    setAiSetQuestions([])
    if (t === "users") fetchUsers()
    if (t === "posts") fetchPosts()
    if (t === "ai") fetchAiSets()
    if (t === "topics") fetchTopics(topicSubject)
    if (t === "reports") fetchReports()
    if (t === "feedback") fetchFeedback()
  }

  const updateField = async (id: number, field: string, value: any) => {
    setSaving(id)
    try { await adminOp("questions.update", { id, patch: { [field]: value } }) }
    catch (e) { setSaving(null); alert("저장 실패: " + errText(e)); return }
    setQuestions(prev => prev.map(q => q.id === id ? { ...q, [field]: value } : q))
    setAiSetQuestions(prev => prev.map(q => q.id === id ? { ...q, [field]: value } : q))
    setSaving(null)
  }

  const deleteUser = async (userId: string, email: string) => {
    if (!confirm(`${email} 회원을 삭제하시겠습니까?`)) return
    try { await adminDeleteUser(userId) }
    catch (e) { alert("삭제 실패: " + errText(e)); return }
    setUsers(prev => prev.filter(u => u.id !== userId))
    alert("삭제 완료")
  }

  const deletePost = async (postId: number, title: string) => {
    if (!confirm("게시글을 삭제하시겠습니까?\n댓글·추천도 같이 삭제됩니다.")) return
    try { await adminOp("posts.delete", { id: postId }) }
    catch (e) { alert("삭제 실패: " + errText(e)); return }
    setPosts(prev => prev.filter(p => p.id !== postId))
  }

  const deleteAiSet = async (setNum: number) => {
    if (!confirm(`AI 추천 문제 ${setNum}을 삭제하시겠습니까?`)) return
    try { await adminOp("aiSets.delete", { set: setNum }) }
    catch (e) { alert("삭제 실패: " + errText(e)); return }
    setAiSets(prev => prev.filter(s => s.set !== setNum))
    if (selectedAiSet === setNum) { setSelectedAiSet(null); setAiSetQuestions([]) }
  }

  const regenerateAiSets = async () => {
    if (!confirm("모든 AI 추천 문제 세트를 재생성하시겠습니까?")) return
    setAiGenerating(true)
    try { await adminOp("aiSets.regenerate", {}, 60000) }
    catch (e) { setAiGenerating(false); alert("재생성 실패: " + errText(e)); fetchAiSets(); return }
    setAiGenerating(false)
    setSelectedAiSet(null)
    setAiSetQuestions([])
    fetchAiSets()
    alert("AI 추천 문제 10세트 재생성 완료!")
  }

  const filtered = questions.filter(q =>
    q.question_text?.includes(search) && (filterYear ? q.year == filterYear : true)
  )
  const filteredUsers = users.filter(u => u.email?.includes(userSearch) || u.name?.includes(userSearch))
  const filteredPosts = posts.filter(p => p.title?.includes(postSearch) || p.content?.includes(postSearch))

  const formatDate = (d: string) => {
    if (!d) return "-"
    return new Date(d).toLocaleString("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
  }

  // 문제 표 그리기. 2026-12-18: 예전에는 화면 안에서 만든 컴포넌트(<QuestionTable/>)라 상태가 바뀔 때마다
  // 2341줄 표 전체를 지우고 새로 만들어(remount) 몇 초씩 멈췄다 → 함수로 불러 React 가 바뀐 곳만 고치게 한다.
  const renderQuestionTable = (data: any[]) => (
    <div className="bg-white rounded-xl shadow overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-100 text-gray-600 text-xs">
          <tr>
            <th className="px-4 py-3 text-left w-16">연도/회</th>
            <th className="px-4 py-3 text-left">문제</th>
            <th className="px-4 py-3 text-center w-24">출제기준변경</th>
            <th className="px-4 py-3 text-center w-28">중요도</th>
            <th className="px-4 py-3 text-center w-24">편집</th>
            <th className="px-4 py-3 text-center w-16">저장</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {data.map(q => (
            <React.Fragment key={q.id}>
              <tr className={"hover:bg-gray-50 " + (q.is_deprecated ? "bg-red-50" : "") + (aiEditId === q.id ? " bg-purple-50" : "")}>
                <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">{q.year}년<br/>{q.round}회</td>
                <td className="px-4 py-3 text-gray-700">
                  <span className="text-gray-400 mr-1">{q.question_number}.</span>
                  {q.question_text?.length > 60 ? q.question_text.slice(0, 60) + "..." : q.question_text}
                </td>
                <td className="px-4 py-3 text-center">
                  <input type="checkbox" checked={!!q.is_deprecated}
                    onChange={e => updateField(q.id, "is_deprecated", e.target.checked)}
                    className="w-4 h-4 accent-red-500 cursor-pointer" />
                </td>
                <td className="px-4 py-3 text-center">
                  <select value={q.importance || ""} onChange={e => updateField(q.id, "importance", e.target.value || null)}
                    className="border border-gray-200 rounded-lg px-2 py-1 text-xs w-full">
                    <option value="">없음</option>
                    <option value="필수">⭐ 필수</option>
                    <option value="중요">✨ 중요</option>
                  </select>
                </td>
                <td className="px-4 py-3 text-center">
                  <div className="flex flex-col gap-1">
                    <button onClick={() => openQuestionEditor(q.id)}
                      className={"text-xs rounded-lg px-2 py-1 border transition-all " + (qEditId === q.id
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-blue-600 border-blue-200 hover:bg-blue-50")}>
                      {qEditId === q.id ? "📝 편집중" : "📝 문제"}
                    </button>
                    <button onClick={() => openAiEditor(q.id)}
                      className={"text-xs rounded-lg px-2 py-1 border transition-all " + (aiEditId === q.id
                        ? "bg-purple-600 text-white border-purple-600"
                        : "bg-white text-purple-600 border-purple-200 hover:bg-purple-50")}>
                      {aiEditId === q.id ? "✏️ 편집중" : "🤖 풀이"}
                    </button>
                  </div>
                </td>
                <td className="px-4 py-3 text-center">
                  {saving === q.id ? <span className="text-xs text-blue-500">저장중...</span> : <span className="text-xs text-green-500">✓</span>}
                </td>
              </tr>
              {aiEditId === q.id && (
                <tr>
                  <td colSpan={6} className="px-4 pb-4 bg-purple-50/50">
                    {renderAiEditor(q.id)}
                  </td>
                </tr>
              )}
              {qEditId === q.id && (
                <tr>
                  <td colSpan={6} className="px-4 pb-4 bg-blue-50/50">
                    {renderQuestionEditor(q.id)}
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
    </div>
  )

  if (!authorized) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 px-4 text-center">
      {authError ? (
        <>
          <p role="alert" className="text-sm text-red-700 break-words">관리자 확인을 하지 못했습니다: {authError}</p>
          <button onClick={() => location.reload()}
            className="px-4 py-1.5 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50">다시 시도</button>
        </>
      ) : (
        <p className="text-gray-400">확인 중...</p>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm sticky top-0 z-10 px-4 py-3">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-lg font-bold text-gray-800 mb-3">🛠 관리자 대시보드</h1>
          <div className="flex gap-2 mb-3 overflow-x-auto md:flex-wrap">
            {[
              { key: "questions", label: "📝 문제 설정" },
              { key: "reports", label: `🚨 신고 관리${pendingCount > 0 ? ` (${pendingCount})` : ""}` },
              { key: "ai", label: "🤖 AI 추천 관리" },
              { key: "topics", label: "📊 빈출 분석" },
              { key: "users", label: "👥 회원 관리" },
              { key: "posts", label: "💬 게시판 관리" },
              { key: "feedback", label: "🎮 시뮬레이터 의견" },
              { key: "media", label: "🎬 자료 관리" },
              { key: "rewrites", label: "🆕 새 문제 검토" },
            ].map(t => (
              <button key={t.key} onClick={() => handleTabChange(t.key)}
                className={"px-4 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap " + (tab === t.key ? "bg-blue-600 text-white" : t.key === "reports" && pendingCount > 0 ? "bg-red-100 text-red-600" : "bg-gray-100 text-gray-600")}>
                {t.label}
              </button>
            ))}
            <Link href="/admin/plc-image" className="px-4 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap bg-gray-100 text-gray-600 hover:bg-gray-200">🧩 이미지 → PLC</Link>
          </div>

          {tab === "questions" && (
            <div className="flex gap-2 flex-wrap">
              <input type="text" placeholder="문제 검색..." value={search} onChange={e => { setSearch(e.target.value); setQLimit(Q_PAGE) }}
                className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm w-64" />
              <select value={filterYear} onChange={e => { setFilterYear(e.target.value); setQLimit(Q_PAGE) }}
                className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm">
                <option value="">전체 연도</option>
                {years.map(y => <option key={y} value={y}>{y}년</option>)}
              </select>
              <span className="text-xs text-gray-400 self-center">{filtered.length}문제</span>
            </div>
          )}
          {tab === "reports" && (
            <div className="flex gap-2">
              <button onClick={() => setReportFilter("pending")}
                className={"px-3 py-1.5 rounded-lg text-xs font-semibold " + (reportFilter === "pending" ? "bg-red-500 text-white" : "bg-gray-100 text-gray-600")}>
                ⏳ 대기중
              </button>
              <button onClick={() => setReportFilter("all")}
                className={"px-3 py-1.5 rounded-lg text-xs font-semibold " + (reportFilter === "all" ? "bg-gray-700 text-white" : "bg-gray-100 text-gray-600")}>
                전체
              </button>
              <span className="text-xs text-gray-400 self-center">{reports.length}건</span>
            </div>
          )}
          {tab === "users" && (
            <div className="flex gap-2">
              <input type="text" placeholder="이메일 / 이름 검색..." value={userSearch} onChange={e => setUserSearch(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm w-64" />
              <span className="text-xs text-gray-400 self-center">총 {filteredUsers.length}명</span>
            </div>
          )}
          {tab === "posts" && (
            <div className="flex gap-2">
              <input type="text" placeholder="제목 / 내용 검색..." value={postSearch} onChange={e => setPostSearch(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm w-64" />
              <span className="text-xs text-gray-400 self-center">총 {filteredPosts.length}개</span>
            </div>
          )}
          {tab === "feedback" && (
            <div className="flex gap-2">
              <button onClick={fetchFeedback} disabled={feedbackLoading}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-100 text-gray-600 disabled:opacity-50">새로 고침</button>
              <span className="text-xs text-gray-400 self-center">
                {feedback ? (feedback.total > feedback.rows.length ? `총 ${feedback.total}건 중 최근 ${feedback.rows.length}건` : `총 ${feedback.total}건`) : ""}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">

        {/* 문제 설정 */}
        {tab === "questions" && (loading ? (
          <div className="bg-white rounded-xl shadow p-8 text-center text-gray-400 text-sm">불러오는 중...</div>
        ) : errs.questions ? (
          <ErrorBox text={errs.questions} onRetry={fetchQuestions} />
        ) : (
          <>
            {renderQuestionTable(filtered.slice(0, qLimit))}
            {filtered.length > qLimit && (
              <div className="text-center mt-4">
                <button onClick={() => setQLimit(n => n + 300)}
                  className="px-4 py-2 rounded-lg border border-gray-300 bg-white text-sm text-gray-700 hover:bg-gray-50">
                  더 보기 ({qLimit}/{filtered.length}문제 표시 중)
                </button>
              </div>
            )}
          </>
        ))}

        {/* 🚨 신고 관리 */}
        {tab === "reports" && (
          <div>
            {reportsLoading ? (
              <div className="bg-white rounded-xl shadow p-8 text-center text-gray-400 text-sm">불러오는 중...</div>
            ) : errs.reports ? (
              <ErrorBox text={errs.reports} onRetry={fetchReports} />
            ) : reports.length === 0 ? (
              <div className="bg-white rounded-xl shadow p-8 text-center">
                <p className="text-3xl mb-2">✨</p>
                <p className="text-gray-500 text-sm">{reportFilter === "pending" ? "대기중인 신고가 없습니다" : "신고 내역이 없습니다"}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reports.map(r => (
                  <div key={r.id} className={"bg-white rounded-xl shadow p-5 border-l-4 " + (r.status === "pending" ? "border-red-400" : r.status === "resolved" ? "border-green-400" : "border-gray-300")}>
                    {/* 신고 헤더 */}
                    <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs bg-red-100 text-red-600 font-bold px-2 py-0.5 rounded-full">
                          {REPORT_TYPE_LABELS[r.report_type] || r.report_type}
                        </span>
                        {r.status === "resolved" && <span className="text-xs bg-green-100 text-green-600 font-bold px-2 py-0.5 rounded-full">✓ 처리완료</span>}
                        {r.status === "rejected" && <span className="text-xs bg-gray-100 text-gray-500 font-bold px-2 py-0.5 rounded-full">반려</span>}
                        <span className="text-xs text-gray-400">{formatDate(r.created_at)} · {r.reporter_email}</span>
                      </div>
                      <span className="text-xs text-gray-400 font-mono">문제 id: {r.question_id}</span>
                    </div>

                    {/* 신고 내용 */}
                    {r.description && (
                      <div className="bg-red-50 border border-red-100 rounded-lg px-3 py-2 mb-3 text-sm text-gray-700">
                        💬 {r.description}
                      </div>
                    )}

                    {/* 문제 내용 */}
                    {r.question ? (
                      <div className="bg-gray-50 rounded-lg p-4 mb-3">
                        <p className="text-xs text-gray-400 mb-1">{r.question.year}년 {r.question.round}회 · {r.question.question_number}번</p>
                        <p className="text-sm text-gray-800 mb-3 whitespace-pre-wrap">{r.question.question_text}</p>
                        {r.question.image_url && (
                          <OrigImg src={r.question.image_url} alt="문제 이미지" className="max-w-full rounded-lg border border-gray-200 mb-3" style={{ maxHeight: "180px" }} />
                        )}
                        {/* 보기 + 정답 즉시 수정 버튼 */}
                        <p className="text-xs font-semibold text-gray-500 mb-2">보기 클릭 = 해당 번호를 정답으로 수정</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {[1, 2, 3, 4].map(num => (
                            <button key={num}
                              onClick={() => fixAnswer(r, num)}
                              disabled={reportSaving === r.id}
                              className={"text-left px-3 py-2 rounded-lg border text-sm transition-all disabled:opacity-50 " + (r.question.answer === num
                                ? "border-green-500 bg-green-50 text-green-700 font-semibold"
                                : "border-gray-200 bg-white text-gray-600 hover:border-blue-400 hover:bg-blue-50")}>
                              {r.question.answer === num && <span className="mr-1">✅ 현재정답</span>}
                              <span className="text-gray-400 mr-1">{["①", "②", "③", "④"][num - 1]}</span>
                              <OptCell text={r.question[`option_${num}`]} />
                            </button>
                          ))}
                        </div>
                        {/* ✏️ 문제 편집 + AI 풀이 편집 */}
                        <div className="flex gap-2 mt-2">
                          <button onClick={() => openQuestionEditor(r.question_id)}
                            className={"flex-1 py-2 rounded-lg text-sm font-semibold border transition-all " + (qEditId === r.question_id
                              ? "bg-blue-600 text-white border-blue-600"
                              : "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100")}>
                            {qEditId === r.question_id ? "📝 문제 편집 닫기" : "📝 지문·보기·이미지 편집"}
                          </button>
                          <button onClick={() => openAiEditor(r.question_id)}
                            className={"flex-1 py-2 rounded-lg text-sm font-semibold border transition-all " + (aiEditId === r.question_id
                              ? "bg-purple-600 text-white border-purple-600"
                              : "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100")}>
                            {aiEditId === r.question_id ? "✏️ 풀이 편집 닫기" : "🤖 AI 풀이 편집"}
                          </button>
                        </div>
                        {renderQuestionEditor(r.question_id)}
                        {renderAiEditor(r.question_id)}
                      </div>
                    ) : (
                      <div className="bg-gray-50 rounded-lg p-4 mb-3 text-sm text-gray-400">문제 정보를 찾을 수 없습니다 (삭제되었을 수 있음)</div>
                    )}

                    {/* 처리 버튼 */}
                    {r.status === "pending" && (
                      <div className="flex gap-2">
                        <button onClick={() => resolveReport(r, "resolved", "정답/내용 확인 및 수정 완료")}
                          disabled={reportSaving === r.id}
                          className="flex-1 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 disabled:opacity-50">
                          {reportSaving === r.id ? "처리 중..." : "✓ 처리완료"}
                        </button>
                        <button onClick={() => resolveReport(r, "rejected", "오류 아님 확인")}
                          disabled={reportSaving === r.id}
                          className="px-4 py-2 bg-white border border-gray-300 text-gray-500 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50">
                          반려
                        </button>
                      </div>
                    )}
                    {r.status !== "pending" && r.admin_note && (
                      <p className="text-xs text-gray-400">관리자 메모: {r.admin_note}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* AI 추천 관리 */}
        {tab === "ai" && (
          <div>
            {/* 세트 목록 */}
            <div className="bg-white rounded-xl shadow p-5 mb-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-bold text-gray-800">🤖 AI 추천 모의고사 세트</h2>
                  <p className="text-xs text-gray-400 mt-1">세트를 클릭하면 문제를 개별 관리할 수 있어요</p>
                </div>
                <button onClick={regenerateAiSets} disabled={aiGenerating}
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-semibold hover:bg-purple-700 disabled:opacity-50">
                  {aiGenerating ? "⏳ 생성 중..." : "🔄 전체 재생성"}
                </button>
              </div>
              {aiLoading ? (
                <p className="text-center text-gray-400 text-sm py-8">불러오는 중...</p>
              ) : errs.ai ? (
                <ErrorBox text={errs.ai} onRetry={fetchAiSets} />
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {aiSets.map(s => (
                    <div key={s.set}
                      className={"border rounded-xl p-4 flex items-center justify-between cursor-pointer transition-all " + (selectedAiSet === s.set ? "border-purple-400 bg-purple-50" : "border-gray-200 hover:border-purple-300")}
                      onClick={() => fetchAiSetQuestions(s.set)}>
                      <div>
                        <p className="font-semibold text-gray-800 text-sm">AI 추천 문제 {s.set}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{s.cnt}문제 {selectedAiSet === s.set ? "· 편집 중 ✏️" : ""}</p>
                      </div>
                      <button onClick={e => { e.stopPropagation(); deleteAiSet(s.set) }}
                        className="text-xs text-red-500 border border-red-200 rounded-lg px-2 py-1 hover:bg-red-50">
                        삭제
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 선택된 세트 문제 목록 */}
            {selectedAiSet && (
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="font-bold text-gray-800">AI 추천 문제 {selectedAiSet} — 개별 설정</h3>
                  <button onClick={() => { setSelectedAiSet(null); setAiSetQuestions([]) }}
                    className="text-xs text-gray-400 hover:text-gray-600">✕ 닫기</button>
                </div>
                {aiSetLoading ? (
                  <div className="bg-white rounded-xl shadow p-8 text-center text-gray-400 text-sm">불러오는 중...</div>
                ) : errs.aiSet ? (
                  <ErrorBox text={errs.aiSet} onRetry={() => fetchAiSetQuestions(selectedAiSet)} />
                ) : (
                  renderQuestionTable(aiSetQuestions)
                )}
              </div>
            )}
          </div>
        )}

        {/* 회원 관리 */}
        {tab === "users" && (
          <div className="bg-white rounded-xl shadow overflow-hidden">
            {usersLoading ? (
              <div className="text-center py-12 text-gray-400 text-sm">불러오는 중...</div>
            ) : errs.users ? (
              <ErrorBox text={errs.users} onRetry={fetchUsers} />
            ) : (
              <>
                <div className="grid grid-cols-3 gap-4 p-5 border-b">
                  <div className="bg-blue-50 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-blue-600">{users.length}</p>
                    <p className="text-xs text-gray-500 mt-1">전체 회원</p>
                  </div>
                  <div className="bg-green-50 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-green-600">
                      {users.filter(u => u.last_sign_in_at && (Date.now() - new Date(u.last_sign_in_at).getTime()) < 7*24*60*60*1000).length}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">최근 7일 활성</p>
                  </div>
                  <div className="bg-purple-50 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-purple-600">
                      {users.filter(u => u.created_at && (Date.now() - new Date(u.created_at).getTime()) < 30*24*60*60*1000).length}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">이번달 신규</p>
                  </div>
                </div>
                <table className="w-full text-sm">
                  <thead className="bg-gray-100 text-gray-600 text-xs">
                    <tr>
                      <th className="px-4 py-3 text-left">이메일</th>
                      <th className="px-4 py-3 text-left w-24">이름</th>
                      <th className="px-4 py-3 text-center w-24">가입경로</th>
                      <th className="px-4 py-3 text-center w-28">가입일</th>
                      <th className="px-4 py-3 text-center w-28">최근 로그인</th>
                      <th className="px-4 py-3 text-center w-16">삭제</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredUsers.map(u => (
                      <tr key={u.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-gray-700 text-xs">{u.email}</td>
                        <td className="px-4 py-3 text-gray-600 text-xs">{u.name || "-"}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={"text-xs px-2 py-0.5 rounded-full font-medium " + (u.provider === "kakao" ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-600")}>
                            {u.provider === "kakao" ? "카카오" : "이메일"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center text-xs text-gray-500">{formatDate(u.created_at)}</td>
                        <td className="px-4 py-3 text-center text-xs text-gray-500">{formatDate(u.last_sign_in_at)}</td>
                        <td className="px-4 py-3 text-center">
                          <button onClick={() => deleteUser(u.id, u.email)}
                            className="text-xs text-red-500 hover:text-red-700 border border-red-200 rounded-lg px-2 py-1 hover:bg-red-50">삭제</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>
        )}

        {/* 빈출 분석 */}
        {tab === "topics" && (
          <div>
            <div className="bg-white rounded-xl shadow p-5 mb-4">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                <div>
                  <h2 className="font-bold text-gray-800">📊 과목별 빈출 TOP 30</h2>
                  <p className="text-xs text-gray-400 mt-1">AI가 분석한 기출문제 출제 빈도 순위입니다</p>
                </div>
                <select
                  value={topicSubject}
                  onChange={(e) => { setTopicSubject(e.target.value); fetchTopics(e.target.value) }}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm font-medium"
                >
                  <option value="전기이론">전기이론</option>
                  <option value="전기기기">전기기기</option>
                  <option value="전기설비">전기설비</option>
                  <option value="송배전공학">송배전공학</option>
                  <option value="디지털공학">디지털공학</option>
                  <option value="전력전자">전력전자</option>
                  <option value="공업경영">공업경영</option>
                </select>
              </div>

              {topicLoading ? (
                <p className="text-center text-gray-400 text-sm py-8">불러오는 중...</p>
              ) : errs.topics ? (
                <ErrorBox text={errs.topics} onRetry={() => fetchTopics(topicSubject)} />
              ) : topicData.length === 0 ? (
                <p className="text-center text-gray-400 text-sm py-8">데이터가 없습니다</p>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-gray-100 text-gray-600 text-xs">
                    <tr>
                      <th className="px-3 py-2 text-center w-12">순위</th>
                      <th className="px-3 py-2 text-left w-28">대주제</th>
                      <th className="px-3 py-2 text-left">소주제</th>
                      <th className="px-3 py-2 text-center w-20">출제빈도</th>
                      <th className="px-3 py-2 text-center w-20">최근출제</th>
                      <th className="px-3 py-2 text-center w-16">중요도</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {topicData.map((t: any, i: number) => (
                      <React.Fragment key={t.id}>
                        <tr onClick={() => fetchTopicQuestions(t.id)} className={"hover:bg-gray-50 cursor-pointer " + (i < 5 ? "bg-yellow-50" : i < 10 ? "bg-blue-50" : "") + (expandedTopic === t.id ? " bg-indigo-100" : "")}>
                        <td className="px-3 py-2 text-center font-bold">
                          {i < 3 ? (i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉") : (i + 1)}
                        </td>
                        <td className="px-3 py-2 text-xs text-gray-600">{t.chapter}</td>
                        <td className="px-3 py-2 text-gray-800 font-medium">{t.topic}</td>
                        <td className="px-3 py-2 text-center">
                          <span className="inline-block bg-blue-100 text-blue-700 text-xs font-bold rounded-full px-3 py-1">
                            {t.frequency}회
                          </span>
                        </td>
                        <td className="px-3 py-2 text-center text-xs text-gray-500">
                          {t.last_year ? t.last_year + "년" : "-"}
                        </td>
                        <td className="px-3 py-2 text-center">
                          <span className="text-xs text-gray-600">{t.importance || "-"}</span>
                        </td>
                      </tr>
                      {expandedTopic === t.id && (
                        <tr key={"exp-" + t.id}>
                          <td colSpan={6} className="bg-gray-50 p-4">
                            {questionsLoading ? (
                              <p className="text-center text-gray-400 text-xs py-4">문제 불러오는 중...</p>
                            ) : errs.topicQuestions ? (
                              <p role="alert" className="text-center text-red-700 text-xs py-4 break-words">{errs.topicQuestions}</p>
                            ) : topicQuestions.length === 0 ? (
                              <p className="text-center text-gray-400 text-xs py-4">관련 문제가 없습니다</p>
                            ) : (
                              <div>
                                <p className="text-xs font-semibold text-gray-600 mb-2">📝 관련 문제 (확신도 높은 순, 최대 15개)</p>
                                <div className="space-y-1">
                                  {topicQuestions.map((tq: any) => (
                                    <div key={tq.questions?.id} className="bg-white rounded-lg border border-gray-100 overflow-hidden">
                                      <div
                                        onClick={() => setExpandedQuestion(expandedQuestion === tq.questions?.id ? null : tq.questions?.id)}
                                        className={"p-2 text-xs flex items-start gap-3 cursor-pointer hover:bg-blue-50 " + (expandedQuestion === tq.questions?.id ? "bg-blue-50" : "")}
                                      >
                                        <span className="text-gray-400 font-mono whitespace-nowrap">
                                          {tq.questions?.year}년 {tq.questions?.round}회 {tq.questions?.question_number}번
                                        </span>
                                        <span className="text-gray-700 flex-1">
                                          {tq.questions?.question_text?.length > 100 ? tq.questions.question_text.slice(0, 100) + "..." : tq.questions?.question_text}
                                        </span>
                                        <span className="text-blue-600 font-semibold whitespace-nowrap">
                                          {(tq.relevance * 100).toFixed(0)}%
                                        </span>
                                        <span className="text-gray-400 text-xs">
                                          {expandedQuestion === tq.questions?.id ? "▲" : "▼"}
                                        </span>
                                      </div>
                                      {expandedQuestion === tq.questions?.id && (
                                        <div className="p-3 bg-gray-50 border-t border-gray-200 space-y-3">
                                          <div>
                                            <p className="text-xs font-semibold text-gray-600 mb-1">📝 전체 문제</p>
                                            <p className="text-sm text-gray-800 whitespace-pre-line">{tq.questions?.question_text}</p>
                                          </div>
                                          <div>
                                            <p className="text-xs font-semibold text-gray-600 mb-1">보기</p>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 text-sm">
                                              {[tq.questions?.option_1, tq.questions?.option_2, tq.questions?.option_3, tq.questions?.option_4].map((opt, idx) => (
                                                <div key={idx} className={"px-2 py-1 rounded " + (tq.questions?.answer === idx + 1 ? "bg-green-100 text-green-800 font-semibold" : "text-gray-700")}>
                                                  {["①", "②", "③", "④"][idx]} {opt || "-"}
                                                  {tq.questions?.answer === idx + 1 && " ✓"}
                                                </div>
                                              ))}
                                            </div>
                                          </div>
                                          {tq.questions?.explanation && (
                                            <div>
                                              <p className="text-xs font-semibold text-gray-600 mb-1">💡 해설 {tq.questions?.explanation_source === "ai" ? (<span className="bg-purple-100 text-purple-700 text-[10px] px-1.5 py-0.5 rounded ml-1">🤖 AI</span>) : (<span className="bg-blue-100 text-blue-700 text-[10px] px-1.5 py-0.5 rounded ml-1">원본</span>)}</p>
                                              <p className="text-sm text-gray-700 whitespace-pre-line bg-white p-2 rounded border border-gray-200">
                                                {tq.questions.explanation}
                                              </p>
                                            </div>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* 게시판 관리 */}
        {tab === "posts" && (
          <div className="bg-white rounded-xl shadow overflow-hidden">
            {postsLoading ? (
              <div className="text-center py-12 text-gray-400 text-sm">불러오는 중...</div>
            ) : errs.posts ? (
              <ErrorBox text={errs.posts} onRetry={fetchPosts} />
            ) : filteredPosts.length === 0 ? (
              <div className="text-center py-12 text-gray-400 text-sm">게시글이 없습니다</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-100 text-gray-600 text-xs">
                  <tr>
                    <th className="px-4 py-3 text-center w-24">카테고리</th>
                    <th className="px-4 py-3 text-left">제목</th>
                    <th className="px-4 py-3 text-center w-20">작성자</th>
                    <th className="px-4 py-3 text-center w-24">작성일</th>
                    <th className="px-4 py-3 text-center w-16">삭제</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredPosts.map(p => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-center">
                        <span className={"text-xs px-2 py-0.5 rounded-full font-medium " + (p.category === "free" ? "bg-blue-100 text-blue-600" : p.category === "qna" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700")}>
                          {p.category === "free" ? "💬 자유" : p.category === "qna" ? "❓ 질문/답변" : "🏆 합격후기"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-700 text-xs">{p.title?.length > 40 ? p.title.slice(0, 40) + "..." : p.title}</td>
                      <td className="px-4 py-3 text-center text-xs text-gray-500">{p.user_id?.slice(0, 6)}</td>
                      <td className="px-4 py-3 text-center text-xs text-gray-500">{formatDate(p.created_at)}</td>
                      <td className="px-4 py-3 text-center">
                        <button onClick={() => deletePost(p.id, p.title)}
                          className="text-xs text-red-500 hover:text-red-700 border border-red-200 rounded-lg px-2 py-1 hover:bg-red-50">삭제</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* 시뮬레이터 의견 (읽기만) */}
        {tab === "feedback" && (
          <div className="bg-white rounded-xl shadow overflow-hidden">
            {feedbackLoading ? (
              <div className="text-center py-12 text-gray-400 text-sm">불러오는 중...</div>
            ) : errs.feedback ? (
              <ErrorBox text={errs.feedback} onRetry={fetchFeedback} />
            ) : !feedback || feedback.rows.length === 0 ? (
              <div className="text-center py-12 text-gray-400 text-sm">받은 의견이 없습니다</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[760px]">
                  <thead className="bg-gray-100 text-gray-600 text-xs">
                    <tr>
                      <th className="px-4 py-3 text-center w-32">받은 때</th>
                      <th className="px-4 py-3 text-left w-48">보낸 사람</th>
                      <th className="px-4 py-3 text-left">내용</th>
                      <th className="px-4 py-3 text-center w-28">빌드 · 화면 크기</th>
                      <th className="px-4 py-3 text-center w-24">시뮬레이터</th>
                      <th className="px-4 py-3 text-left w-32">브라우저</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {feedback.rows.map(f => (
                      <tr key={f.id} className="hover:bg-gray-50 align-top">
                        <td className="px-4 py-3 text-center text-xs text-gray-500">{formatDate(f.created_at)}</td>
                        <td className="px-4 py-3 text-xs text-gray-700 break-all">
                          {f.email ?? <span className="text-gray-400">{f.user_id ? "(이메일 없음)" : "(탈퇴한 회원)"}</span>}
                        </td>
                        <td className="px-4 py-3 text-gray-800 whitespace-pre-wrap break-words">{f.message}</td>
                        <td className="px-4 py-3 text-center text-xs text-gray-500">
                          <div>{f.build}</div>
                          <div className="text-gray-400">{f.screen || "-"}</div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={"text-xs px-2 py-0.5 rounded-full font-medium " + (f.sim_opened ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600")}>
                            {f.sim_opened ? "열었음" : "안 열었음"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-500" title={f.user_agent ?? ""}>{shortUa(f.user_agent)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 🎬 자료 관리 (필기 자료 연동, 2026-12-21) = MediaTab.tsx */}
        {tab === "media" && <MediaTab />}

        {/* 🆕 새 문제 검토 (2019년 이후 기출 → 새로 쓴 문제, 2026-12-21) = RewriteTab.tsx */}
        {tab === "rewrites" && <RewriteTab />}
      </div>
    </div>
  )
}

// 불러오기 오류 칸: 오류 글 + [다시 시도] (2026-12-18)
function ErrorBox({ text, onRetry }: { text: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="bg-white rounded-xl shadow p-6 text-center">
      <p className="text-sm text-red-700 mb-3 break-words">{text}</p>
      {onRetry && (
        <button onClick={onRetry}
          className="px-4 py-1.5 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50">다시 시도</button>
      )}
    </div>
  )
}
