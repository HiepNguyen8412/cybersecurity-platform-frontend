import { lazy, Suspense } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import ProtectedRoute from "./ProtectedRoute"
import PublicOnlyRoute from "./PublicOnlyRoute"
import PageLoadingFallback from "../components/common/PageLoadingFallback"
import ErrorBoundary from "../components/common/ErrorBoundary"

import PublicLayout from "../layouts/PublicLayout/PublicLayout"
import AppLayout from "../layouts/AppLayout/AppLayout"

// Lazy-Loaded Public Exploration Pages
const LandingPage = lazy(() => import("../pages/public/LandingPage"))
const Learning = lazy(() => import("../pages/learning/Learning"))
const LearningWorkspace = lazy(() => import("../pages/learning/LearningWorkspace"))
const LearningPaths = lazy(() => import("../pages/learning/LearningPaths"))
const Labs = lazy(() => import("../pages/labs/Labs"))
const Pricing = lazy(() => import("../pages/public/Pricing"))
const SecurityWorkbench = lazy(() => import("../pages/workbench/SecurityWorkbench"))
const CertificateVerify = lazy(() => import("../pages/public/CertificateVerify"))
const NotFound = lazy(() => import("../pages/public/NotFound"))

// Lazy-Loaded Auth Pages (PublicOnly)
const Login = lazy(() => import("../pages/auth/Login"))
const Register = lazy(() => import("../pages/auth/Register"))
const ForgotPassword = lazy(() => import("../pages/auth/ForgotPassword"))
const ResetPassword = lazy(() => import("../pages/auth/ResetPassword"))
const VerifyEmail = lazy(() => import("../pages/auth/VerifyEmail"))

// Lazy-Loaded Platform Authenticated Pages (Protected)
const Dashboard = lazy(() => import("../pages/dashboard/Dashboard"))
const Progress = lazy(() => import("../pages/progress/Progress"))
const Achievements = lazy(() => import("../pages/progress/Achievements"))
const Profile = lazy(() => import("../pages/profile/Profile"))
const Settings = lazy(() => import("../pages/settings/Settings"))

// Lazy-Loaded Admin SOC Control Center Pages
const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"))
const AdminUsers = lazy(() => import("../pages/admin/AdminUsers"))
const AdminLabs = lazy(() => import("../pages/admin/AdminLabs"))
const AdminCourses = lazy(() => import("../pages/admin/AdminCourses"))
const AdminCapstones = lazy(() => import("../pages/admin/AdminCapstones"))
const AdminAuditLogs = lazy(() => import("../pages/admin/AdminAuditLogs"))
const AdminAi = lazy(() => import("../pages/admin/AdminAi"))
const AdminSettings = lazy(() => import("../pages/admin/AdminSettings"))

function AppRoutes() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoadingFallback />}>
        <Routes>
          {/* ====================================================================
              1. Public Exploration & Academic Routes (PublicLayout with Header)
             ==================================================================== */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/learning" element={<Learning />} />
            <Route path="/learning/workspace" element={<LearningWorkspace />} />
            <Route path="/courses" element={<Navigate to="/learning" replace />} />
            <Route path="/learning-paths" element={<LearningPaths />} />
            <Route path="/paths" element={<Navigate to="/learning-paths" replace />} />
            <Route path="/labs" element={<Labs />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/workbench" element={<SecurityWorkbench />} />
            <Route path="/ai-workbench" element={<Navigate to="/workbench" replace />} />
            <Route path="/verify" element={<CertificateVerify />} />
            <Route path="/verify/:certificateCode" element={<CertificateVerify />} />
            <Route path="/certificates" element={<Navigate to="/verify" replace />} />
            <Route path="/video-preview" element={<Navigate to="/" replace />} />
            {/* Catch-all 404 Route within PublicLayout */}
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* ====================================================================
              2. Authentication Routes (Isolated, PublicOnly - Redirects if logged in)
             ==================================================================== */}
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
          </Route>

          {/* ====================================================================
              3. Authenticated Platform Layout Route (Protected Workspace)
             ==================================================================== */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/progress" element={<Progress />} />
              <Route path="/achievements" element={<Achievements />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />

              {/* Admin SOC Control Center Routes */}
              <Route element={<ProtectedRoute allowedRoles={["ROLE_ADMIN", "ADMIN"]} />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/dashboard" element={<Navigate to="/admin" replace />} />
                <Route path="/admin/users" element={<AdminUsers />} />
                <Route path="/admin/labs" element={<AdminLabs />} />
                <Route path="/admin/courses" element={<AdminCourses />} />
                <Route path="/admin/capstones" element={<AdminCapstones />} />
                <Route path="/admin/audit-logs" element={<AdminAuditLogs />} />
                <Route path="/admin/ai" element={<AdminAi />} />
                <Route path="/admin/settings" element={<AdminSettings />} />
              </Route>
            </Route>
          </Route>

          {/* ====================================================================
              4. Legacy Aliases / Backwards Compatibility
             ==================================================================== */}
          <Route path="/security-labs" element={<Navigate to="/labs" replace />} />
          <Route path="/threats" element={<Navigate to="/dashboard" replace />} />
          <Route path="/vulnerabilities" element={<Navigate to="/dashboard" replace />} />
          <Route path="/incidents" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}

export default AppRoutes
