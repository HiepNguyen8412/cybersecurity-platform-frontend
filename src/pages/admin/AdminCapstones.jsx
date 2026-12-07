import { useState, useEffect, useCallback } from "react"
import {
  Search,
  RefreshCw,
  ClipboardCheck,
  ExternalLink,
  X,
  AlertCircle,
  FileText,
  Mail,
  Clock,
} from "lucide-react"
import AdminHeader from "./components/AdminHeader"
import { Card, Badge, Button } from "../../components/common"
import adminService from "../../services/adminService"
import useNotificationStore from "../../stores/useNotificationStore"

const STATUS_TABS = [
  { key: "PENDING", label: "Chờ duyệt" },
  { key: "ALL", label: "Tất cả" },
  { key: "PASSED", label: "Đã duyệt" },
  { key: "REJECTED", label: "Từ chối" },
]

const RUBRIC_CRITERIA = [
  {
    key: "rubricReconScore",
    inputId: "capstone-recon-input",
    rangeId: "capstone-recon-range",
    label: "1. Trinh sát & Lập bản đồ bề mặt (Tối đa 20)",
    ariaLabel: "Thanh trượt điểm Trinh sát",
    max: 20,
  },
  {
    key: "rubricExploitScore",
    inputId: "capstone-exploit-input",
    rangeId: "capstone-exploit-range",
    label: "2. Phân tích & Khai thác lỗ hổng (Tối đa 35)",
    ariaLabel: "Thanh trượt điểm Khai thác lỗ hổng",
    max: 35,
  },
  {
    key: "rubricRemediationScore",
    inputId: "capstone-remediation-input",
    rangeId: "capstone-remediation-range",
    label: "3. Bản vá & Gia cố kiến trúc (Tối đa 30)",
    ariaLabel: "Thanh trượt điểm Bản vá và Gia cố",
    max: 30,
  },
  {
    key: "rubricReportScore",
    inputId: "capstone-report-input",
    rangeId: "capstone-report-range",
    label: "4. Báo cáo kỹ thuật & Bằng chứng (Tối đa 15)",
    ariaLabel: "Thanh trượt điểm Báo cáo kỹ thuật",
    max: 15,
  },
]

function isSafeHttpUrl(url) {
  if (!url || typeof url !== "string") return false
  try {
    const parsed = new URL(url)
    return parsed.protocol === "http:" || parsed.protocol === "https:"
  } catch {
    return false
  }
}

function formatDateTime(value) {
  if (!value) return "Chưa có dữ liệu"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleString("vi-VN")
}

function getCapstoneStatusMeta(status) {
  switch (String(status || "").toUpperCase()) {
    case "PASSED":
      return { label: "Đã duyệt", variant: "success" }
    case "REJECTED":
      return { label: "Từ chối", variant: "danger" }
    default:
      return { label: "Chờ duyệt", variant: "warning" }
  }
}

function isPendingStatus(status) {
  const normalized = String(status || "").toUpperCase()
  return normalized === "SUBMITTED" || normalized === "PENDING"
}

function clampScore(value, max) {
  return Math.min(max, Math.max(0, Number(value) || 0))
}

