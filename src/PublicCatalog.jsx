import { useEffect } from "react"
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom"
import { AuthProvider } from "./context/AuthContext"
import useAuth from "./hooks/useAuth"
import useThemeStore from "./stores/useThemeStore"
import ScrollToTop from "./components/common/ScrollToTop"
import WebsitePreloader from "./components/common/WebsitePreloader"
import PublicLayout from "./layouts/PublicLayout/PublicLayout"
import LandingPage from "./pages/public/LandingPage"
import LearningWorkspace from "./pages/learning/LearningWorkspace"
import LearningPaths from "./pages/learning/LearningPaths"
import Login from "./pages/auth/Login"
import Register from "./pages/auth/Register"

function FeatureNotice({ title, message }) {
  return (
    <section className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="font-serif-editorial text-3xl font-semibold">{title}</h1>
      <p className="my-4">{message}</p>
      <Link to="/learning" className="text-blue-700 underline dark:text-blue-300">Xem khóa học</Link>
    </section>
  )
}

function Catalog() {
  const { user, isInitializing } = useAuth()
  if (isInitializing) return <p className="p-6" role="status">Đang tải…</p>

  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<LandingPage />} />
        <Route path="/learning" element={<LearningWorkspace />} />
        <Route path="/learning/:courseId" element={<LearningWorkspace />} />
        <Route path="/learning-paths" element={<LearningPaths />} />
        <Route path="/workbench" element={<Navigate to="/#mo-phong" replace />} />
        <Route path="/labs" element={<FeatureNotice title="Phòng Lab" message="Các bài thực hành đang được chuẩn bị." />} />
        <Route path="/verify/*" element={<FeatureNotice title="Xác thực chứng chỉ" message="Tra cứu chứng chỉ đang được chuẩn bị." />} />
        <Route path="/pricing" element={<FeatureNotice title="Bảng giá" message="Các khóa học hiện có đang mở cho học viên đã đăng ký tài khoản." />} />
        <Route path="/forgot-password" element={<FeatureNotice title="Khôi phục mật khẩu" message="Chức năng khôi phục qua email đang được chuẩn bị." />} />
      </Route>
      <Route path="/login" element={user ? <Navigate to="/learning" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/learning" replace /> : <Register />} />
      <Route path="/dashboard" element={<Navigate to={user ? "/learning" : "/login"} replace />} />
      <Route path="/profile" element={<Navigate to={user ? "/learning" : "/login"} replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function PublicCatalog() {
  const initTheme = useThemeStore(state => state.initTheme)
  useEffect(() => { initTheme() }, [initTheme])

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <WebsitePreloader />
      <ScrollToTop />
      <AuthProvider><Catalog /></AuthProvider>
    </BrowserRouter>
  )
}
