import { Link, useLocation } from "react-router-dom"
import {
  RiShieldCheckLine,
  RiRobot2Line,
  RiDashboard3Line,
  RiUserSettingsLine,
  RiCpuLine,
  RiFolderShield2Line,
  RiFileHistoryLine,
  RiEqualizer3Line,
} from "@remixicon/react"

export function AdminHeader({
  title = "Trung tâm Điều hành SOC",
  subtitle = "Quản trị nền tảng đào tạo và giám sát hạ tầng an ninh mạng",
  actions = null,
  statusLabel = "HẠ TẦNG ĐANG VẬN HÀNH",
  statusTone = "operational",
}) {
  const location = useLocation()

  const navTabs = [
    { label: "Tổng quan điều hành", path: "/admin", icon: RiDashboard3Line },
    { label: "Quản lý người dùng", path: "/admin/users", icon: RiUserSettingsLine },
    { label: "Quản trị phòng Lab", path: "/admin/labs", icon: RiCpuLine },
    { label: "Quản trị khóa học", path: "/admin/courses", icon: RiFolderShield2Line },
    { label: "Nhật ký kiểm toán", path: "/admin/audit-logs", icon: RiFileHistoryLine },
    { label: "Cấu hình AI", path: "/admin/ai", icon: RiRobot2Line },
    { label: "Cấu hình hệ thống", path: "/admin/settings", icon: RiEqualizer3Line },
  ]

  const statusStyles = {
    operational:
      "bg-t-ok-bg text-t-ok border-t-ok/25",
    degraded:
      "bg-t-warn-bg text-t-warn border-t-warn/25",
    sample:
      "bg-t-surface-2 text-t-text-3 border-t-border",
  }

  const dotStyles = {
    operational: "bg-t-ok",
    degraded: "bg-t-warn",
    sample: "bg-slate-400 dark:bg-t-surface-2",
  }

  return (
    <header className="space-y-4 pb-4 border-b border-t-border">
      {/* Hàng tiêu đề & phân loại quản trị */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-t-surface-2 border border-t-border text-t-accent text-[10px] font-semibold uppercase tracking-wider font-mono-tech">
              <RiShieldCheckLine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>QUẢN TRỊ HỆ THỐNG // SOC ADMIN</span>
            </span>

            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-semibold uppercase tracking-wider font-mono-tech ${statusStyles[statusTone] || statusStyles.operational}`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotStyles[statusTone] || dotStyles.operational}`}
                aria-hidden="true"
              />
              <span>{statusLabel}</span>
            </span>
          </div>

          <h1 className="page-title">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-t-text-3 leading-relaxed max-w-3xl">
            {subtitle}
          </p>
        </div>

        {/* Khu vực nút hành động */}
        {actions && (
          <div className="flex items-center gap-2 flex-wrap self-start sm:self-end shrink-0">
            {actions}
          </div>
        )}
      </div>

      {/* Thanh điều hướng phân hệ quản trị */}
      <nav
        aria-label="Điều hướng phân hệ quản trị SOC"
        className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-0.5"
      >
        {navTabs.map((tab) => {
          const Icon = tab.icon
          const isActive =
            location.pathname === tab.path ||
            (tab.path === "/admin" && location.pathname === "/admin/dashboard")
          return (
            <Link
              key={tab.path}
              to={tab.path}
              aria-current={isActive ? "page" : undefined}
              className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer border ${
                isActive
                  ? "bg-t-accent text-white border-t-accent dark:text-white font-semibold shadow-2xs"
                  : "bg-transparent text-t-text-3 border-transparent hover:text-t-text hover:bg-t-hover hover:border-t-border dark:hover:border-t-border-strong"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </Link>
          )
        })}
      </nav>
    </header>
  )
}

export default AdminHeader