export function AdminCapstones() {
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [statusFilter, setStatusFilter] = useState("PENDING")
  const [searchQuery, setSearchQuery] = useState("")

  // Modal chấm & duyệt đồ án
  const [activeSubmission, setActiveSubmission] = useState(null)
  const [evaluating, setEvaluating] = useState(false)
  const [modalError, setModalError] = useState("")
  const [rubricForm, setRubricForm] = useState({
    rubricReconScore: 16,
    rubricExploitScore: 28,
    rubricRemediationScore: 24,
    rubricReportScore: 12,
    feedback: "",
  })

  const fetchSubmissionsByFilter = useCallback(async (filterKey) => {
    const res =
      filterKey === "PENDING"
        ? await adminService.getPendingCapstones()
        : await adminService.getCapstoneSubmissions(filterKey === "ALL" ? undefined : filterKey)

    if (res.success) {
      const items = Array.isArray(res.data) ? res.data : res.data?.content || []
      return { items, error: "" }
    }
    return { items: null, error: res.error || "Không thể tải danh sách đồ án Capstone." }
  }, [])

  const loadSubmissions = useCallback(
    async (filterKey = statusFilter) => {
      setLoading(true)
      setLoadError("")
      try {
        const { items, error } = await fetchSubmissionsByFilter(filterKey)
        if (items !== null) {
          setSubmissions(items)
        } else {
          setSubmissions([])
          setLoadError(error)
          useNotificationStore.getState().error("Không thể tải danh sách đồ án", error)
        }
      } catch (err) {
        const message = err?.message || "Đã xảy ra lỗi khi tải danh sách đồ án Capstone."
        setSubmissions([])
        setLoadError(message)
        useNotificationStore.getState().error("Không thể tải danh sách đồ án", message)
      } finally {
        setLoading(false)
      }
    },
    [fetchSubmissionsByFilter, statusFilter]
  )

  useEffect(() => {
    let ignore = false
    async function init() {
      setLoading(true)
      setLoadError("")
      const { items, error } = await fetchSubmissionsByFilter(statusFilter)
      if (ignore) return
      if (items !== null) {
        setSubmissions(items)
      } else {
        setSubmissions([])
        setLoadError(error)
      }
      setLoading(false)
    }
    init()
    return () => {
      ignore = true
    }
  }, [fetchSubmissionsByFilter, statusFilter])

  const filteredSubmissions = submissions.filter((sub) => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return true
    return (
      String(sub.id ?? "").includes(query) ||
      (sub.username || "").toLowerCase().includes(query) ||
      (sub.userEmail || sub.email || "").toLowerCase().includes(query) ||
      (sub.courseTitle || "").toLowerCase().includes(query) ||
      (sub.courseSlug || "").toLowerCase().includes(query)
    )
  })

  const pendingCount = submissions.filter((s) => isPendingStatus(s.status)).length
  const passedCount = submissions.filter((s) => String(s.status || "").toUpperCase() === "PASSED").length
  const rejectedCount = submissions.filter((s) => String(s.status || "").toUpperCase() === "REJECTED").length

  const calculatedTotalScore =
    Number(rubricForm.rubricReconScore || 0) +
    Number(rubricForm.rubricExploitScore || 0) +
    Number(rubricForm.rubricRemediationScore || 0) +
    Number(rubricForm.rubricReportScore || 0)

  const isPassingScore = calculatedTotalScore >= 80

  const handleOpenEvaluateModal = (submission) => {
    setModalError("")
    setActiveSubmission(submission)
    setRubricForm({
      rubricReconScore: submission.rubricReconScore ?? 16,
      rubricExploitScore: submission.rubricExploitScore ?? 28,
      rubricRemediationScore: submission.rubricRemediationScore ?? 24,
      rubricReportScore: submission.rubricReportScore ?? 12,
      feedback: submission.feedback || "",
    })
  }

  const handleCloseModal = () => {
    if (evaluating) return
    setModalError("")
    setActiveSubmission(null)
  }

  const handleInsertFeedbackTemplate = () => {
    const template = isPassingScore
      ? `Hồ sơ đồ án đạt chuẩn Rubric NIST NICE (${calculatedTotalScore}/100 điểm). Phân tích bề mặt tấn công đầy đủ, bằng chứng khai thác có kiểm soát và đề xuất bản vá khả thi.`
      : `Hồ sơ hiện đạt ${calculatedTotalScore}/100 điểm (yêu cầu tối thiểu 80/100). Vui lòng bổ sung chi tiết phân tích nguyên nhân gốc rễ và bằng chứng kiểm thử hồi quy sau khi vá lỗi.`
    setRubricForm((prev) => ({ ...prev, feedback: template }))
  }

  const handleSubmitEvaluation = async (e) => {
    e.preventDefault()
    if (!activeSubmission?.id) return

    setModalError("")
    const payload = {
      rubricReconScore: clampScore(rubricForm.rubricReconScore, 20),
      rubricExploitScore: clampScore(rubricForm.rubricExploitScore, 35),
      rubricRemediationScore: clampScore(rubricForm.rubricRemediationScore, 30),
      rubricReportScore: clampScore(rubricForm.rubricReportScore, 15),
      feedback:
        rubricForm.feedback.trim() ||
        (isPassingScore
          ? `Đạt chuẩn NIST NICE (${calculatedTotalScore}/100 điểm).`
          : `Chưa đạt ngưỡng chuẩn (${calculatedTotalScore}/100 điểm). Cần bổ sung tài liệu khắc phục.`),
    }

    setEvaluating(true)
    try {
      const res = await adminService.evaluateCapstone(activeSubmission.id, payload)
      if (!res.success) {
        const message = res.error || "Không thể gửi kết quả chấm điểm đồ án."
        setModalError(message)
        useNotificationStore.getState().error("Thẩm định đồ án thất bại", message)
        return
      }

      const evaluated = res.data || {}
      const finalScore = evaluated.totalScore ?? calculatedTotalScore
      const finalStatus = evaluated.status || (isPassingScore ? "PASSED" : "REJECTED")

      useNotificationStore.getState().success(
        "Đã ghi nhận thẩm định NIST Rubric",
        `Hồ sơ #${evaluated.id ?? activeSubmission.id} đạt ${finalScore}/100 điểm (${
          finalStatus === "PASSED" ? "ĐÃ DUYỆT" : "TỪ CHỐI"
        }).`
      )
      setActiveSubmission(null)
      setModalError("")
      await loadSubmissions(statusFilter)
    } catch (err) {
      const message = err?.message || "Đã xảy ra lỗi khi gửi kết quả chấm điểm."
      setModalError(message)
      useNotificationStore.getState().error("Thẩm định đồ án thất bại", message)
    } finally {
      setEvaluating(false)
    }
  }

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Thẩm định Đồ án Capstone"
        subtitle="Xem danh sách đồ án Capstone học viên đã nộp, kiểm tra báo cáo và chấm điểm theo 4 tiêu chí NIST NICE Rubric"
        statusLabel={loadError ? "LỖI ĐỒNG BỘ MÁY CHỦ" : "DỮ LIỆU ĐỒNG BỘ TỪ MÁY CHỦ"}
        statusTone={loadError ? "degraded" : "operational"}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadSubmissions(statusFilter)}
            isLoading={loading}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Làm mới
          </Button>
        }
      />

      {/* Thẻ tóm tắt trạng thái */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card variant="flat" className="p-4 bg-[#FFFFFF] dark:bg-[#121722] border-[#E5E2DC] dark:border-white/[0.08]">
          <div className="text-[11px] font-mono-tech uppercase text-[#64748B] dark:text-[#94A3B8]">
            Hồ sơ trong danh sách
          </div>
          <div className="mt-1 text-2xl font-bold font-mono-tech text-[#0F172A] dark:text-[#F1F5F9]">
            {submissions.length}
          </div>
        </Card>
        <Card variant="flat" className="p-4 bg-[#FFFFFF] dark:bg-[#121722] border-[#E5E2DC] dark:border-white/[0.08]">
          <div className="text-[11px] font-mono-tech uppercase text-[#64748B] dark:text-[#94A3B8]">
            Đang chờ duyệt
          </div>
          <div className="mt-1 text-2xl font-bold font-mono-tech text-amber-700 dark:text-amber-400">
            {pendingCount}
          </div>
        </Card>
        <Card variant="flat" className="p-4 bg-[#FFFFFF] dark:bg-[#121722] border-[#E5E2DC] dark:border-white/[0.08]">
          <div className="text-[11px] font-mono-tech uppercase text-[#64748B] dark:text-[#94A3B8]">
            Đã duyệt (&ge; 80 điểm)
          </div>
          <div className="mt-1 text-2xl font-bold font-mono-tech text-emerald-700 dark:text-emerald-400">
            {passedCount}
          </div>
        </Card>
        <Card variant="flat" className="p-4 bg-[#FFFFFF] dark:bg-[#121722] border-[#E5E2DC] dark:border-white/[0.08]">
          <div className="text-[11px] font-mono-tech uppercase text-[#64748B] dark:text-[#94A3B8]">
            Từ chối / Bổ sung
          </div>
          <div className="mt-1 text-2xl font-bold font-mono-tech text-rose-600 dark:text-rose-400">
            {rejectedCount}
          </div>
        </Card>
      </div>

      {/* Tab trạng thái & Tìm kiếm */}
      <Card variant="flat" className="p-4 bg-[#FFFFFF] dark:bg-[#121722] border-[#E5E2DC] dark:border-white/[0.08]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div role="tablist" aria-label="Lọc đồ án Capstone theo trạng thái" className="flex items-center gap-1.5 flex-wrap">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.key
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab.key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer border ${
                    active
                      ? "bg-[#1D4ED8] text-white border-[#1D4ED8] dark:bg-[#3B82F6] dark:border-[#3B82F6] font-semibold"
                      : "bg-[#F3F1EC] dark:bg-[#161C2A] text-[#475569] dark:text-[#94A3B8] border-[#E5E2DC] dark:border-white/[0.08] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          <div className="relative flex-1 md:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" aria-hidden="true" />
            <input
              id="admin-capstone-search"
              name="capstoneSearch"
              type="text"
              aria-label="Tìm kiếm theo mã hồ sơ, học viên, email hoặc khóa học"
              placeholder="Tìm mã hồ sơ, học viên, email, khóa học..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl text-xs bg-[#F3F1EC] dark:bg-[#161C2A] border border-[#E5E2DC] dark:border-white/[0.08] text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#1D4ED8] dark:focus:border-[#3B82F6]"
            />
          </div>
        </div>
      </Card>

      {/* Thông báo lỗi tải dữ liệu (nếu có) */}
      {loadError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-4 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-xs text-rose-800 dark:text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold">Không thể tải danh sách đồ án Capstone</p>
            <p>{loadError}</p>
          </div>
        </div>
      )}

      {/* Bảng danh sách đồ án Capstone */}
      <Card variant="flat" padding="none" className="bg-[#FFFFFF] dark:bg-[#121722] border-[#E5E2DC] dark:border-white/[0.08]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#F3F1EC] dark:bg-[#161C2A] border-b border-[#E5E2DC] dark:border-white/[0.08] text-[#475569] dark:text-[#94A3B8] font-mono-tech text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4">Học viên & Thời gian nộp</th>
                <th className="py-3 px-4">Khóa học</th>
                <th className="py-3 px-4">Bài nộp & Báo cáo</th>
                <th className="py-3 px-4">Điểm Rubric</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEDE7] dark:divide-white/[0.06]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#64748B] dark:text-[#94A3B8]">
                    Đang tải danh sách đồ án Capstone...
                  </td>
                </tr>
              ) : filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#64748B] dark:text-[#94A3B8]">
                    Không có hồ sơ đồ án Capstone nào phù hợp với bộ lọc hiện tại.
                  </td>
                </tr>
              ) : (
                filteredSubmissions.map((sub) => {
                  const meta = getCapstoneStatusMeta(sub.status)
                  const displayEmail = sub.userEmail || sub.email
                  return (
                    <tr
                      key={sub.id}
                      className="hover:bg-[#FAF9F6] dark:hover:bg-[#161C2A]/60 transition-colors"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tech text-[11px] font-semibold text-[#1D4ED8] dark:text-[#38BDF8]">
                            #{sub.id}
                          </span>
                          <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                            {sub.username || sub.learnerName || `User #${sub.userId ?? "-"}`}
                          </span>
                        </div>
                        {displayEmail && (
                          <div className="flex items-center gap-1 text-[11px] text-[#475569] dark:text-[#94A3B8] mt-0.5">
                            <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>{displayEmail}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1 text-[10px] font-mono-tech text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                          <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{formatDateTime(sub.submittedAt)}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 max-w-[220px]">
                        <div
                          className="font-medium text-[#0F172A] dark:text-[#F1F5F9] truncate"
                          title={sub.courseTitle}
                        >
                          {sub.courseTitle || `Khóa học #${sub.courseId ?? "-"}`}
                        </div>
                        {sub.courseSlug && (
                          <div className="text-[10px] font-mono-tech text-[#64748B] dark:text-[#94A3B8] truncate mt-0.5">
                            {sub.courseSlug}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 max-w-[260px]">
                        {isSafeHttpUrl(sub.solutionUrl) ? (
                          <a
                            href={sub.solutionUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-mono-tech text-[#1D4ED8] dark:text-[#38BDF8] hover:underline"
                          >
                            <span>Mở link bài nộp</span>
                            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                            <FileText className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>Báo cáo trực tiếp</span>
                          </span>
                        )}
                        {sub.reportContent && (
                          <p
                            className="text-[11px] text-[#475569] dark:text-[#94A3B8] line-clamp-2 mt-1"
                            title={sub.reportContent}
                          >
                            {sub.reportContent}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-4 font-mono-tech text-[11px] whitespace-nowrap">
                        <div className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                          {sub.totalScore ?? 0} / 100 điểm
                        </div>
                        <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                          TS:{sub.rubricReconScore ?? 0}/20 &middot; KT:{sub.rubricExploitScore ?? 0}/35 &middot; Vá:
                          {sub.rubricRemediationScore ?? 0}/30 &middot; BC:{sub.rubricReportScore ?? 0}/15
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <Badge variant={meta.variant} size="sm" dot>
                          {meta.label}
                        </Badge>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleOpenEvaluateModal(sub)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium text-[#1D4ED8] dark:text-[#38BDF8] hover:bg-blue-50 dark:hover:bg-blue-500/12 border border-blue-200 dark:border-blue-500/25 transition-colors cursor-pointer"
                        >
                          <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{isPendingStatus(sub.status) ? "Chấm & Duyệt" : "Xem / Chấm lại"}</span>
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ====================================================================
          MODAL: CHẤM ĐIỂM & DUYỆT ĐỒ ÁN CAPSTONE (NIST NICE RUBRIC)
         ==================================================================== */}
      {activeSubmission && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="capstone-evaluate-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
        >
          <div className="w-full max-w-2xl bg-[#FFFFFF] dark:bg-[#121722] rounded-2xl border border-[#E5E2DC] dark:border-white/[0.08] p-6 space-y-4 shadow-xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E5E2DC] dark:border-white/[0.08]">
              <div>
                <h3
                  id="capstone-evaluate-modal-title"
                  className="font-serif-editorial text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]"
                >
                  Thẩm định Đồ án Capstone #{activeSubmission.id}
                </h3>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5">
                  Học viên:{" "}
                  <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                    {activeSubmission.username || activeSubmission.learnerName}
                  </span>
                  {(activeSubmission.userEmail || activeSubmission.email) && (
                    <span> ({activeSubmission.userEmail || activeSubmission.email})</span>
                  )}
                  {" · "}
                  <span>{activeSubmission.courseTitle}</span>
                </p>
              </div>
              <button
                type="button"
                aria-label="Đóng hộp thoại thẩm định đồ án"
                onClick={handleCloseModal}
                disabled={evaluating}
                className="p-1 rounded-lg text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F3F1EC] dark:hover:bg-[#161C2A] cursor-pointer disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmitEvaluation} className="space-y-4 text-xs">
              {/* Nội dung báo cáo & Link bài nộp */}
              <div className="p-3.5 rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#E5E2DC] dark:border-white/[0.08] space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                    Nội dung báo cáo & Link bài nộp
                  </span>
                  {isSafeHttpUrl(activeSubmission.solutionUrl) && (
                    <a
                      href={activeSubmission.solutionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-mono-tech text-[#1D4ED8] dark:text-[#38BDF8] hover:underline"
                    >
                      <span>Mở liên kết bài nộp</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
                <pre className="whitespace-pre-wrap font-sans text-xs text-[#0F172A] dark:text-[#E2E8F0] leading-relaxed max-h-40 overflow-y-auto">
                  {activeSubmission.reportContent || "Học viên không nhập nội dung mô tả bổ sung."}
                </pre>
              </div>

              {/* Thông báo lỗi trong modal (giữ nguyên form khi API lỗi) */}
              {modalError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 p-3 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-rose-800 dark:text-rose-200"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{modalError}</span>
                </div>
              )}

              {/* 4 Tiêu chí Rubric */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5E2DC] dark:border-white/[0.08]">
                  <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                    Bảng điểm NIST NICE Rubric (Ngưỡng duyệt: &ge; 80/100)
                  </span>
                  <Badge variant={isPassingScore ? "success" : "danger"} size="sm" dot>
                    {calculatedTotalScore} / 100 &middot; {isPassingScore ? "Đạt chuẩn (Duyệt)" : "Chưa đạt (Từ chối)"}
                  </Badge>
                </div>

                {RUBRIC_CRITERIA.map((criterion) => (
                  <div
                    key={criterion.key}
                    className="p-3.5 rounded-xl border border-[#E5E2DC] dark:border-white/[0.08] bg-[#FAF9F6] dark:bg-[#0B0E14] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <label
                        htmlFor={criterion.inputId}
                        className="font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                      >
                        {criterion.label}
                      </label>
                      <input
                        id={criterion.inputId}
                        name={criterion.key}
                        type="number"
                        min={0}
                        max={criterion.max}
                        required
                        value={rubricForm[criterion.key]}
                        onChange={(e) =>
                          setRubricForm((prev) => ({
                            ...prev,
                            [criterion.key]: clampScore(e.target.value, criterion.max),
                          }))
                        }
                        className="w-20 px-2.5 py-1 rounded-lg text-right font-mono-tech font-semibold bg-[#FFFFFF] dark:bg-[#121722] border border-[#E5E2DC] dark:border-white/[0.08] text-[#0F172A] dark:text-[#F1F5F9]"
                      />
                    </div>
                    <input
                      id={criterion.rangeId}
                      name={`${criterion.key}Range`}
                      type="range"
                      min={0}
                      max={criterion.max}
                      aria-label={criterion.ariaLabel}
                      value={rubricForm[criterion.key]}
                      onChange={(e) =>
                        setRubricForm((prev) => ({
                          ...prev,
                          [criterion.key]: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-[#1D4ED8] dark:accent-[#3B82F6] cursor-pointer"
                    />
                  </div>
                ))}
              </div>

              {/* Nhận xét thẩm định */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="capstone-feedback-textarea"
                    className="font-medium text-[#0F172A] dark:text-[#F1F5F9]"
                  >
                    Nhận xét của Hội đồng thẩm định
                  </label>
                  <button
                    type="button"
                    onClick={handleInsertFeedbackTemplate}
                    className="text-[11px] font-medium text-[#1D4ED8] dark:text-[#38BDF8] hover:underline cursor-pointer"
                  >
                    Chèn nhận xét chuẩn theo điểm
                  </button>
                </div>
                <textarea
                  id="capstone-feedback-textarea"
                  name="capstoneFeedback"
                  rows={3}
                  value={rubricForm.feedback}
                  onChange={(e) => setRubricForm((prev) => ({ ...prev, feedback: e.target.value }))}
                  placeholder="Ghi nhận điểm mạnh, lỗ hổng cần bổ sung bằng chứng hoặc khuyến nghị phòng thủ..."
                  className="w-full px-3 py-2 rounded-xl bg-[#F3F1EC] dark:bg-[#161C2A] border border-[#E5E2DC] dark:border-white/[0.08] text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#1D4ED8] dark:focus:border-[#3B82F6]"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-[#E5E2DC] dark:border-white/[0.08]">
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={handleCloseModal}
                  disabled={evaluating}
                >
                  Đóng
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  isLoading={evaluating}
                  leftIcon={<ClipboardCheck className="h-3.5 w-3.5" />}
                >
                  Xác nhận thẩm định ({calculatedTotalScore}/100)
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminCapstones
