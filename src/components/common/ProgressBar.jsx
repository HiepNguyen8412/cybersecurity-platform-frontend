/**
 * Reusable ProgressBar component with variants, labels, and accessible ARIA attributes.
 */
export function ProgressBar({
  value = 0,
  max = 100,
  variant = "primary",
  size = "md",
  showValue = false,
  label = null,
  animated = false,
  className = "",
  ...props
}) {
  const safeMax = max > 0 ? max : 100
  const percentage = Math.min(Math.max(Math.round((value / safeMax) * 100), 0), 100)

  const variantStyles = {
    primary: "bg-t-accent",
    success: "bg-t-ok",
    warning: "bg-t-warn",
    error: "bg-t-crit",
    indigo: "bg-t-purple",
    neutral: "bg-t-text-3",
  }

  const sizeStyles = {
    sm: "h-1.5",
    md: "h-2.5",
    lg: "h-4",
  }

  return (
    <div className={`w-full flex flex-col space-y-1.5 ${className}`.trim()} {...props}>
      {(label || showValue) && (
        <div className="flex justify-between items-center text-xs font-medium text-t-text">
          {label && <span>{label}</span>}
          {showValue && (
            <span className="font-mono-tech text-t-text-3 tabular-nums">
              {percentage}%
            </span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-label={label || "Tiến độ hoàn thành"}
        className={`w-full bg-t-surface-2 rounded-full overflow-hidden ${sizeStyles[size] || sizeStyles.md}`}
      >
        <div
          className={`h-full rounded-full ease-out ${
            animated ? "transition-all duration-500" : "transition-all duration-300"
          } ${variantStyles[variant] || variantStyles.primary}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

export default ProgressBar
