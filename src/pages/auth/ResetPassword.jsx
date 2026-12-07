import { useState, useEffect } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { Lock, CheckCircle2, ArrowRight, AlertTriangle, AlertCircle, KeyRound, ShieldCheck } from "lucide-react"
import AuthLayout from "../../layouts/AuthLayout/AuthLayout"
import { Button, Input } from "../../components/common"
import PasswordStrength from "../../components/auth/PasswordStrength"
import api, { parseApiError } from "../../services/api"
import { validatePassword } from "../../utils/validators"

/**
 * Production-ready Reset Password page ("Academic Research Atelier"):
 * - Token presence and validity checks
 * - URL token scrubbing to avoid history/referer leakage
 * - Clear expired/invalid token fallback states
 * - Strict password complexity validation with live match verification
 */
export function ResetPassword() {
  const [searchParams] = useSearchParams()
  const [token] = useState(() => searchParams.get("token") || "")

  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState("")
  const isTokenInvalid = !token
  const [isSuccess, setIsSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const navigate = useNavigate()

  // Scrub sensitive single-use token from URL bar
  useEffect(() => {
    if (token && window.history && window.history.replaceState) {
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  }, [token])

  const validate = () => {
    const errors = {}

    const passwordCheck = validatePassword(password)
    if (!passwordCheck.isValid) {
      errors.password = passwordCheck.error
    }

    if (!confirmPassword) {
      errors.confirmPassword = "Vui lòng xác nhận mật khẩu mới."
    } else if (password !== confirmPassword) {
      errors.confirmPassword = "Mật khẩu xác nhận không khớp."
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError("")

    if (isSubmitting) return

    if (!validate()) return

    setIsSubmitting(true)
    try {
      await api.post("/auth/reset-password", { token, newPassword: password })
      setIsSuccess(true)
      setPassword("")
      setConfirmPassword("")
    } catch (err) {
      setFormError(
        parseApiError(err, "Không thể đặt lại mật khẩu. Liên kết có thể đã hết hạn hoặc không hợp lệ.")
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const isBusy = isSubmitting
  const isPasswordMatch = confirmPassword.length > 0 && password === confirmPassword

  return (
    <AuthLayout>
      <div className="space-y-5">
        {/* State 1: Invalid / Expired Token */}
        {isTokenInvalid && !isSuccess ? (
          <div className="space-y-5 text-center animate-in fade-in duration-200">
            <div className="flex h-14 w-14 mx-auto items-center justify-center rounded-2xl bg-t-warn-bg text-t-warn border border-t-warn/25 dark:border-t-warn/30">
              <AlertTriangle className="h-7 w-7 stroke-[2]" aria-hidden="true" />
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-t-warn-bg border border-t-warn/25 dark:border-t-warn/30 text-[11px] font-mono-tech font-medium text-t-warn tracking-wide uppercase">
                <span>Cảnh Báo Bảo Mật</span>
              </div>

              <h1 className="text-xl font-bold tracking-tight text-t-text">
                Liên Kết Không Hợp Lệ Hoặc Đã Hết Hạn
              </h1>
              <p className="text-xs sm:text-sm text-t-text-3 leading-relaxed max-w-sm mx-auto">
                Để bảo vệ an toàn tài khoản học viên, mã token khôi phục mật khẩu chỉ có giá trị sử dụng một lần và hết hạn sau 15 phút.
              </p>
            </div>

            <div className="pt-2">
              <Link to="/forgot-password" className="block">
                <Button variant="primary" size="lg" fullWidth>
                  Yêu Cầu Gửi Lại Liên Kết Mới
                </Button>
              </Link>
            </div>

            <p className="text-center text-xs text-t-text-3 pt-3 border-t border-t-border">
              Đã nhớ lại mật khẩu của bạn?{" "}
              <Link
                to="/login"
                className="font-semibold text-t-accent hover:text-t-accent-hover hover:underline transition-colors"
              >
                Đăng nhập ngay
              </Link>
            </p>
          </div>
        ) : !isSuccess ? (
          /* State 2: Active Reset Password Form */
          <div className="space-y-5">
            <div className="space-y-2 text-center">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-t-surface-2 border border-t-border text-[11px] font-mono-tech font-medium text-t-accent tracking-wide uppercase">
                <KeyRound className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Mã Token Một Lần Hợp Lệ</span>
              </div>

              <h1 className="text-xl font-bold tracking-tight text-t-text">
                Thiết Lập Mật Khẩu Mới
              </h1>
              <p className="text-xs sm:text-sm text-t-text-3 leading-relaxed">
                Tạo mật khẩu mới có độ bảo mật cao cho tài khoản học viên của bạn để hoàn tất khôi phục.
              </p>
            </div>

            {formError && (
              <div
                role="alert"
                aria-live="assertive"
                className="p-3.5 rounded-xl bg-t-crit-bg border border-t-crit/25 dark:border-t-crit/30 text-xs text-t-crit flex items-start gap-2.5 animate-in fade-in"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-t-crit mt-0.5" aria-hidden="true" />
                <div className="flex-1">
                  <span className="font-semibold block">Lỗi cập nhật mật khẩu</span>
                  <span>{formError}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4 border-t border-t-border pt-4">
              <div className="space-y-1.5">
                <Input
                  id="new-password"
                  label="Mật khẩu mới"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: "" }))
                    if (formError) setFormError("")
                  }}
                  placeholder="Nhập mật khẩu mới an toàn..."
                  leftIcon={<Lock className="h-4 w-4 text-t-text-3" />}
                  showPasswordToggle
                  errorMessage={fieldErrors.password}
                  disabled={isBusy}
                />

                <div className="dark:[&_.bg-t-surface-2]:bg-white/10 dark:[&_.text-t-text-3]:text-t-text-3 dark:[&_.text-t-ok]:text-emerald-400">
                  <PasswordStrength password={password} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="confirm-new-password"
                    className="text-xs font-semibold text-t-text tracking-wide"
                  >
                    Xác nhận mật khẩu mới <span className="text-t-crit ml-0.5" aria-hidden="true">*</span>
                  </label>

                  {isPasswordMatch && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-t-ok animate-in fade-in">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      <span>Mật khẩu trùng khớp</span>
                    </span>
                  )}
                </div>

                <Input
                  id="confirm-new-password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value)
                    if (fieldErrors.confirmPassword) setFieldErrors((prev) => ({ ...prev, confirmPassword: "" }))
                    if (formError) setFormError("")
                  }}
                  placeholder="Nhập lại mật khẩu mới..."
                  leftIcon={<Lock className="h-4 w-4 text-t-text-3" />}
                  showPasswordToggle
                  errorMessage={fieldErrors.confirmPassword}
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
                  loadingText="Đang cập nhật mật khẩu..."
                  rightIcon={!isBusy ? <ArrowRight className="h-4 w-4" /> : null}
                >
                  Cập Nhật Mật Khẩu &amp; Đăng Nhập
                </Button>
              </div>
            </form>
          </div>
        ) : (
          /* State 3: Password Successfully Updated */
          <div className="space-y-5 text-center animate-in fade-in duration-200">
            <div className="flex h-14 w-14 mx-auto items-center justify-center rounded-2xl bg-t-ok-bg text-t-ok border border-t-ok/25 dark:border-t-ok/30">
              <CheckCircle2 className="h-7 w-7 stroke-[2]" aria-hidden="true" />
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-t-ok-bg border border-t-ok/25 dark:border-t-ok/30 text-[11px] font-mono-tech font-medium text-t-ok tracking-wide uppercase">
                <ShieldCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Bảo Mật Thành Công</span>
              </div>

              <h1 className="text-xl font-bold tracking-tight text-t-text">
                Mật Khẩu Đã Được Cập Nhật
              </h1>
              <p className="text-xs sm:text-sm text-t-text-3 leading-relaxed max-w-sm mx-auto">
                Mật khẩu tài khoản của bạn đã được thay đổi an toàn. Bạn hiện có thể đăng nhập bằng mật khẩu mới vừa thiết lập.
              </p>
            </div>

            <div className="pt-2">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                rightIcon={<ArrowRight className="h-4 w-4" />}
                onClick={() => navigate("/login", { replace: true })}
              >
                Đăng Nhập Với Mật Khẩu Mới
              </Button>
            </div>
          </div>
        )}

        {/* Back to sign in link */}
        {!isSuccess && !isTokenInvalid && (
          <p className="text-center text-xs text-t-text-3 pt-3 border-t border-t-border">
            Vẫn nhớ mật khẩu hiện tại?{" "}
            <Link
              to="/login"
              className="font-semibold text-t-accent hover:text-t-accent-hover hover:underline transition-colors"
            >
              Đăng nhập ngay
            </Link>
          </p>
        )}
      </div>
    </AuthLayout>
  )
}

export default ResetPassword
