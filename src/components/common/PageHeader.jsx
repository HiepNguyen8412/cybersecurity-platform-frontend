/**
 * Reusable PageHeader component for consistent top-of-page titles, descriptions, and action buttons.
 * Aligned with Editorial Light & Deep Obsidian Dark.
 */
export function PageHeader({
  title,
  description,
  breadcrumbs = null,
  actions = null,
  badge = null,
  icon = null,
  className = "",
}) {
  return (
    <div className={`mb-6 sm:mb-8 flex flex-col space-y-3 ${className}`.trim()}>
      {breadcrumbs && <div className="mb-1">{breadcrumbs}</div>}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          {icon && (
            <div className="p-2.5 rounded-xl bg-t-accent-bg dark:bg-t-accent/12 text-t-accent border border-t-chip/80 dark:border-t-accent/25 shrink-0 mt-0.5">
              {icon}
            </div>
          )}

          <div className="flex flex-col space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="page-title">
                {title}
              </h1>
              {badge}
            </div>

            {description && (
              <p className="text-xs sm:text-sm text-t-text-3 leading-relaxed max-w-3xl">
                {description}
              </p>
            )}
          </div>
        </div>

        {actions && (
          <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto flex-wrap">
            {actions}
          </div>
        )}
      </div>
    </div>
  )
}

export default PageHeader
