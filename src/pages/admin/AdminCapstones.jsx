import { useState, useEffect, useCallback, useRef } from "react"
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
import { parseApiError } from "../../services/api"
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
  if (Number.isNaN(date.getTime())) return "Không rõ thời gian"
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)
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

const INITIAL_RUBRIC_FORM = {
  rubricReconScore: 16,
  rubricExploitScore: 28,
  rubricRemediationScore: 24,
  rubricReportScore: 12,
  feedback: "",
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
  const [rubricForm, setRubricForm] = useState(INITIAL_RUBRIC_FORM)

  const modalCloseBtnRef = useRef(null)
  const previousFocusRef = useRef(null)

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
        const message = parseApiError(err, "Đã xảy ra lỗi khi tải danh sách đồ án Capstone.")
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

  const handleCloseModal = useCallback(() => {
    if (evaluating) return
    setModalError("")
    setActiveSubmission(null)
    setRubricForm(INITIAL_RUBRIC_FORM)
  }, [evaluating])

  useEffect(() => {
    if (!activeSubmission) return
    previousFocusRef.current = document.activeElement
    const timer = window.setTimeout(() => {
      modalCloseBtnRef.current?.focus()
    }, 0)

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        handleCloseModal()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("keydown", onKeyDown)
      const prev = previousFocusRef.current
      if (prev && typeof prev.focus === "function") {
        prev.focus()
      }
    }
  }, [activeSubmission, handleCloseModal])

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
      const message = parseApiError(err, "Đã xảy ra lỗi khi gửi kết quả chấm điểm.")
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
        <Card variant="flat" className="p-4 bg-t-surface border-t-border">
          <div className="text-[11px] font-mono-tech uppercase text-t-text-3">
            Hồ sơ trong danh sách
          </div>
          <div className="mt-1 text-2xl font-bold font-mono-tech text-t-text">
            {submissions.length}
          </div>
        </Card>
        <Card variant="flat" className="p-4 bg-t-surface border-t-border">
          <div className="text-[11px] font-mono-tech uppercase text-t-text-3">
            Đang chờ duyệt
          </div>
          <div className="mt-1 text-2xl font-bold font-mono-tech text-t-warn">
            {pendingCount}
          </div>
        </Card>
        <Card variant="flat" className="p-4 bg-t-surface border-t-border">
          <div className="text-[11px] font-mono-tech uppercase text-t-text-3">
            Đã duyệt (&ge; 80 điểm)
          </div>
          <div className="mt-1 text-2xl font-bold font-mono-tech text-t-ok">
            {passedCount}
          </div>
        </Card>
        <Card variant="flat" className="p-4 bg-t-surface border-t-border">
          <div className="text-[11px] font-mono-tech uppercase text-t-text-3">
            Từ chối / Bổ sung
          </div>
          <div className="mt-1 text-2xl font-bold font-mono-tech text-t-crit">
            {rejectedCount}
          </div>
        </Card>
      </div>

      {/* Tab trạng thái & Tìm kiếm */}
      <Card variant="flat" className="p-4 bg-t-surface border-t-border">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div role="tablist" aria-label="Lọc đồ án Capstone theo trạng thái" className="flex items-center gap-1.5 flex-wrap">
            {STATUS_TABS.map((tab, idx) => {
              const active = statusFilter === tab.key
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab.key)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight") {
                      e.preventDefault()
                      setStatusFilter(STATUS_TABS[(idx + 1) % STATUS_TABS.length].key)
                    } else if (e.key === "ArrowLeft") {
                      e.preventDefault()
                      setStatusFilter(STATUS_TABS[(idx - 1 + STATUS_TABS.length) % STATUS_TABS.length].key)
                    }
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-t-accent ${
                    active
                      ? "bg-t-accent text-white border-t-accent font-semibold"
                      : "bg-t-surface-2 text-t-text-3 border-t-border hover:text-t-text"
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          <div className="relative flex-1 md:max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-t-text-3" aria-hidden="true" />
            <input
              id="admin-capstone-search"
              name="capstoneSearch"
              type="text"
              aria-label="Tìm kiếm theo mã hồ sơ, học viên, email hoặc khóa học"
              placeholder="Tìm mã hồ sơ, học viên, email, khóa học..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl text-xs bg-t-surface-2 border border-t-border text-t-text placeholder:text-t-text-3 focus:outline-none focus:border-t-accent"
            />
          </div>
        </div>
      </Card>

      {/* Thông báo lỗi tải dữ liệu (nếu có) */}
      {loadError && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-t-crit/25 dark:border-t-crit/30 bg-t-crit-bg text-xs text-t-crit"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-0.5 min-w-0">
              <p className="font-semibold">Không thể tải danh sách đồ án Capstone</p>
              <p className="text-t-text-3">{loadError}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadSubmissions(statusFilter)}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            className="shrink-0"
          >
            Thử lại
          </Button>
        </div>
      )}

      {/* Bảng danh sách đồ án Capstone */}
      <Card variant="flat" padding="none" className="bg-t-surface border-t-border">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="bg-t-surface-2 border-b border-t-border text-t-text-3 font-semibold">
                <th className="py-3 px-4">Học viên & Thời gian nộp</th>
                <th className="py-3 px-4">Khóa học</th>
                <th className="py-3 px-4">Bài nộp & Báo cáo</th>
                <th className="py-3 px-4">Điểm Rubric</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-t-border">
              {loading ? (
                [0, 1, 2].map((idx) => (
                  <tr key={idx} aria-busy="true" className="animate-pulse">
                    <td className="py-3.5 px-4">
                      <div className="h-4 w-36 rounded bg-t-surface-2 mb-1.5" />
                      <div className="h-3 w-44 rounded bg-t-surface-2" />
                    </td>
                    <td className="py-3.5 px-4"><div className="h-4 w-40 rounded bg-t-surface-2" /></td>
                    <td className="py-3.5 px-4"><div className="h-8 w-44 rounded bg-t-surface-2" /></td>
                    <td className="py-3.5 px-4"><div className="h-4 w-24 rounded bg-t-surface-2" /></td>
                    <td className="py-3.5 px-4"><div className="h-5 w-20 rounded bg-t-surface-2" /></td>
                    <td className="py-3.5 px-4 text-right"><div className="h-7 w-24 rounded-lg bg-t-surface-2 ml-auto" /></td>
                  </tr>
                ))
              ) : filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 px-4 text-center">
                    <div className="max-w-md mx-auto space-y-3">
                      <p className="text-xs sm:text-sm text-t-text-3">
                        {loadError
                          ? "Không thể hiển thị danh sách hồ sơ Capstone do lỗi kết nối máy chủ."
                          : "Không có hồ sơ đồ án Capstone nào phù hợp với bộ lọc hiện tại."}
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {loadError ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => loadSubmissions(statusFilter)}
                            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                          >
                            Thử lại
                          </Button>
                        ) : (statusFilter !== "ALL" || searchQuery) ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setStatusFilter("ALL")
                              setSearchQuery("")
                            }}
                          >
                            Xem tất cả hồ sơ
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => loadSubmissions(statusFilter)}
                            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                          >
                            Làm mới danh sách
                          </Button>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredSubmissions.map((sub) => {
                  const meta = getCapstoneStatusMeta(sub.status)
                  const displayEmail = sub.userEmail || sub.email
                  return (
                    <tr
                      key={sub.id}
                      className="hover:bg-t-hover dark:hover:bg-t-hover/60 transition-colors"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono-tech text-[11px] font-semibold text-t-accent shrink-0">
                            #{sub.id}
                          </span>
                          <span className="font-semibold text-t-text truncate max-w-[180px]">
                            {sub.username || sub.learnerName || `User #${sub.userId ?? "-"}`}
                          </span>
                        </div>
                        {displayEmail && (
                          <div className="flex items-center gap-1 text-[11px] text-t-text-3 mt-0.5">
                            <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>{displayEmail}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1 text-[10px] font-mono-tech text-t-text-3 mt-0.5">
                          <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{formatDateTime(sub.submittedAt)}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 max-w-[220px]">
                        <div
                          className="font-medium text-t-text truncate"
                          title={sub.courseTitle}
                        >
                          {sub.courseTitle || `Khóa học #${sub.courseId ?? "-"}`}
                        </div>
                        {sub.courseSlug && (
                          <div className="text-[10px] font-mono-tech text-t-text-3 truncate mt-0.5">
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
                            className="inline-flex items-center gap-1 text-[11px] font-mono-tech text-t-accent hover:underline"
                          >
                            <span>Mở link bài nộp</span>
                            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-t-text-3">
                            <FileText className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>Báo cáo trực tiếp</span>
                          </span>
                        )}
                        {sub.reportContent && (
                          <p
                            className="text-[11px] text-t-text-3 line-clamp-2 mt-1"
                            title={sub.reportContent}
                          >
                            {sub.reportContent}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-4 font-mono-tech text-[11px] whitespace-nowrap">
                        <div className="font-semibold text-t-text">
                          {sub.totalScore ?? 0} / 100 điểm
                        </div>
                        <div className="text-[10px] text-t-text-3">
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
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium text-t-accent hover:bg-t-accent-bg border border-t-accent/25 transition-colors cursor-pointer"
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
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseModal()
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/75 backdrop-blur-xs"
        >
          <div className="w-full max-w-2xl bg-t-surface rounded-2xl border border-t-border p-6 space-y-4 shadow-xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-t-border">
              <div>
                <h3
                  id="capstone-evaluate-modal-title"
                  className="font-serif-editorial text-lg font-semibold text-t-text"
                >
                  Thẩm định Đồ án Capstone #{activeSubmission.id}
                </h3>
                <p className="text-xs text-t-text-3 mt-0.5">
                  Học viên:{" "}
                  <span className="font-semibold text-t-text">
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
                ref={modalCloseBtnRef}
                type="button"
                aria-label="Đóng hộp thoại thẩm định đồ án"
                onClick={handleCloseModal}
                disabled={evaluating}
                className="p-1 rounded-lg text-t-text-3 hover:text-t-text hover:bg-t-hover cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-t-accent"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmitEvaluation} className="text-xs">
              <fieldset disabled={evaluating} className="space-y-4">
              {/* Nội dung báo cáo & Link bài nộp */}
              <div className="p-3.5 rounded-xl bg-t-bg border border-t-border space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-mono-tech text-[11px] uppercase tracking-wider text-t-text-3">
                    Nội dung báo cáo & Link bài nộp
                  </span>
                  {isSafeHttpUrl(activeSubmission.solutionUrl) && (
                    <a
                      href={activeSubmission.solutionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-mono-tech text-t-accent hover:underline"
                    >
                      <span>Mở liên kết bài nộp</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
                <pre className="whitespace-pre-wrap font-sans text-xs text-t-text leading-relaxed max-h-40 overflow-y-auto">
                  {activeSubmission.reportContent || "Học viên không nhập nội dung mô tả bổ sung."}
                </pre>
              </div>

              {/* Thông báo lỗi trong modal (giữ nguyên form khi API lỗi) */}
              {modalError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 p-3 rounded-xl border border-t-crit/25 dark:border-t-crit/30 bg-t-crit-bg text-t-crit"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{modalError}</span>
                </div>
              )}

              {/* 4 Tiêu chí Rubric */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-t-border">
                  <span className="font-semibold text-t-text">
                    Bảng điểm NIST NICE Rubric (Ngưỡng duyệt: &ge; 80/100)
                  </span>
                  <Badge variant={isPassingScore ? "success" : "danger"} size="sm" dot>
                    {calculatedTotalScore} / 100 &middot; {isPassingScore ? "Đạt chuẩn (Duyệt)" : "Chưa đạt (Từ chối)"}
                  </Badge>
                </div>

                {RUBRIC_CRITERIA.map((criterion) => (
                  <div
                    key={criterion.key}
                    className="p-3.5 rounded-xl border border-t-border bg-t-bg space-y-2"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <label
                        htmlFor={criterion.inputId}
                        className="font-medium text-t-text"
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
                        className="w-20 px-2.5 py-1 rounded-lg text-right font-mono-tech font-semibold bg-t-surface border border-t-border text-t-text"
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
                      className="w-full accent-t-accent cursor-pointer"
                    />
                  </div>
                ))}
              </div>

              {/* Nhận xét thẩm định */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="capstone-feedback-textarea"
                    className="font-medium text-t-text"
                  >
                    Nhận xét của Hội đồng thẩm định
                  </label>
                  <button
                    type="button"
                    onClick={handleInsertFeedbackTemplate}
                    className="text-[11px] font-medium text-t-accent hover:underline cursor-pointer"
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
                  className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text placeholder:text-t-text-3 focus:outline-none focus:border-t-accent"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-t-border">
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
                  disabled={evaluating}
                  isLoading={evaluating}
                  leftIcon={<ClipboardCheck className="h-3.5 w-3.5" />}
                >
                  {evaluating
                    ? "Đang gửi thẩm định..."
                    : `Xác nhận thẩm định (${calculatedTotalScore}/100)`}
                </Button>
              </div>
              </fieldset>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminCapstones
