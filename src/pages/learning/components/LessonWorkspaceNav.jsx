import { useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import { Link } from "react-router-dom"
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Lock,
  BookOpen,
  X,
} from "lucide-react"

function NavListContent({
  course,
  activeLessonId,
  completedList,
  quizResults,
  isLessonUnlocked,
  togglingLessonId,
  onSelectLesson,
  onToggleLesson,
  onCloseMobile,
  closeButtonRef,
  isDrawer = false,
}) {
  const syllabus = Array.isArray(course?.syllabus) ? course.syllabus : []
  const completedCount = completedList.length
  const totalCount = syllabus.length
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  return (
    <div className="flex flex-col h-full bg-t-surface text-t-text">
      {/* Sidebar / Drawer Header */}
      <div className="p-4 border-b border-t-border space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="px-2 py-0.5 rounded text-[11px] font-mono-tech font-semibold bg-t-accent-bg text-t-accent border border-t-accent/25">
            {course.code || "HỌC PHẦN"}
          </span>

          {isDrawer ? (
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onCloseMobile}
              aria-label="Đóng danh sách bài học"
              className="p-1.5 rounded-lg text-t-text-3 hover:text-t-text hover:bg-t-hover transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-t-accent"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <Link
              to="/learning"
              className="inline-flex items-center gap-1 text-[11px] font-mono-tech text-t-text-3 hover:text-t-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-t-accent rounded px-1"
            >
              <ArrowLeft className="w-3 h-3 shrink-0" />
              <span>Danh mục</span>
            </Link>
          )}
        </div>

        <h2 className="font-serif-editorial text-sm sm:text-base font-medium text-t-text leading-snug line-clamp-2 break-words min-w-0">
          {course.title}
        </h2>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono-tech gap-2">
            <span className="text-t-text-3">Tiến độ học phần</span>
            <span className="text-t-accent font-semibold shrink-0">
              {progressPercent}% ({completedCount}/{totalCount})
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-t-surface-2 overflow-hidden">
            <div
              className="h-full bg-t-accent rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Lesson List */}
      <nav
        aria-label="Danh sách bài học trong học phần"
        className="flex-1 overflow-y-auto p-2.5 space-y-1.5"
      >
        {syllabus.length === 0 ? (
          <div className="p-4 text-center text-xs text-t-text-3">
            Học phần đang cập nhật danh sách bài học.
          </div>
        ) : (
          syllabus.map((item, idx) => {
            const isActive = item.id === activeLessonId
            const isDone = completedList.includes(item.id)
            const isUnlocked = isLessonUnlocked(course.id, idx)
            const isToggling = togglingLessonId === item.id
            const quizResult = quizResults?.[`${course.id}:${item.id}`]

            return (
              <div
                key={item.id || idx}
                className={`rounded-xl border p-2.5 transition-colors flex items-start gap-2.5 ${
                  isActive
                    ? "bg-t-selected border-t-accent"
                    : isDone
                    ? "bg-t-ok-bg border-t-ok/25"
                    : isUnlocked
                    ? "bg-t-bg hover:bg-t-hover border-t-border"
                    : "bg-t-surface-2 border-t-border opacity-75"
                }`}
              >
                {isUnlocked ? (
                  <button
                    type="button"
                    disabled={isToggling}
                    onClick={(e) => {
                      e.stopPropagation()
                      onToggleLesson(item.id)
                    }}
                    aria-label={
                      isDone
                        ? `Đánh dấu chưa hoàn thành ${item.title}`
                        : `Đánh dấu hoàn thành ${item.title}`
                    }
                    className={`mt-0.5 w-4.5 h-4.5 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-t-accent ${
                      isDone
                        ? "bg-t-ok text-white"
                        : "border border-t-border-strong text-transparent hover:border-t-accent hover:text-t-accent"
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                  </button>
                ) : (
                  <span
                    className="mt-0.5 w-4.5 h-4.5 rounded-full bg-t-surface-2 flex items-center justify-center shrink-0 text-t-text-3"
                    aria-hidden="true"
                  >
                    <Lock className="w-2.5 h-2.5" />
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => onSelectLesson(item.id, idx)}
                  aria-current={isActive ? "page" : undefined}
                  className="flex-1 min-w-0 text-left space-y-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-t-accent rounded"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tech">
                    <span
                      className={`font-semibold ${
                        isActive ? "text-t-accent" : "text-t-text-3"
                      }`}
                    >
                      Bài {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="inline-flex items-center gap-1 text-t-text-3 shrink-0">
                      <Clock className="w-2.5 h-2.5" />
                      <span>{item.duration || "30 phút"}</span>
                    </span>
                  </div>

                  <div
                    className={`text-xs font-medium leading-snug line-clamp-2 break-words ${
                      isActive
                        ? "text-t-text font-semibold"
                        : isDone
                        ? "text-t-text-3"
                        : "text-t-text"
                    }`}
                  >
                    {item.title}
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {quizResult && typeof quizResult.bestScore === "number" && (
                      <span
                        className={`text-[10px] font-mono-tech px-1.5 py-0.5 rounded border ${
                          quizResult.bestScore >= 80
                            ? "bg-t-ok-bg text-t-ok border-t-ok/25"
                            : "bg-t-warn-bg text-t-warn border-t-warn/25"
                        }`}
                      >
                        Quiz: {quizResult.bestScore}/100
                      </span>
                    )}
                    {!isUnlocked && (
                      <span className="text-[10px] font-mono-tech px-1.5 py-0.5 rounded bg-t-crit-bg text-t-crit border border-t-crit/25">
                        Cần hoàn thành Bài {idx}
                      </span>
                    )}
                  </div>
                </button>
              </div>
            )
          })
        )}
      </nav>

      {/* Footer Link */}
      <div className="p-3 border-t border-t-border bg-t-bg">
        <Link
          to="/learning"
          onClick={isDrawer ? onCloseMobile : undefined}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-t-surface-2 hover:bg-t-hover text-t-text text-xs font-medium border border-t-border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-t-accent"
        >
          <BookOpen className="w-3.5 h-3.5 text-t-accent shrink-0" />
          <span>Quay lại Danh mục Học phần</span>
        </Link>
      </div>
    </div>
  )
}

export function LessonWorkspaceNav({
  course,
  activeLessonId,
  completedList = [],
  quizResults = {},
  isLessonUnlocked,
  togglingLessonId = null,
  onSelectLesson,
  onToggleLesson,
  isMobileOpen = false,
  onCloseMobile,
  mobileTriggerRef,
}) {
  const closeButtonRef = useRef(null)

  useEffect(() => {
    if (!isMobileOpen) return undefined
    const returnTarget = mobileTriggerRef?.current || document.activeElement
    closeButtonRef.current?.focus()

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onCloseMobile?.()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      if (returnTarget && typeof returnTarget.focus === "function") {
        requestAnimationFrame(() => {
          if (document.contains(returnTarget)) returnTarget.focus()
        })
      }
    }
  }, [isMobileOpen, onCloseMobile, mobileTriggerRef])

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        aria-label="Điều hướng bài học"
        className="hidden lg:block w-72 xl:w-80 shrink-0 sticky top-20 max-h-[calc(100vh-6rem)] rounded-xl border border-t-border bg-t-surface overflow-hidden shadow-xs"
      >
        <NavListContent
          course={course}
          activeLessonId={activeLessonId}
          completedList={completedList}
          quizResults={quizResults}
          isLessonUnlocked={isLessonUnlocked}
          togglingLessonId={togglingLessonId}
          onSelectLesson={onSelectLesson}
          onToggleLesson={onToggleLesson}
        />
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {isMobileOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Danh sách bài học"
            onClick={onCloseMobile}
            className="fixed inset-0 z-50 flex justify-start bg-slate-950/55 dark:bg-black/75 backdrop-blur-xs lg:hidden"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-[86vw] max-w-xs h-full border-r border-t-border bg-t-surface shadow-2xl overflow-hidden"
            >
              <NavListContent
                course={course}
                activeLessonId={activeLessonId}
                completedList={completedList}
                quizResults={quizResults}
                isLessonUnlocked={isLessonUnlocked}
                togglingLessonId={togglingLessonId}
                onSelectLesson={(lessonId, idx) => {
                  onSelectLesson(lessonId, idx)
                  onCloseMobile?.()
                }}
                onToggleLesson={onToggleLesson}
                onCloseMobile={onCloseMobile}
                closeButtonRef={closeButtonRef}
                isDrawer
              />
            </div>
          </div>,
          document.body
        )}
    </>
  )
}

export default LessonWorkspaceNav
