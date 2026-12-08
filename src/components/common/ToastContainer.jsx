import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from "lucide-react"
import useNotificationStore from "../../stores/useNotificationStore"

/**
 * ToastContainer
 * Renders global notifications floating at bottom-right corner with smooth cyber-themed animations.
 */
export function ToastContainer() {
  const { notifications, removeNotification } = useNotificationStore()

  if (!notifications.length) return null

  return (
    <div
      role="region"
      aria-label="Thông báo hệ thống"
      className="fixed bottom-5 right-5 z-50 flex flex-col space-y-3 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {notifications.map((n) => {
        const isSuccess = n.type === "success"
        const isError = n.type === "error"
        const isWarning = n.type === "warning"

        const borderClass = isSuccess
          ? "border-t-ok/40 bg-t-surface text-t-text"
          : isError
          ? "border-t-crit/40 bg-t-surface text-t-text"
          : isWarning
          ? "border-t-warn/40 bg-t-surface text-t-text"
          : "border-t-accent/40 bg-t-surface text-t-text"

        const icon = isSuccess ? (
          <CheckCircle2 className="w-5 h-5 text-t-ok shrink-0 mt-0.5" />
        ) : isError ? (
          <AlertCircle className="w-5 h-5 text-t-crit shrink-0 mt-0.5" />
        ) : isWarning ? (
          <AlertTriangle className="w-5 h-5 text-t-warn shrink-0 mt-0.5" />
        ) : (
          <Info className="w-5 h-5 text-t-accent shrink-0 mt-0.5" />
        )

        return (
          <div
            key={n.id}
            className={`pointer-events-auto flex items-start space-x-3 p-4 rounded-xl border shadow-lg transition-all duration-300 animate-in slide-in-from-bottom-3 ${borderClass}`}
          >
            {icon}
            <div className="flex-1 min-w-0 pr-1">
              {n.title && <h4 className="text-sm font-semibold text-t-text tracking-wide">{n.title}</h4>}
              {n.message && <p className="text-xs text-t-text-3 mt-0.5 leading-relaxed break-words">{n.message}</p>}
            </div>
            <button
              onClick={() => removeNotification(n.id)}
              className="text-t-text-3 hover:text-t-text p-1 rounded-lg hover:bg-t-hover transition-colors shrink-0"
              aria-label="Đóng thông báo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}

export default ToastContainer
