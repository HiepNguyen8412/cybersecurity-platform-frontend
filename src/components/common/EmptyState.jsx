import { BookOpen } from "lucide-react"

/**
 * Reusable EmptyState component for clear academic guidance when content is empty or awaiting activity.
 */
export function EmptyState({
  title = "Chưa có hoạt động nào",
  description = "Hãy bắt đầu khám phá lộ trình học tập hoặc thực hành trong phòng Lab để theo dõi tiến độ của bạn.",
  icon: Icon = BookOpen,
  action = null,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center p-8 rounded-2xl border border-dashed border-t-border-strong dark:border-t-border bg-t-bg/80 dark:bg-t-surface/70 ${className}`.trim()}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-t-accent-bg dark:bg-t-accent/12 border border-t-chip/80 dark:border-t-accent/25 text-t-accent mb-3">
        <Icon className="h-6 w-6" strokeWidth={1.75} />
      </div>

      <h3 className="font-serif-editorial text-lg font-semibold text-t-text leading-tight">
        {title}
      </h3>

      {description && (
        <p className="mt-1.5 text-xs sm:text-sm text-t-text-3 max-w-sm leading-relaxed">
          {description}
        </p>
      )}

      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export default EmptyState
