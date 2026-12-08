import { useState, useEffect, useCallback } from "react"
import { Link } from "react-router-dom"
import {
  AlertTriangle,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  FileText,
  FlaskConical,
  Lightbulb,
  Loader2,
  RotateCcw,
  Search,
  ShieldCheck,
  Target,
} from "lucide-react"
import useAuth from "../../../hooks/useAuth"
import useLearningStore from "../../../stores/useLearningStore"
import useNotificationStore from "../../../stores/useNotificationStore"
import certificationService from "../../../services/certificationService"
import { parseApiError } from "../../../services/api"

export function LessonQuizPanel({ course, lesson, onSwitchTab, onLaunchLab }) {
  const { isAuthenticated } = useAuth()
  const quizResults = useLearningStore((s) => s.quizResults)
  const submitQuizAttempt = useLearningStore((s) => s.submitQuizAttempt)

  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [quizSubmitted, setQuizSubmitted] = useState(false)
  const [isSubmittingQuiz, setIsSubmittingQuiz] = useState(false)
  const [submitError, setSubmitError] = useState("")
  const [lastAttemptResult, setLastAttemptResult] = useState(null)
  const [revealedHintTier, setRevealedHintTier] = useState(0)
  const [serverQuiz, setServerQuiz] = useState({
    loading: false,
    error: null,
    questions: [],
    passingScore: 80,
    latestAttempt: null,
    hasServerQuiz: false,
  })

  const localQuizzes =
    Array.isArray(lesson?.quizzes) && lesson.quizzes.length > 0
      ? lesson.quizzes
      : lesson?.quiz
      ? [lesson.quiz]
      : []

  const hasNumericLessonId =
    typeof lesson?.backendId === "number"
      ? Number.isFinite(lesson.backendId) && lesson.backendId > 0
      : typeof lesson?.backendId === "string" && /^\d+$/.test(lesson.backendId.trim())

  const loadServerQuiz = useCallback(async () => {
    if (!isAuthenticated || !hasNumericLessonId) {
      setServerQuiz({
        loading: false,
        error: null,
        questions: [],
        passingScore: 80,
        latestAttempt: null,
        hasServerQuiz: false,
      })
      return
    }

    setServerQuiz((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const data = await certificationService.getLessonQuiz(lesson.backendId)
      if (Array.isArray(data?.questions) && data.questions.length > 0) {
        setServerQuiz({
          loading: false,
          error: null,
          questions: data.questions,
          passingScore: typeof data.passingScore === "number" ? data.passingScore : 80,
          latestAttempt: data.latestAttempt || null,
          hasServerQuiz: true,
        })
      } else {
        setServerQuiz({
          loading: false,
          error: null,
          questions: [],
          passingScore: 80,
          latestAttempt: null,
          hasServerQuiz: false,
        })
      }
    } catch (err) {
      if (err?.response?.status === 404) {
        setServerQuiz({
          loading: false,
          error: null,
          questions: [],
          passingScore: 80,
          latestAttempt: null,
          hasServerQuiz: false,
        })
      } else {
        setServerQuiz((prev) => ({
          ...prev,
          loading: false,
          error: parseApiError(err, "Không thể tải bộ câu hỏi từ máy chủ. Vui lòng thử lại."),
          hasServerQuiz: false,
        }))
      }
    }
  }, [isAuthenticated, hasNumericLessonId, lesson?.backendId])

  useEffect(() => {
    let active = true
    const run = async () => {
      if (active) await loadServerQuiz()
    }
    run()
    return () => {
      active = false
    }
  }, [loadServerQuiz])

  const quizzes = serverQuiz.hasServerQuiz ? serverQuiz.questions : localQuizzes
  const isPracticeOnly = !isAuthenticated || !serverQuiz.hasServerQuiz
  const passingThreshold = serverQuiz.passingScore || 80
  const savedQuizResult = quizResults?.[`${course.id}:${lesson.id}`] || null
  const displayAttempt = serverQuiz.hasServerQuiz
    ? lastAttemptResult ||
      serverQuiz.latestAttempt ||
      (!savedQuizResult?.practiceOnly ? savedQuizResult : null)
    : lastAttemptResult || (savedQuizResult?.practiceOnly ? savedQuizResult : null)
  const answeredCount = Object.keys(selectedAnswers).length

  const handleSelectOption = (qIdx, optIdx) => {
    if (quizSubmitted || isSubmittingQuiz) return
    setSubmitError("")
    setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
  }

  const handleQuizSubmit = async () => {
    if (quizzes.length === 0 || answeredCount < quizzes.length || isSubmittingQuiz) return
    setIsSubmittingQuiz(true)
    setSubmitError("")
    try {
      const useServerMode = isAuthenticated && serverQuiz.hasServerQuiz
      const answersPayload = useServerMode
        ? quizzes.map((q, idx) => ({
            questionId: q.id,
            selectedOption: selectedAnswers[idx],
          }))
        : quizzes.map((q, idx) => ({
            selectedOption: selectedAnswers[idx],
            correctOption: q.correct,
          }))

      const res = await submitQuizAttempt(course.id, lesson, answersPayload, {
        localPracticeOnly: !useServerMode,
      })

      if (useServerMode && (!res || res.success === false)) {
        const msg = res?.error || "Không thể chấm điểm trên máy chủ. Vui lòng thử lại."
        setSubmitError(msg)
        useNotificationStore.getState().error("Nộp bài Quiz thất bại", msg)
        return
      }

      setLastAttemptResult(res)
      setQuizSubmitted(true)

      const scoreNow = res?.lastScore ?? 0
      const practiceSuffix = useServerMode
        ? ""
        : " (Luyện tập cục bộ — không tính điều kiện cấp chứng chỉ)"

      if (scoreNow >= passingThreshold) {
        useNotificationStore
          .getState()
          .success(
            "Đạt chuẩn bài kiểm tra!",
            `Điểm lần này: ${scoreNow}/100 (${res.correctCount}/${res.totalQuestions} câu đúng) · Điểm cao nhất: ${res.bestScore}/100${practiceSuffix}`
          )
      } else {
        useNotificationStore
          .getState()
          .warning(
            `Chưa đạt ngưỡng ${passingThreshold}/100`,
            `Điểm lần này: ${scoreNow}/100. Điểm cao nhất: ${res?.bestScore ?? 0}/100. Hãy ôn lại và làm lại quiz!${practiceSuffix}`
          )
      }
    } finally {
      setIsSubmittingQuiz(false)
    }
  }

  const handleResetQuiz = () => {
    setSelectedAnswers({})
    setQuizSubmitted(false)
    setSubmitError("")
    setLastAttemptResult(null)
    setRevealedHintTier(0)
  }

  // 1. Loading Skeleton State
  if (serverQuiz.loading) {
    return (
      <div
        aria-busy="true"
        aria-label="Đang tải bộ câu hỏi kiểm tra"
        className="p-5 rounded-xl bg-t-surface border border-t-border space-y-4 animate-pulse"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="h-5 w-56 rounded bg-t-surface-2" />
          <div className="h-6 w-32 rounded bg-t-surface-2" />
        </div>
        <div className="h-32 rounded-xl bg-t-surface-2" />
        <div className="h-32 rounded-xl bg-t-surface-2" />
      </div>
    )
  }

  // 2. Error State + Retry
  if (serverQuiz.error) {
    return (
      <div
        role="alert"
        className="p-6 rounded-xl bg-t-crit-bg border border-t-crit/25 space-y-3 text-xs"
      >
        <div className="flex items-center gap-2 font-mono-tech font-semibold text-t-crit">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Không thể tải bài kiểm tra từ máy chủ</span>
        </div>
        <p className="text-t-text leading-relaxed">{serverQuiz.error}</p>
        <button
          type="button"
          onClick={loadServerQuiz}
          className="px-3.5 py-2 rounded-lg bg-t-surface border border-t-border hover:border-t-accent text-t-text font-semibold inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-t-accent"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Thử lại</span>
        </button>
      </div>
    )
  }

  // 3. Empty State + CTA
  if (quizzes.length === 0) {
    return (
      <div className="p-8 text-center bg-t-surface rounded-xl border border-t-border space-y-4">
        <FileText className="w-8 h-8 text-t-text-3 mx-auto" />
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-t-text">
            Chưa có câu hỏi kiểm tra cho bài học này
          </h3>
          <p className="text-xs text-t-text-3 max-w-md mx-auto leading-relaxed">
            Bạn có thể ôn tập lý thuyết, trải nghiệm mô phỏng cơ chế hoặc thực hành trực tiếp trên thao trường Sandbox.
          </p>
        </div>
        <div className="flex items-center justify-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => onSwitchTab?.("theory")}
            className="px-3.5 py-2 rounded-lg bg-t-surface-2 hover:bg-t-hover text-t-text text-xs font-semibold border border-t-border cursor-pointer"
          >
            Xem Lý thuyết
          </button>
          <button
            type="button"
            onClick={() => onSwitchTab?.("diagram")}
            className="px-3.5 py-2 rounded-lg bg-t-accent hover:bg-t-accent-hover text-white text-xs font-semibold cursor-pointer"
          >
            Mở Mô phỏng Cơ chế
          </button>
        </div>
      </div>
    )
  }

  // 4. Loaded / Submitting State
  return (
    <div className="p-5 rounded-xl bg-t-surface border border-t-border space-y-5">
      {/* Quiz Mode Banner */}
      {isPracticeOnly ? (
        <div className="p-3.5 rounded-lg bg-t-warn-bg border border-t-warn/25 text-xs text-t-warn flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-start gap-2 min-w-0">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <span className="font-semibold">
                Luyện tập cục bộ (không tính điều kiện cấp chứng chỉ):
              </span>{" "}
              {!isAuthenticated
                ? "Bạn đang ở chế độ khách. Đăng nhập để làm bài và chấm điểm chính thức trên máy chủ."
                : "Bài học này chưa có bộ câu hỏi chấm điểm trên máy chủ, nên đang chạy ở chế độ luyện tập cục bộ."}
            </div>
          </div>
          {!isAuthenticated && (
            <Link
              to="/login"
              className="px-3 py-1.5 rounded-lg bg-t-surface border border-t-warn/30 text-t-text font-semibold text-[11px] whitespace-nowrap shrink-0 hover:bg-t-hover transition-colors self-start sm:self-center"
            >
              Đăng nhập ngay
            </Link>
          )}
        </div>
      ) : (
        <div className="p-3 rounded-lg bg-t-accent-bg border border-t-accent/25 text-xs text-t-accent flex items-center gap-2 font-mono-tech">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Chấm điểm chính thức trên máy chủ CyberPath</span>
        </div>
      )}

      {/* Quiz Header & Best Score */}
      <div className="flex items-center justify-between gap-3 flex-wrap pb-3 border-b border-t-border">
        <div className="space-y-0.5">
          <span className="text-xs font-mono-tech font-semibold text-t-accent uppercase tracking-wider flex items-center gap-1.5">
            <FileText className="w-4 h-4 shrink-0" />
            <span>Thẩm định kiến thức chuyên môn</span>
          </span>
          <p className="text-[11px] font-mono-tech text-t-text-3">
            {quizzes.length} câu hỏi · Ngưỡng đạt: &gt;= {passingThreshold}/100 · Làm lại lấy điểm cao nhất
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {displayAttempt && typeof displayAttempt.bestScore === "number" ? (
            <>
              <span
                className={`text-xs font-mono-tech font-semibold px-2.5 py-1 rounded-md border ${
                  displayAttempt.bestScore >= passingThreshold
                    ? "bg-t-ok-bg text-t-ok border-t-ok/25"
                    : "bg-t-crit-bg text-t-crit border-t-crit/25"
                }`}
              >
                Điểm cao nhất: {displayAttempt.bestScore}/100 ·{" "}
                {displayAttempt.bestScore >= passingThreshold ? "Đạt" : "Chưa đạt"}
                {isPracticeOnly ? " (Luyện tập)" : ""}
              </span>
              {typeof displayAttempt.attemptCount === "number" && (
                <span className="text-[11px] font-mono-tech text-t-text-3">
                  ({displayAttempt.attemptCount} lần làm)
                </span>
              )}
            </>
          ) : (
            <span className="text-xs font-mono-tech text-t-warn font-semibold flex items-center gap-1">
              <Award className="w-3.5 h-3.5" />
              <span>Chưa làm bài kiểm tra</span>
            </span>
          )}
        </div>
      </div>

      {/* Multi-Question List */}
      <div className="space-y-5">
        {quizzes.map((q, qIdx) => {
          const selectedIdx = selectedAnswers[qIdx]
          const serverResultItem =
            quizSubmitted && serverQuiz.hasServerQuiz && Array.isArray(lastAttemptResult?.results)
              ? lastAttemptResult.results.find((r) => r.questionId === q.id) ||
                lastAttemptResult.results[qIdx]
              : null
          const correctOptionIdx = serverQuiz.hasServerQuiz
            ? serverResultItem?.correctOption
            : q.correct
          const isQuestionCorrect = serverQuiz.hasServerQuiz
            ? Boolean(serverResultItem?.correct)
            : selectedIdx === q.correct
          const explanationText = serverQuiz.hasServerQuiz
            ? serverResultItem?.explanation
            : q.explanation

          return (
            <div
              key={q.id || qIdx}
              className="p-4 rounded-xl bg-t-bg border border-t-border space-y-3"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-mono-tech">
                <span className="font-semibold text-t-accent">
                  Câu {qIdx + 1} / {quizzes.length}
                </span>
                {quizSubmitted && (
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      isQuestionCorrect
                        ? "bg-t-ok-bg text-t-ok border-t-ok/25"
                        : "bg-t-crit-bg text-t-crit border-t-crit/25"
                    }`}
                  >
                    {isQuestionCorrect ? "ĐÚNG" : "SAI"}
                  </span>
                )}
              </div>

              <h3 className="font-serif-editorial text-base sm:text-lg font-medium text-t-text leading-relaxed break-words">
                {q.question}
              </h3>

              <div className="space-y-2 pt-1">
                {q.options.map((opt, optIdx) => {
                  const isSelected = selectedIdx === optIdx
                  const isCorrect = optIdx === correctOptionIdx

                  let style =
                    "bg-t-surface hover:bg-t-hover border-t-border text-t-text"

                  if (!quizSubmitted && isSelected) {
                    style =
                      "bg-t-accent-bg border-t-accent text-t-accent font-semibold ring-1 ring-t-accent/30"
                  } else if (quizSubmitted) {
                    if (isCorrect) {
                      style = "bg-t-ok-bg border-t-ok text-t-ok font-semibold"
                    } else if (isSelected) {
                      style = "bg-t-crit-bg border-t-crit text-t-crit"
                    } else {
                      style =
                        "bg-t-surface-2 border-t-border text-t-text-3 opacity-70"
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      aria-pressed={isSelected}
                      disabled={quizSubmitted || isSubmittingQuiz}
                      onClick={() => handleSelectOption(qIdx, optIdx)}
                      className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition-colors flex items-start gap-3 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-t-accent ${style}`}
                    >
                      <span
                        className={`font-mono-tech text-xs font-bold px-2 py-0.5 rounded border shrink-0 ${
                          !quizSubmitted && isSelected
                            ? "bg-t-accent text-white border-t-accent"
                            : "bg-t-surface border-t-border text-t-text-3"
                        }`}
                      >
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span className="flex-1 leading-relaxed break-words min-w-0">
                        {opt}
                      </span>
                    </button>
                  )
                })}
              </div>

              {quizSubmitted && explanationText && (
                <div className="p-3 rounded-lg bg-t-surface border border-t-border text-xs text-t-text leading-relaxed font-sans">
                  <strong className="font-mono-tech text-[11px] uppercase tracking-wide text-t-accent mr-1.5">
                    Giải thích:
                  </strong>
                  {explanationText}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Inline Submit Error */}
      {submitError && (
        <div
          role="alert"
          className="p-3 rounded-lg bg-t-crit-bg border border-t-crit/25 text-xs text-t-crit flex items-center justify-between gap-3 flex-wrap"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{submitError}</span>
          </div>
          <button
            type="button"
            onClick={handleQuizSubmit}
            disabled={isSubmittingQuiz}
            className="px-3 py-1 rounded-md bg-t-surface border border-t-border text-t-text font-semibold cursor-pointer hover:border-t-accent"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* Submit Bar */}
      {!quizSubmitted && (
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-t-border">
          <span className="text-xs font-mono-tech text-t-text-3">
            Đã chọn: <strong>{answeredCount}/{quizzes.length}</strong> câu hỏi
          </span>
          <button
            type="button"
            disabled={answeredCount < quizzes.length || isSubmittingQuiz}
            onClick={handleQuizSubmit}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-t-accent hover:bg-t-accent-hover disabled:opacity-45 text-white font-semibold text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-t-accent"
          >
            {isSubmittingQuiz ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang chấm điểm...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Nộp bài kiểm tra ({answeredCount}/{quizzes.length})</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Progressive Hint Tiers */}
      <div className="pt-3 border-t border-t-border space-y-2.5">
        <div className="flex items-center justify-between text-xs font-mono-tech flex-wrap gap-2">
          <span className="text-t-text-3 flex items-center gap-1.5">
            <Lightbulb className="w-3.5 h-3.5 text-t-warn" />
            <span>Gợi ý phân tích theo từng mức:</span>
          </span>
          <div className="flex gap-1.5 flex-wrap">
            {[1, 2, 3].map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() =>
                  setRevealedHintTier(revealedHintTier === tier ? tier - 1 : tier)
                }
                className={`px-2.5 py-1 rounded-md text-[11px] font-mono-tech transition-colors cursor-pointer border whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-t-accent ${
                  revealedHintTier >= tier
                    ? "bg-t-warn-bg border-t-warn/30 text-t-warn font-semibold"
                    : "bg-t-surface-2 border-t-border text-t-text-3 hover:text-t-text"
                }`}
              >
                Mức {tier}{" "}
                {tier === 1 ? "(Khái niệm)" : tier === 2 ? "(Cú pháp)" : "(Phương pháp)"}
              </button>
            ))}
          </div>
        </div>

        {revealedHintTier >= 1 && (
          <div className="p-3 rounded-lg bg-t-bg border border-t-warn/25 text-xs space-y-1 font-sans">
            <div className="font-mono-tech font-semibold text-t-warn flex items-center gap-1.5 text-[11px]">
              <Lightbulb className="w-3.5 h-3.5" />
              <span>GỢI Ý MỨC 1: KHÁI NIỆM CỐT LÕI</span>
            </div>
            <p className="text-t-text-3">
              {lesson?.quiz?.hints?.[0]?.text ||
                "Xem lại bản chất cơ chế xử lý dữ liệu đầu vào và ranh giới tin cậy của trình duyệt hoặc máy chủ."}
            </p>
          </div>
        )}

        {revealedHintTier >= 2 && (
          <div className="p-3 rounded-lg bg-t-bg border border-t-accent/25 text-xs space-y-1 font-sans">
            <div className="font-mono-tech font-semibold text-t-accent flex items-center gap-1.5 text-[11px]">
              <Search className="w-3.5 h-3.5" />
              <span>GỢI Ý MỨC 2: KỸ THUẬT &amp; CÚ PHÁP</span>
            </div>
            <p className="text-t-text-3">
              {lesson?.quiz?.hints?.[1]?.text ||
                "Đối chiếu các tham số, cờ giao thức hoặc hàm xử lý được minh họa trong phần Mã nguồn & Bản vá."}
            </p>
          </div>
        )}

        {revealedHintTier >= 3 && (
          <div className="p-3 rounded-lg bg-t-bg border border-t-ok/25 text-xs space-y-1 font-sans">
            <div className="font-mono-tech font-semibold text-t-ok flex items-center gap-1.5 text-[11px]">
              <Target className="w-3.5 h-3.5" />
              <span>GỢI Ý MỨC 3: NGUYÊN LÝ PHÒNG THỦ</span>
            </div>
            <p className="text-t-text-3">
              {lesson?.quiz?.hints?.[2]?.text ||
                "Áp dụng nguyên lý đặc quyền tối thiểu, tách biệt dữ liệu với mã lệnh và kiểm soát chặt chẽ đầu vào ở phía máy chủ."}
            </p>
          </div>
        )}
      </div>

      {/* Result Feedback Card */}
      {quizSubmitted && lastAttemptResult && (
        <div className="mt-4 p-4 rounded-xl bg-t-bg border border-t-border text-xs space-y-3">
          <div className="flex items-center justify-between font-mono-tech pb-2.5 border-b border-t-border flex-wrap gap-2">
            <div className="flex items-center gap-2 font-semibold">
              {lastAttemptResult.lastScore >= passingThreshold ? (
                <>
                  <Check className="w-4 h-4 text-t-ok shrink-0" />
                  <span className="text-t-ok">
                    ĐẠT CHUẨN: {lastAttemptResult.lastScore}/100 ({lastAttemptResult.correctCount}/{lastAttemptResult.totalQuestions} câu đúng)
                  </span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-t-crit shrink-0" />
                  <span className="text-t-crit">
                    CHƯA ĐẠT: {lastAttemptResult.lastScore}/100 ({lastAttemptResult.correctCount}/{lastAttemptResult.totalQuestions} câu đúng · Cần &gt;= {passingThreshold}/100)
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold border bg-t-accent-bg text-t-accent border-t-accent/25">
                CAO NHẤT: {lastAttemptResult.bestScore}/100
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                  lastAttemptResult.bestScore >= passingThreshold
                    ? "bg-t-ok-bg text-t-ok border-t-ok/25"
                    : "bg-t-crit-bg text-t-crit border-t-crit/25"
                }`}
              >
                {lastAttemptResult.bestScore >= passingThreshold
                  ? `ĐẠT (>= ${passingThreshold})`
                  : `CHƯA ĐẠT (< ${passingThreshold})`}
              </span>
            </div>
          </div>

          {lastAttemptResult.lastScore < passingThreshold && (
            <div className="p-3.5 rounded-xl bg-t-warn-bg border border-t-warn/25 space-y-2">
              <div className="flex items-center gap-2 font-mono-tech font-semibold text-t-warn text-[11px]">
                <BookOpen className="w-4 h-4" />
                <span>ÔN TẬP TRỌNG TÂM ĐỂ NÂNG ĐIỂM &gt;= {passingThreshold}/100</span>
              </div>
              <p className="text-[11px] leading-relaxed text-t-warn font-sans">
                Điểm lần này là <strong>{lastAttemptResult.lastScore}/100</strong>. Hãy xem lại giải thích từng câu ở trên hoặc đối chiếu phần lý thuyết, mô phỏng và bản vá của bài <strong>{lesson.title}</strong> rồi làm lại:
              </p>
              <div className="flex flex-wrap gap-2 pt-1 font-mono-tech text-[11px]">
                <button
                  type="button"
                  onClick={() => onSwitchTab?.("theory")}
                  className="px-3 py-1.5 rounded-lg bg-t-surface border border-t-border text-t-text hover:border-t-accent transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5 text-t-accent" />
                  <span>Ôn lại Lý thuyết</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSwitchTab?.("diagram")}
                  className="px-3 py-1.5 rounded-lg bg-t-surface border border-t-border text-t-text hover:border-t-accent transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <FlaskConical className="w-3.5 h-3.5 text-t-accent" />
                  <span>Xem Mô phỏng</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSwitchTab?.("code")}
                  className="px-3 py-1.5 rounded-lg bg-t-surface border border-t-border text-t-text hover:border-t-accent transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-t-ok" />
                  <span>Xem Bản vá</span>
                </button>
              </div>
            </div>
          )}

          <div className="p-2.5 rounded-lg bg-t-surface border border-t-border flex items-center justify-between text-[11px] font-mono-tech flex-wrap gap-2">
            {lesson.mitre && (
              <span className="text-t-warn">
                MITRE: <strong>{lesson.mitre}</strong>
              </span>
            )}
            {lesson.cve && <span className="text-t-accent">{lesson.cve}</span>}
            {onLaunchLab && (
              <button
                type="button"
                onClick={onLaunchLab}
                className="px-2.5 py-1 rounded bg-t-accent-bg text-t-accent border border-t-accent/25 hover:bg-t-hover transition-colors cursor-pointer"
              >
                Thực hành trong Sandbox →
              </button>
            )}
          </div>

          <div className="pt-1 flex items-center justify-between gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleResetQuiz}
              className="px-4 py-2 rounded-lg bg-t-accent hover:bg-t-accent-hover text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-t-accent"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Làm lại quiz (lấy điểm cao nhất)</span>
            </button>
            <span className="text-[11px] font-mono-tech text-t-text-3">
              Cần đạt trung bình cả khóa &gt;= 95/100 để đủ điều kiện chứng chỉ
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

export default LessonQuizPanel
