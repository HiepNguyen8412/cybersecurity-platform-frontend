/**
 * Reusable Badge component for statuses, tags, counts, and academic markers.
 * Refined for Editorial Light and Deep Obsidian Dark with 1px hairline borders.
 */
export function Badge({
  children,
  variant = "primary",
  size = "md",
  dot = false,
  icon = null,
  className = "",
  ...props
}) {
  const variantStyles = {
    primary:
      "bg-t-accent-bg text-t-accent border-t-accent/25",
    secondary:
      "bg-t-surface-2 text-t-text-3 border-t-border",
    success:
      "bg-t-ok-bg text-t-ok border-t-ok/25",
    warning:
      "bg-t-warn-bg text-t-warn border-t-warn/25",
    error:
      "bg-t-crit-bg text-t-crit border-t-crit/25",
    danger:
      "bg-t-crit-bg text-t-crit border-t-crit/25",
    info:
      "bg-t-accent-bg text-t-accent border-t-accent/25",
    purple:
      "bg-t-purple-bg text-t-purple border-t-purple/25",
    outline:
      "bg-t-surface text-t-text-3 border-t-border dark:bg-transparent",
    cyber:
      "font-mono-tech bg-t-accent-bg text-t-accent border-t-accent/25 font-semibold tracking-tight",
    live:
      "font-mono-tech bg-t-ok-bg text-t-ok border-t-ok/25 font-semibold tracking-tight",
    alert:
      "font-mono-tech bg-t-crit-bg text-t-crit border-t-crit/25 font-semibold tracking-tight",
  }

  const dotColors = {
    primary: "bg-t-accent",
    secondary: "bg-slate-400",
    success: "bg-t-ok",
    warning: "bg-t-warn",
    error: "bg-t-crit",
    danger: "bg-t-crit",
    info: "bg-t-accent",
    purple: "bg-t-purple",
    outline: "bg-slate-400",
    cyber: "bg-t-accent",
    live: "bg-t-ok",
    alert: "bg-t-crit",
  }

  const sizeStyles = {
    sm: "text-[11px] px-2 py-0.5 font-medium gap-1",
    md: "text-xs px-2.5 py-1 font-medium gap-1.5",
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border leading-none font-medium select-none ${variantStyles[variant] || variantStyles.primary} ${sizeStyles[size] || sizeStyles.md} ${className}`.trim()}
      {...props}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full shrink-0 ${dotColors[variant] || dotColors.primary}`}
          aria-hidden="true"
        />
      )}
      {icon && <span className="inline-flex shrink-0">{icon}</span>}
      {children}
    </span>
  )
}

export default Badge
