import { useEffect } from "react"
import { useLocation } from "react-router-dom"

const DEFAULT_DOCUMENT_TITLE =
  "CyberPath — Học Viện An Ninh Mạng & Phòng Thí Nghiệm Thực Hành"

const EXACT_ROUTE_TITLES = {
  "/": DEFAULT_DOCUMENT_TITLE,
  "/video-preview": DEFAULT_DOCUMENT_TITLE,
  "/learning": "Giáo trình & Khóa học | CyberPath",
  "/courses": "Giáo trình & Khóa học | CyberPath",
  "/learning/workspace": "Không gian học tập | CyberPath",
  "/learning-paths": "Lộ trình chuyên môn | CyberPath",
  "/paths": "Lộ trình chuyên môn | CyberPath",
  "/labs": "Phòng Lab thực chiến | CyberPath",
  "/security-labs": "Phòng Lab thực chiến | CyberPath",
  "/pricing": "Bảng giá & Gói học | CyberPath",
  "/workbench": "Không gian AI | CyberPath",
  "/ai-workbench": "Phòng phân tích AI & Mã nguồn | CyberPath",
  "/verify": "Xác thực chứng chỉ | CyberPath",
  "/certificates": "Xác thực chứng chỉ | CyberPath",
  "/login": "Đăng nhập | CyberPath",
  "/register": "Đăng ký tài khoản | CyberPath",
  "/forgot-password": "Quên mật khẩu | CyberPath",
  "/reset-password": "Đặt lại mật khẩu | CyberPath",
  "/verify-email": "Xác minh email | CyberPath",
  "/dashboard": "Trung tâm điều hành | CyberPath",
  "/threats": "Trung tâm điều hành | CyberPath",
  "/vulnerabilities": "Trung tâm điều hành | CyberPath",
  "/incidents": "Trung tâm điều hành | CyberPath",
  "/progress": "Thống kê năng lực | CyberPath",
  "/achievements": "Huy hiệu & Chứng chỉ | CyberPath",
  "/profile": "Hồ sơ cá nhân | CyberPath",
  "/settings": "Cài đặt & Bảo mật | CyberPath",
  "/admin": "Quản trị SOC — Trung tâm chỉ huy | CyberPath",
  "/admin/dashboard": "Quản trị SOC — Trung tâm chỉ huy | CyberPath",
  "/admin/users": "Quản trị người dùng | CyberPath",
  "/admin/labs": "Quản trị phòng Lab | CyberPath",
  "/admin/courses": "Quản trị khóa học | CyberPath",
  "/admin/capstones": "Duyệt đồ án tốt nghiệp | CyberPath",
  "/admin/audit-logs": "Nhật ký kiểm toán | CyberPath",
  "/admin/ai": "Cấu hình AI | CyberPath",
  "/admin/settings": "Cấu hình quản trị | CyberPath",
}

export function resolveDocumentTitle(pathname) {
  const normalizedPath =
    pathname && pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname || "/"

  if (EXACT_ROUTE_TITLES[normalizedPath]) {
    return EXACT_ROUTE_TITLES[normalizedPath]
  }

  if (normalizedPath.startsWith("/verify/")) {
    return "Xác thực chứng chỉ | CyberPath"
  }

  if (normalizedPath.startsWith("/admin/")) {
    return "Quản trị hệ thống | CyberPath"
  }

  return "Không tìm thấy trang (404) | CyberPath"
}

/**
 * Syncs document.title with the active route pathname (or an explicit title override).
 * Only reacts to pathname changes in default route mode so query-param updates on
 * /learning/workspace do not overwrite lesson-specific titles set by the page.
 */
export function useDocumentTitle(customTitle) {
  const { pathname } = useLocation()

  useEffect(() => {
    if (customTitle) {
      document.title = customTitle
      return
    }
    document.title = resolveDocumentTitle(pathname)
  }, [customTitle, pathname])
}

export default useDocumentTitle
