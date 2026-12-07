/**
 * Reusable accessible Tabs component with Editorial Light & Deep Obsidian Dark support.
 */
export function Tabs({
  tabs = [],
  activeTab,
  onChange,
  variant = "underline",
  className = "",
}) {
  const variantContainerStyles = {
    underline: "border-b border-t-border gap-6",
    pills: "gap-2",
    segmented:
      "bg-t-surface-2 p-1 rounded-xl gap-1 border border-t-border inline-flex",
  }

  const getItemStyles = (isActive, isDisabled, currentVariant) => {
    if (isDisabled) {
      return "opacity-40 cursor-not-allowed text-t-text-3"
    }

    if (currentVariant === "segmented") {
      return isActive
        ? "bg-t-surface text-t-text shadow-2xs border border-t-border font-semibold"
        : "text-t-text-3 hover:text-t-text hover:bg-white/60 dark:hover:bg-white/[0.04] border border-transparent"
    }

    if (currentVariant === "pills") {
      return isActive
        ? "bg-t-accent text-white font-semibold shadow-2xs"
        : "text-t-text-3 hover:bg-t-hover hover:text-t-text"
    }

    // Kiểu gạch chân mặc định
    return isActive
      ? "text-t-accent border-b-2 border-t-accent font-semibold rounded-none"
      : "text-t-text-3 border-b-2 border-transparent hover:text-t-text hover:border-t-border-strong rounded-none"
  }

  return (
    <div
      role="tablist"
      aria-orientation="horizontal"
      className={`flex items-center select-none overflow-x-auto ${
        variantContainerStyles[variant] || variantContainerStyles.underline
      } ${className}`.trim()}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id
        const isDisabled = Boolean(tab.disabled)

        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            disabled={isDisabled}
            aria-selected={isActive}
            aria-controls={`tabpanel-${tab.id}`}
            onClick={() => {
              if (!isDisabled) onChange?.(tab.id)
            }}
            className={`
              inline-flex items-center gap-2 py-2 px-3 text-xs sm:text-sm font-medium transition-all duration-150 cursor-pointer whitespace-nowrap
              ${variant === "underline" ? "rounded-t-lg" : "rounded-lg"}
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-t-accent
              ${getItemStyles(isActive, isDisabled, variant)}
            `.trim()}
          >
            {tab.icon && <span className="shrink-0">{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span
                className={`ml-1 px-1.5 py-0.5 text-[10px] font-mono-tech rounded-full font-semibold ${
                  isActive && variant === "pills"
                    ? "bg-white/20 text-white"
                    : "bg-t-surface-2 text-t-text-3"
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export default Tabs
