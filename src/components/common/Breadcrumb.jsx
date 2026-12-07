import { Link } from "react-router-dom"
import { ChevronRight, Home } from "lucide-react"

/**
 * Reusable Breadcrumb component.
 * Aligned with Editorial Light & Deep Obsidian Dark.
 */
export function Breadcrumb({
  items = [],
  showHome = false,
  separator = (
    <ChevronRight
      className="h-3.5 w-3.5 text-t-text-3 shrink-0"
      aria-hidden="true"
    />
  ),
  className = "",
}) {
  return (
    <nav aria-label="Điều hướng phân cấp" className={`flex items-center text-xs ${className}`.trim()}>
      <ol className="flex items-center space-x-1.5 list-none m-0 p-0 flex-wrap">
        {showHome && (
          <li className="inline-flex items-center">
            <Link
              to="/"
              className="text-t-text-3 hover:text-t-text transition-colors inline-flex items-center"
              title="Trang chủ"
              aria-label="Trang chủ"
            >
              <Home className="h-3.5 w-3.5" />
            </Link>
            {items.length > 0 && <span className="ml-1.5">{separator}</span>}
          </li>
        )}

        {items.map((item, index) => {
          const isLast = index === items.length - 1

          return (
            <li key={item.label || index} className="inline-flex items-center">
              {item.href && !isLast ? (
                <Link
                  to={item.href}
                  className="font-medium text-t-text-3 hover:text-t-text transition-colors inline-flex items-center gap-1.5"
                >
                  {item.icon && <span className="shrink-0">{item.icon}</span>}
                  <span>{item.label}</span>
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={`font-semibold inline-flex items-center gap-1.5 ${
                    isLast
                      ? "text-t-text"
                      : "text-t-text-3"
                  }`}
                >
                  {item.icon && <span className="shrink-0">{item.icon}</span>}
                  <span>{item.label}</span>
                </span>
              )}

              {!isLast && <span className="ml-1.5">{separator}</span>}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export default Breadcrumb
