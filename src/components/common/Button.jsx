import { forwardRef } from "react"
import { Loader2 } from "lucide-react"

/**
 * Reusable Button component for CyberPath v2 ("Academic Research Atelier").
 * States: default, hover, active, focus-visible, disabled, loading.
 */
const Button = forwardRef(function Button(
  {
    children,
    type = "button",
    variant = "primary",
    size = "md",
    isLoading = false,
    loadingText,
    disabled = false,
    fullWidth = false,
    leftIcon = null,
    rightIcon = null,
    className = "",
    ...props
  },
  ref
) {
  const isDisabled = disabled || isLoading

  const baseStyles =
    "group inline-flex items-center justify-center font-medium rounded-lg transition-all duration-150 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-t-bg disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:transform-none disabled:hover:shadow-none"

  const variantStyles = {
    primary:
      "cyber-btn-primary font-semibold focus-visible:ring-t-accent",
    secondary:
      "border border-t-border text-t-text hover:bg-t-hover focus-visible:ring-t-accent",
    outline:
      "bg-t-surface text-t-text border border-t-border hover:border-t-accent-hover hover:text-t-accent-hover hover:bg-t-hover active:scale-[0.99] shadow-2xs focus-visible:ring-t-accent",
    ghost:
      "bg-transparent text-t-text-3 hover:bg-t-hover hover:text-t-text active:scale-[0.99] border border-transparent focus-visible:ring-slate-400",
    danger:
      "bg-t-crit text-t-on-accent hover:bg-t-crit/90 shadow-2xs border border-t-crit/20 focus-visible:ring-t-crit",
    subtle:
      "bg-t-accent-bg text-t-accent hover:bg-t-accent-bg active:scale-[0.99] border border-t-accent/25 focus-visible:ring-t-accent",
    tech:
      "font-mono-tech bg-[#0d1119] dark:bg-t-surface-2 text-[#c9d2e3] hover:bg-[#0d1119] dark:hover:bg-t-hover border border-t-border hover:border-t-accent-hover dark:hover:border-t-accent-hover/60 shadow-2xs tracking-tight focus-visible:ring-t-accent",
  }

  const sizeStyles = {
    sm: "text-xs px-2.5 py-1.5 gap-1.5 h-8",
    md: "text-sm px-3 py-2 gap-1.5",
    lg: "text-base px-5 py-2.5 gap-2.5 h-11",
    icon: "p-2 h-9 w-9 justify-center",
    iconSm: "p-1.5 h-7 w-7 justify-center",
  }

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading}
      aria-disabled={isDisabled}
      className={`
        ${baseStyles}
        ${variantStyles[variant] || variantStyles.primary}
        ${sizeStyles[size] || sizeStyles.md}
        ${fullWidth ? "w-full" : ""}
        ${className}
      `.trim()}
      {...props}
    >
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
          <span>{loadingText || children}</span>
        </>
      ) : (
        <>
          {leftIcon && (
            <span className="inline-flex shrink-0 transition-transform duration-150">
              {leftIcon}
            </span>
          )}
          <span>{children}</span>
          {rightIcon && (
            <span className="inline-flex shrink-0 transition-transform duration-150 group-hover:translate-x-0.5">
              {rightIcon}
            </span>
          )}
        </>
      )}
    </button>
  )
})

Button.displayName = "Button"

export default Button
