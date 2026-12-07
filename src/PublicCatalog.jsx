import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom"
import { Shield } from "lucide-react"
import { AuthProvider } from "./context/AuthContext"
import useAuth from "./hooks/useAuth"
import ScrollToTop from "./components/common/ScrollToTop"
import LearningWorkspace from "./pages/learning/LearningWorkspace"
import LearningPaths from "./pages/learning/LearningPaths"
import Login from "./pages/auth/Login"
import Register from "./pages/auth/Register"

function Catalog() {
  const { user, isInitializing, logout } = useAuth()
  return <>
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center gap-5 px-5 py-4 text-sm">
        <Link to="/" className="mr-auto flex items-center gap-2 text-xl font-bold"><Shield className="text-blue-700" />CyberPath</Link>
        <Link to="/learning-paths">Lộ trình</Link>
        <Link to="/learning">Khóa học</Link>
        {user ? <button onClick={logout}>Đăng xuất</button> : <Link to="/login">Đăng nhập</Link>}
      </nav>
    </header>
    <main>
      {isInitializing ? <p className="p-6" role="status">Đang tải…</p> :
        <Routes>
          <Route path="/" element={<LearningWorkspace />} />
          <Route path="/learning" element={<LearningWorkspace />} />
          <Route path="/learning/:courseId" element={<LearningWorkspace />} />
          <Route path="/learning-paths" element={<LearningPaths />} />
          <Route path="/labs" element={<p className="mx-auto max-w-4xl p-8">Phòng thực hành đang được chuẩn bị. <Link to="/learning" className="text-blue-700">Xem khóa học</Link></p>} />
          <Route path="/login" element={user ? <Navigate to="/learning" replace /> : <Login />} />
          <Route path="/register" element={user ? <Navigate to="/learning" replace /> : <Register />} />
          <Route path="/forgot-password" element={<p className="p-8">Chức năng khôi phục qua email đang được chuẩn bị. <Link to="/login" className="text-blue-700">Đăng nhập</Link></p>} />
          <Route path="*" element={<Navigate to="/learning" replace />} />
        </Routes>}
    </main>
  </>
}

export default function PublicCatalog() {
  return <BrowserRouter basename={import.meta.env.BASE_URL}>
    <ScrollToTop />
    <AuthProvider><Catalog /></AuthProvider>
  </BrowserRouter>
}
