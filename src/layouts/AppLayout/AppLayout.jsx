import { lazy, Suspense } from "react"
import { Outlet } from "react-router-dom"
import Navbar from "../../components/layout/Navbar"
import Sidebar from "../../components/layout/Sidebar"
import useLayout from "../../hooks/useLayout"
import PageLoadingFallback from "../../components/common/PageLoadingFallback"

// Lazy-loaded modal to avoid loading sandbox terminal dependencies until needed
const LabTerminalModal = lazy(() =>
  import("../../pages/labs/components/LabTerminalModal").then((module) => ({
    default: module.LabTerminalModal,
  }))
)

/**
 * Persistent AppLayout for the authenticated cybersecurity platform.
 * Keeps Sidebar & Navbar permanently mounted to eliminate layout flickering.
 * Houses a localized Suspense boundary so only the inner content updates smoothly.
 */
export function AppLayout({ children, maxWidth = "max-w-[1240px]", className = "" }) {
  const { isSidebarCollapsed } = useLayout()

  return (
    <div className="min-h-screen bg-t-bg text-t-text flex flex-col antialiased relative overflow-x-hidden transition-colors duration-200">
      {/* 1. Thanh bên cố định (mở rộng 240px / thu gọn 68px) */}
      <Sidebar />

      {/* 2. Thanh điều hướng trên cùng cố định */}
      <Navbar />

      {/* 3. Vùng nội dung chính với ranh giới Suspense cục bộ */}
      <main
        className={`
          flex-1 pt-14 min-w-0 transition-all duration-200 ease-in-out relative z-10
          ${isSidebarCollapsed ? "md:ml-[68px]" : "md:ml-60"}
        `.trim()}
      >
        <div
          className={`
            w-full ${maxWidth} mx-auto
            p-4 sm:p-6 space-y-6
            min-h-[calc(100vh-3.5rem)]
            route-fade-enter
            ${className}
          `.trim()}
        >
          <Suspense fallback={<PageLoadingFallback />}>
            {children || <Outlet />}
          </Suspense>
        </div>
      </main>

      {/* 4. Cửa sổ Terminal Sandbox tương tác toàn cục */}
      <Suspense fallback={null}>
        <LabTerminalModal />
      </Suspense>
    </div>
  )
}

export default AppLayout
