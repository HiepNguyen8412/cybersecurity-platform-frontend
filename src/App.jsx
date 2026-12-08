import { useEffect } from "react"
import { BrowserRouter } from "react-router-dom"
import AppRoutes from "./routes/AppRoutes"
import ScrollToTop from "./components/common/ScrollToTop"
import ToastContainer from "./components/common/ToastContainer"
import WebsitePreloader from "./components/common/WebsitePreloader"
import { AuthProvider } from "./context/AuthContext"
import { LayoutProvider } from "./context/LayoutContext"
import useDocumentTitle from "./hooks/useDocumentTitle"
import useThemeStore from "./stores/useThemeStore"

function DocumentTitleSync() {
  useDocumentTitle()
  return null
}

function App() {
  const initTheme = useThemeStore((state) => state.initTheme)

  useEffect(initTheme, [initTheme])

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <DocumentTitleSync />
      <WebsitePreloader />
      <ScrollToTop />
      <AuthProvider>
        <LayoutProvider>
          <AppRoutes />
          <ToastContainer />
        </LayoutProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
