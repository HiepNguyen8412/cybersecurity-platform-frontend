import { useState, useRef, useEffect } from "react"
import { Link, useNavigate, useLocation } from "react-router-dom"
import { Mail, Lock, AlertCircle, ShieldCheck, ArrowRight, KeyRound, Check } from "lucide-react"
import AuthLayout from "../../layouts/AuthLayout/AuthLayout"
import { Button, Input, Checkbox } from "../../components/common"
import useAuth from "../../hooks/useAuth"
import { validateEmail, sanitizeReturnUrl } from "../../utils/validators"

/**
 * Production-ready Login page for CyberPath v2 ("Academic Research Atelier"):
 * - Anti-enumeration failure responses
 * - Duplicate submission prevention
 * - Safe returnUrl redirection
 * - Non-intrusive demo credential helper
 * - Accessible form labels and error bindings
 */
export function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(true)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDemoCopied, setIsDemoCopied] = useState(false)

  const { login, isLoading, authError, clearAuthError } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const emailInputRef = useRef(null)
  const demoTimerRef = useRef(null)

  // Clear auth errors when mounting and clean up demo timer on unmount
  useEffect(() => {
    clearAuthError()
    return () => {
      if (demoTimerRef.current) clearTimeout(demoTimerRef.current)
    }
  }, [clearAuthError])

  const validate = () => {
    const errors = {}

    const emailCheck = validateEmail(email)
    if (!emailCheck.isValid) {
      errors.email = emailCheck.error
    }

    if (!password) {
      errors.password = "Vui lòng nhập mật khẩu."
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError("")
    clearAuthError()

    if (isSubmitting || isLoading) return

    if (!validate()) return

    setIsSubmitting(true)
    try {
      const result = await login(email.trim(), password, rememberMe)

      if (result.success) {
        const destination = sanitizeReturnUrl(location.state?.from, "/")
        navigate(destination, { replace: true })
      } else {
        setFormError(result.error || "Email hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại thông tin.")
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  // Quick fill helper for local development only (stripped in production builds)
  const handleFillDemo = () => {
    if (!import.meta.env.DEV) return
    setEmail("hiep.nguyen@cyberpath.edu")
    setPassword("P@ssword123!")
    setFieldErrors({})
    setFormError("")
    setIsDemoCopied(true)
    if (demoTimerRef.current) clearTimeout(demoTimerRef.current)
    demoTimerRef.current = setTimeout(() => setIsDemoCopied(false), 2000)
  }

  const activeError = formError || authError
  const isBusy = isSubmitting || isLoading

  return (
    <AuthLayout>
      <div className="space-y-5">
        {/* Scholarly Header */}
        <div className="space-y-2 text-center">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-t-surface-2 border border-t-border text-[11px] font-mono-tech font-medium text-t-accent tracking-wide uppercase">
            <ShieldCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>Cổng Xác Thực Học Viên</span>
          </div>

          <h1 className="text-xl font-bold tracking-tight text-t-text">
            Đăng Nhập Nền Tảng
          </h1>
          <p className="text-xs sm:text-sm text-t-text-3 leading-relaxed">
            Nhập thông tin định danh để tiếp tục lộ trình nghiên cứu và thực nghiệm an ninh mạng.
          </p>
        </div>

        {/* Global Auth Error Banner */}
        {activeError && (
          <div
            role="alert"
            aria-live="assertive"
            className="p-3.5 rounded-xl bg-t-crit-bg border border-t-crit/25 dark:border-t-crit/30 text-xs text-t-crit flex items-start gap-2.5 animate-in fade-in"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-t-crit mt-0.5" aria-hidden="true" />
            <div className="flex-1">
              <span className="font-semibold block">Xác thực không thành công</span>
              <span>{activeError}</span>
            </div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-4 border-t border-t-border pt-4">
          <Input
            ref={emailInputRef}
            id="login-email"
            label="Địa chỉ Email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: "" }))
              if (formError) setFormError("")
            }}
            placeholder="hocvien@cyberpath.edu.vn"
            leftIcon={<Mail className="h-4 w-4 text-t-text-3" />}
            errorMessage={fieldErrors.email}
            disabled={isBusy}
          />

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="login-password"
                className="text-xs font-semibold text-t-text tracking-wide"
              >
                Mật khẩu <span className="text-t-crit ml-0.5" aria-hidden="true">*</span>
              </label>

              <Link
                to="/forgot-password"
                className="text-xs font-medium text-t-accent hover:text-t-accent-hover hover:underline transition-colors"
                tabIndex={isBusy ? -1 : 0}
              >
                Quên mật khẩu?
              </Link>
            </div>

            <Input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: "" }))
                if (formError) setFormError("")
              }}
              placeholder="••••••••"
              leftIcon={<Lock className="h-4 w-4 text-t-text-3" />}
              showPasswordToggle
              errorMessage={fieldErrors.password}
              disabled={isBusy}
            />
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <Checkbox
              id="remember-me"
              label={
                <span className="text-xs text-t-text-3">
                  Ghi nhớ phiên đăng nhập trên thiết bị này
                </span>
              }
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              disabled={isBusy}
            />
          </div>

          <div className="pt-1">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={isBusy}
              loadingText="Đang xác thực thông tin..."
              rightIcon={!isBusy ? <ArrowRight className="h-4 w-4" /> : null}
            >
              Đăng Nhập
            </Button>
          </div>
        </form>

        {/* Non-Intrusive Demo Credential Helper (Development Only) */}
        {import.meta.env.DEV && (
          <div className="p-3 rounded-xl bg-t-surface-2/75 dark:bg-t-surface-2 border border-t-border flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-t-surface border border-t-border text-t-accent">
                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
              <div className="flex flex-col text-left min-w-0">
                <span className="text-[11px] font-semibold text-t-text truncate">
                  Tài khoản trải nghiệm &middot; Hiệp Nguyễn
                </span>
                <span className="text-[10px] font-mono-tech text-t-text-3 truncate">
                  hiep.nguyen@cyberpath.edu
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleFillDemo}
              disabled={isBusy}
              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-t-surface border border-t-border-strong dark:border-t-border text-[11px] font-semibold text-t-accent hover:border-t-accent-hover hover:bg-t-hover transition-colors cursor-pointer disabled:opacity-50"
              title="Điền nhanh thông tin tài khoản mẫu"
            >
              {isDemoCopied ? (
                <>
                  <Check className="h-3 w-3 text-t-ok" aria-hidden="true" />
                  <span className="text-t-ok">Đã điền</span>
                </>
              ) : (
                <span>Điền nhanh</span>
              )}
            </button>
          </div>
        )}

        {/* Registration Link */}
        <p className="text-center text-xs text-t-text-3 pt-1">
          Chưa có tài khoản học viên?{" "}
          <Link
            to="/register"
            className="font-semibold text-t-accent hover:text-t-accent-hover hover:underline transition-colors"
          >
            Tạo tài khoản mới
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}

export default Login
