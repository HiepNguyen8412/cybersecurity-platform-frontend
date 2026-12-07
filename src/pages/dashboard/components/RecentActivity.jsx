import { Link } from "react-router-dom"
import {
  FileText,
  CheckCircle2,
  FlaskConical,
  Award,
  Flame,
  Compass,
  ShieldCheck,
  ArrowRight,
} from "lucide-react"
import { Card, Badge } from "../../../components/common"

const activityIconMap = {
  CheckCircle2,
  FlaskConical,
  Award,
  Flame,
  Compass,
  ShieldCheck,
}

const activityIconTheme = {
  course:
    "bg-t-ok-bg text-t-ok border border-t-ok/25",
  lab: "bg-t-accent-bg text-t-accent border border-t-accent/25",
  quiz: "bg-t-warn-bg text-t-warn border border-t-warn/25",
  achievement:
    "bg-t-surface-2 text-t-accent border border-t-border",
  path: "bg-t-accent-bg text-t-accent border border-t-accent/25",
}

/**
 * RecentActivity
 * Dòng thời gian ghi nhận các cột mốc học tập và thực nghiệm gần nhất.
 */
export function RecentActivity({ activities = [], className = "" }) {
  return (
    <Card
      variant="default"
      className={`bg-t-surface border border-t-border ${className}`.trim()}
    >
      <div className="space-y-4">
        {/* Tiêu đề */}
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-t-border">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-t-surface-2 text-t-text-3 border border-t-border">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-serif-editorial text-lg font-medium text-t-text tracking-tight leading-tight">
                Nhật ký hoạt động gần đây
              </h2>
              <p className="text-[11px] text-t-text-3">
                Các cột mốc học phần và kết quả thực nghiệm mới nhất
              </p>
            </div>
          </div>

          <Link
            to="/progress"
            className="text-xs font-medium text-t-accent hover:underline inline-flex items-center gap-0.5 transition-colors shrink-0"
          >
            <span>Chi tiết</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>

        {/* Danh sách dòng thời gian */}
        {activities.length > 0 ? (
          <div className="relative space-y-3.5 before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-px before:bg-t-border-strong dark:before:bg-white/[0.08]">
            {activities.map((item) => {
              const IconComponent = activityIconMap[item.iconName] || CheckCircle2
              const themeClass = activityIconTheme[item.type] || activityIconTheme.course

              return (
                <div key={item.id} className="relative flex items-start gap-3 group">
                  <div
                    className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${themeClass}`}
                  >
                    <IconComponent className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>

                  <div className="flex-1 min-w-0 pt-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-t-text leading-tight truncate group-hover:text-t-accent-hover transition-colors">
                        {item.title}
                      </p>
                      <span className="text-[10px] text-t-text-3 whitespace-nowrap shrink-0 font-mono-tech">
                        {item.timestamp}
                      </span>
                    </div>

                    <p className="text-[11px] text-t-text-3 mt-0.5 leading-snug line-clamp-1">
                      {item.description}
                    </p>

                    {item.badgeText && (
                      <div className="mt-1.5">
                        <Badge variant={item.badgeVariant || "secondary"} size="sm">
                          {item.badgeText}
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <p className="text-xs text-t-text-3 py-4 text-center">
            Chưa có hoạt động nào được ghi nhận gần đây.
          </p>
        )}
      </div>
    </Card>
  )
}

export default RecentActivity
