import { Navigate, Outlet, useLocation } from "react-router-dom"
import useAuth from "../hooks/useAuth"
import { sanitizeReturnUrl } from "../utils/validators"
import { ShieldCheck, Loader2 } from "lucide-react"

/**
 * Route wrapper for public auth pages (login, register, forgot-password).
 * If the user is already authenticated, redirects them to their destination or /.
 */
export function PublicOnlyRoute({ children }) {
  const { isAuthenticated, isInitializing } = useAuth()
  const location = useLocation()

  if (isInitializing) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="min-h-screen bg-t-bg text-t-text flex flex-col items-center justify-center p-4 antialiased transition-colors"
      >
        <div className="fixed top-0 left-0 right-0 h-[1.5px] bg-t-accent opacity-85" aria-hidden="true" />
        <div className="flex flex-col items-center space-y-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-t-accent text-white border border-t-accent-hover/20 dark:border-t-border shadow-sm">
            <ShieldCheck className="h-6 w-6" strokeWidth={1.8} />
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-t-text-3">
            <Loader2 className="h-4 w-4 animate-spin text-t-accent" aria-hidden="true" />
            <span>Đang kiểm tra quyền truy cập...</span>
          </div>
        </div>
      </div>
    )
  }

  if (isAuthenticated) {
    const destination = sanitizeReturnUrl(location.state?.from, "/")
    return <Navigate to={destination} replace />
  }

  return children || <Outlet />
}

export default PublicOnlyRoute
