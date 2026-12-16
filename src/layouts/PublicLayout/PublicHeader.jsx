import { useState, useEffect, useRef } from "react"
import { Link, NavLink, useNavigate } from "react-router-dom"
import {
  ShieldCheck,
  BookOpen,
  Compass,
  FlaskConical,
  Cpu,
  BadgeCheck,
  CreditCard,
  LayoutDashboard,
  User,
  LogOut,
  LogIn,
  ChevronDown,
  Menu,
  X,
  ArrowRight,
} from "lucide-react"
import useAuth from "../../hooks/useAuth"
import { Avatar, Dropdown, DropdownItem, DropdownDivider } from "../../components/common"
import { ThemeToggle } from "../../components/layout/ThemeToggle"

const NAV_LINKS = [
  { label: "Khóa học", to: "/learning", icon: BookOpen },
  { label: "Lộ trình", to: "/learning-paths", icon: Compass },
  { label: "Phòng Lab", to: "/labs", icon: FlaskConical },
  { label: "Không gian AI", to: "/workbench", icon: Cpu },
  { label: "Xác thực", to: "/verify", icon: BadgeCheck },
  { label: "Bảng giá", to: "/pricing", icon: CreditCard },
]

export function PublicHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const menuButtonRef = useRef(null)
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!mobileMenuOpen) return
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [mobileMenuOpen])

  const displayName = user?.fullName || user?.name || "Học viên"

  return (
    <header className="sticky top-0 z-40 w-full bg-t-surface border-b border-t-border transition-colors select-none">
      <div className="max-w-[1680px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-4">
        {/* Biểu trưng Học viện CyberPath */}
        <Link
          to="/"
          className="flex items-center gap-2.5 min-w-0 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-t-accent rounded-lg group"
          title="CyberPath — Học viện An ninh mạng"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-t-accent text-white transition-colors group-hover:bg-t-accent-hover">
            <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-sans text-base font-bold tracking-tight text-t-text leading-none">
              Cyber<span className="text-t-accent">Path</span>
            </span>
            <span className="hidden 2xl:block text-[9.5px] font-mono-tech font-medium tracking-[0.14em] uppercase text-t-text-3 mt-1 leading-none">
              HỌC VIỆN AN NINH MẠNG
            </span>
          </div>
        </Link>

        {/* Điều hướng chính trên màn hình lớn */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0"
        >
          {NAV_LINKS.map((link) => {
            const Icon = link.icon
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className="nav-item gap-1.5 px-2 xl:px-2.5 py-1.5 text-[13px] xl:text-sm whitespace-nowrap"
              >
                <Icon className="size-[17px] shrink-0 hidden xl:block" strokeWidth={1.75} />
                <span>{link.label}</span>
              </NavLink>
            )
          })}
        </nav>

        {/* Khu vực chuyển giao diện & tài khoản trên màn hình lớn */}
        <div className="hidden lg:flex items-center gap-2 xl:gap-2.5 shrink-0">
          <ThemeToggle />

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold rounded-lg px-3 py-1.5 bg-t-surface text-t-text hover:bg-t-hover border border-t-border transition-colors"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-t-accent" strokeWidth={1.75} />
                <span>Bảng điều khiển</span>
              </Link>

              <Dropdown
                align="right"
                width="w-56"
                trigger={({ isOpen }) => (
                  <button
                    type="button"
                    className={`flex items-center gap-2 p-1.5 rounded-lg border border-transparent hover:bg-t-hover transition-colors cursor-pointer ${
                      isOpen ? "bg-t-surface-2 border-t-border" : ""
                    }`}
                    aria-label="Menu tài khoản"
                  >
                    <Avatar name={displayName} size="sm" status="online" />
                    <span className="text-xs font-semibold text-t-text hidden xl:inline-block max-w-[120px] truncate">
                      {displayName}
                    </span>
                    <ChevronDown className="h-4 w-4 text-t-text-3" strokeWidth={1.75} />
                  </button>
                )}
              >
                {({ close }) => (
                  <div className="text-t-text">
                    <div className="px-3 py-2 border-b border-t-border">
                      <p className="text-xs font-semibold text-t-text truncate">
                        {displayName}
                      </p>
                      {user?.email && (
                        <p className="text-[11px] font-mono-tech text-t-text-3 truncate mt-0.5">
                          {user.email}
                        </p>
                      )}
                    </div>
                    <div className="py-1">
                      <DropdownItem
                        icon={<LayoutDashboard className="h-4 w-4" strokeWidth={1.75} />}
                        onClick={() => {
                          close()
                          navigate("/dashboard")
                        }}
                      >
                        Bảng điều khiển
                      </DropdownItem>
                      <DropdownItem
                        icon={<User className="h-4 w-4" strokeWidth={1.75} />}
                        onClick={() => {
                          close()
                          navigate("/profile")
                        }}
                      >
                        Hồ sơ cá nhân
                      </DropdownItem>
                    </div>
                    <DropdownDivider />
                    <div className="py-1">
                      <DropdownItem
                        danger
                        icon={<LogOut className="h-4 w-4" strokeWidth={1.75} />}
                        onClick={async () => {
                          close()
                          await logout()
                        }}
                      >
                        Đăng xuất
                      </DropdownItem>
                    </div>
                  </div>
                )}
              </Dropdown>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-1.5 text-[13px] font-medium rounded-lg px-3 py-1.5 text-t-text-3 hover:text-t-text hover:bg-t-hover transition-colors cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Đăng nhập</span>
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-1.5 text-[13px] font-semibold rounded-lg px-4 py-2 bg-t-accent hover:bg-t-accent-hover text-white shadow-xs active:scale-[0.98] transition-all cursor-pointer"
              >
                <span>Bắt đầu học</span>
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Link>
            </div>
          )}
        </div>

        {/* Nút điều khiển trên thiết bị di động & máy tính bảng */}
        <div className="flex items-center gap-2 shrink-0 lg:hidden">
          <ThemeToggle />
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-t-text-3 hover:text-t-text hover:bg-t-hover border border-transparent hover:border-t-border dark:hover:border-t-border-strong transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-public-nav"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" strokeWidth={1.75} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      {/* Ngăn kéo điều hướng trên thiết bị di động (vùng chạm >= 44px) */}
      {mobileMenuOpen && (
        <div
          id="mobile-public-nav"
          className="lg:hidden border-t border-t-border bg-t-bg px-4 pt-3 pb-6 space-y-4 shadow-md"
        >
          <nav aria-label="Điều hướng di động" className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="nav-item"
                >
                  <Icon className="h-4 w-4 shrink-0 text-t-accent" strokeWidth={1.75} />
                  <span>{link.label}</span>
                </NavLink>
              )
            })}
          </nav>

          {isAuthenticated ? (
            <div className="pt-3 border-t border-t-border flex flex-col gap-2">
              <div className="flex items-center gap-3 px-2 py-1.5">
                <Avatar name={displayName} size="sm" status="online" />
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-semibold text-t-text truncate">
                    {displayName}
                  </span>
                  {user?.email && (
                    <span className="text-xs font-mono-tech text-t-text-3 truncate">
                      {user.email}
                    </span>
                  )}
                </div>
              </div>

              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-t-accent hover:bg-t-accent-hover text-white transition-colors"
              >
                <LayoutDashboard className="h-4 w-4" strokeWidth={1.75} />
                <span>Bảng điều khiển</span>
              </Link>

              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-t-text bg-t-surface border border-t-border hover:bg-t-hover rounded-lg transition-colors"
              >
                <User className="h-4 w-4" strokeWidth={1.75} />
                <span>Hồ sơ cá nhân</span>
              </Link>

              <button
                type="button"
                onClick={async () => {
                  setMobileMenuOpen(false)
                  await logout()
                }}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-t-crit hover:bg-t-crit-bg rounded-lg transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.75} />
                <span>Đăng xuất</span>
              </button>
            </div>
          ) : (
            <div className="pt-3 border-t border-t-border flex flex-col gap-2.5">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-t-text bg-t-surface border border-t-border hover:bg-t-hover rounded-lg transition-colors"
              >
                <LogIn className="h-4 w-4 text-t-accent" strokeWidth={1.75} />
                <span>Đăng nhập</span>
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-t-accent hover:bg-t-accent-hover text-white transition-colors"
              >
                <span>Bắt đầu học</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}

export default PublicHeader
