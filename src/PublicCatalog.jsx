import { BrowserRouter, Link, NavLink, Route, Routes } from "react-router-dom"
import { Shield } from "lucide-react"
import Learning from "./pages/learning/Learning"
import LearningPaths from "./pages/learning/LearningPaths"
import ScrollToTop from "./components/common/ScrollToTop"

function WorkspaceNotice() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="text-3xl font-bold">Workspace coming soon</h1>
      <p className="my-4 text-slate-600">
        You can explore the course catalog and learning paths now. Sign-in,
        hands-on labs and progress tracking will open when the API is available.
      </p>
      <Link to="/learning" className="font-semibold text-blue-700">Browse courses</Link>
    </section>
  )
}

export default function PublicCatalog() {
  const navClass = ({ isActive }) => isActive ? "font-bold text-blue-700" : "text-slate-600 hover:text-blue-700"
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ScrollToTop />
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <Shield className="h-6 w-6 text-blue-700" aria-hidden="true" /> CyberPath
          </Link>
          <nav aria-label="Catalog" className="flex gap-5 text-sm">
            <NavLink to="/learning-paths" className={navClass}>Learning paths</NavLink>
            <NavLink to="/learning" className={navClass}>Courses</NavLink>
          </nav>
        </div>
      </header>
      <p className="border-b border-blue-100 bg-blue-50 px-5 py-2 text-center text-sm text-slate-700">
        Public preview · Course progress is sample data. Sign-in and labs are coming soon.
      </p>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Routes>
          <Route path="/" element={<LearningPaths />} />
          <Route path="/learning-paths" element={<LearningPaths />} />
          <Route path="/learning" element={<Learning />} />
          <Route path="*" element={<WorkspaceNotice />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
