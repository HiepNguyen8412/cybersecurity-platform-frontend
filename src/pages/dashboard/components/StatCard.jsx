import { TrendingUp, BookOpen, FlaskConical, Flame, CheckCircle2 } from "lucide-react"
import { Card, ProgressBar, CountUp } from "../../../components/common"

const iconMap = {
  TrendingUp,
  BookOpen,
  FlaskConical,
  Flame,
  CheckCircle2,
}

const variantTheme = {
  primary: {
    iconBg:
      "bg-t-accent-bg text-t-accent border-t-accent/25",
    progressVariant: "primary",
  },
  indigo: {
    iconBg:
      "bg-t-surface-2 text-t-accent border-t-border",
    progressVariant: "indigo",
  },
  success: {
    iconBg:
      "bg-t-ok-bg text-t-ok border-t-ok/25",
    progressVariant: "success",
  },
  warning: {
    iconBg:
      "bg-t-warn-bg text-t-warn border-t-warn/25",
    progressVariant: "warning",
  },
}

/**
 * StatCard
 * Thẻ chỉ số KPI gọn nhẹ, phân cấp rõ giữa nền Editorial Light và Deep Obsidian Dark.
 */
export function StatCard({
  label,
  value,
  suffix = "",
  subtitle = "",
  icon = "TrendingUp",
  variant = "primary",
  trend = "",
  hasProgressBar = false,
  className = "",
}) {
  const IconComponent = iconMap[icon] || TrendingUp
  const theme = variantTheme[variant] || variantTheme.primary
  const numericValue = Number(value)
  const isNumeric = typeof value === "number" || (!Number.isNaN(numericValue) && value !== "")

  return (
    <Card
      variant="default"
      padding="sm"
      className={`bg-t-surface border border-t-border hover:border-t-accent-hover/40 transition-colors ${className}`.trim()}
    >
      <div className="flex flex-col space-y-2.5">
        {/* Hàng trên: Biểu tượng + Nhãn xu hướng */}
        <div className="flex items-center justify-between gap-2">
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${theme.iconBg}`}>
            <IconComponent className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
          </div>

          {trend && (
            <span className="font-mono-tech text-[10px] font-medium text-t-text-3 bg-t-surface-2 px-2 py-0.5 rounded-md border border-t-border truncate max-w-[140px]">
              {trend}
            </span>
          )}
        </div>

        {/* Giá trị số + Tiêu đề chỉ số */}
        <div className="space-y-0.5">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold font-mono-tech tracking-tight text-t-text tabular-nums">
              {isNumeric ? <CountUp key={`stat-${numericValue}`} end={numericValue} duration={900} /> : value}
            </span>
            {suffix && (
              <span className="text-sm font-semibold font-mono-tech text-t-text-3">
                {suffix}
              </span>
            )}
          </div>

          <h3 className="text-xs font-semibold text-t-text tracking-tight">
            {label}
          </h3>
        </div>

        {/* Thanh tiến độ tùy chọn + Chú thích */}
        {hasProgressBar ? (
          <div className="pt-0.5 space-y-1.5">
            <ProgressBar
              value={numericValue || 0}
              max={100}
              variant={theme.progressVariant}
              size="sm"
              label={`Tiến độ ${label}`}
              className="[&_[role=progressbar]]:bg-t-surface-2 dark:[&_[role=progressbar]]:bg-white/[0.08] [&>div:first-child]:sr-only"
            />
            {subtitle && (
              <p className="text-[11px] text-t-text-3 truncate">{subtitle}</p>
            )}
          </div>
        ) : (
          subtitle && (
            <p className="text-[11px] text-t-text-3 truncate">{subtitle}</p>
          )
        )}
      </div>
    </Card>
  )
}

export default StatCard
