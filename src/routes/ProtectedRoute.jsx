import { Link, Navigate, Outlet, useLocation } from "react-router-dom"
import useAuth from "../hooks/useAuth"
import { ShieldCheck, ShieldAlert, Loader2, ArrowLeft } from "lucide-react"
import { hasAnyRole } from "../utils/authRoles"

/**
 * Route guard for authenticated learning workspace.
 * - Prevents flash of protected content during session initialization.
 * - Redirects unauthenticated users to /login preserving the attempted URL in location state.
 * - Enforces optional allowedRoles and renders a 403 Forbidden view without mounting children.
 */
export function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated, isInitializing } = useAuth()
  const location = useLocation()

  // 1. Đang kiểm tra phiên làm việc -> Hiển thị trạng thái tải tĩnh gọn, rõ nét
  if (isInitializing) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#0F172A] dark:text-[#F1F5F9] flex flex-col items-center justify-center p-4 antialiased transition-colors"
      >
        <div className="fixed top-0 left-0 right-0 h-[1.5px] bg-[#1D4ED8] dark:bg-[#3B82F6] opacity-85" aria-hidden="true" />
        <div className="flex flex-col items-center space-y-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1D4ED8] dark:bg-[#2563EB] text-white border border-[#1E40AF]/20 dark:border-white/[0.12] shadow-sm">
            <ShieldCheck className="h-6 w-6" strokeWidth={1.8} />
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
            <Loader2 className="h-4 w-4 animate-spin text-[#1D4ED8] dark:text-[#3B82F6]" aria-hidden="true" />
            <span>Đang xác thực phiên làm việc...</span>
          </div>
        </div>
      </div>
    )
  }

  // 2. Chưa đăng nhập -> Chuyển hướng về trang đăng nhập và lưu đường dẫn trước đó
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // 3. Đã đăng nhập nhưng thiếu vai trò phù hợp -> Chặn ngay với màn hình 403, không mount route con
  if (allowedRoles && allowedRoles.length > 0 && !hasAnyRole(user, allowedRoles)) {
    return (
      <div
        role="alert"
        className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center"
      >
        <div className="max-w-md w-full rounded-2xl bg-white dark:bg-[#121722] border border-rose-200 dark:border-rose-500/30 p-8 space-y-4 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 dark:bg-rose-500/12 border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400">
            <ShieldAlert className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <div className="font-mono-tech text-xs font-semibold uppercase tracking-widest text-rose-600 dark:text-rose-400">
              HTTP 403 // FORBIDDEN
            </div>
            <h1 className="font-serif-editorial text-2xl font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              403 Không có quyền truy cập
            </h1>
            <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              Tài khoản của bạn không có quyền truy cập khu vực Quản trị SOC. Vui lòng quay lại không gian học tập.
            </p>
          </div>
          <div className="pt-2">
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] text-white text-xs font-semibold transition-colors"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Quay về Trung tâm điều hành</span>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // 4. Đã xác thực & đủ quyền -> Hiển thị không gian làm việc
  return children || <Outlet />
}

export default ProtectedRoute
