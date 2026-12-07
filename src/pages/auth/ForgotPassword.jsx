import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import {
  Mail,
  ArrowLeft,
  MailCheck,
  RefreshCw,
  ArrowRight,
  AlertCircle,
  KeyRound,
  FileText,
} from "lucide-react"
import AuthLayout from "../../layouts/AuthLayout/AuthLayout"
import { Button, Input } from "../../components/common"
import api, { parseApiError } from "../../services/api"
import { validateEmail } from "../../utils/validators"

/**
 * Production-ready Forgot Password recovery flow ("Academic Research Atelier"):
 * - Anti-enumeration request handling
 * - Resend cooldown timer to mitigate rate-limit abuse
 * - Safe state management without exposing token credentials
 */
export function ForgotPassword() {
  const [email, setEmail] = useState("")
  const [fieldError, setFieldError] = useState("")
  const [formError, setFormError] = useState("")
  const [isSuccess, setIsSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)

  useEffect(() => {
    let timer
    if (resendCooldown > 0) {
      timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000)
    }
    return () => clearTimeout(timer)
  }, [resendCooldown])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFieldError("")
    setFormError("")

    if (isLoading) return

    const emailCheck = validateEmail(email)
    if (!emailCheck.isValid) {
      setFieldError(emailCheck.error)
      return
    }

    const cleanEmail = email.trim().toLowerCase()
    setIsLoading(true)
    try {
      await api.post("/auth/forgot-password", { email: cleanEmail })
      setIsSuccess(true)
      setResendCooldown(30)
    } catch (err) {
      setFormError(
        parseApiError(err, "Không thể xử lý yêu cầu đặt lại mật khẩu. Vui lòng thử lại sau.")
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleResend = async () => {
    if (resendCooldown > 0 || isLoading) return
    setFormError("")

    const cleanEmail = email.trim().toLowerCase()
    setIsLoading(true)
    try {
      await api.post("/auth/forgot-password", { email: cleanEmail })
      setResendCooldown(30)
    } catch (err) {
      setFormError(
        parseApiError(err, "Không thể gửi lại liên kết khôi phục. Vui lòng thử lại sau.")
      )
    } finally {
      setIsLoading(false)
    }
  }

  const inputSurfaceClass = fieldError
    ? "dark:bg-t-bg/80 dark:text-t-text dark:placeholder:text-t-text-3"
    : "border-t-border-strong dark:bg-t-bg/80 dark:border-t-border dark:text-t-text dark:placeholder:text-t-text-3 focus:border-t-accent dark:focus:ring-t-accent/20"

  return (
    <AuthLayout>
      <div className="space-y-5">
        {/* Back Link */}
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-t-text-3 hover:text-t-text transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Quay lại trang đăng nhập</span>
        </Link>

        {formError && (
          <div
            role="alert"
            aria-live="assertive"
            className="p-3.5 rounded-xl bg-t-crit-bg border border-t-crit/25 dark:border-t-crit/30 text-xs text-t-crit flex items-start gap-2.5 animate-in fade-in"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-t-crit mt-0.5" aria-hidden="true" />
            <div className="flex-1">
              <span className="font-semibold block">Lỗi yêu cầu</span>
              <span>{formError}</span>
            </div>
          </div>
        )}

        {!isSuccess ? (
          /* Initial Request Form State */
          <div className="space-y-5">
            <div className="space-y-2 text-center">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-t-surface-2 border border-t-border text-[11px] font-mono-tech font-medium text-t-accent tracking-wide uppercase">
                <KeyRound className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Khôi Phục Thông Tin Đăng Nhập</span>
              </div>

              <h1 className="text-xl font-bold tracking-tight text-t-text">
                Đặt Lại Mật Khẩu
              </h1>
              <p className="text-xs sm:text-sm text-t-text-3 leading-relaxed">
                Nhập địa chỉ email đã đăng ký để nhận liên kết khôi phục an toàn sử dụng một lần.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4 border-t border-t-border pt-4">
              <Input
                id="reset-email"
                label="Địa chỉ Email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  if (fieldError) setFieldError("")
                  if (formError) setFormError("")
                }}
                placeholder="hocvien@cyberpath.edu.vn"
                leftIcon={<Mail className="h-4 w-4 text-t-text-3" />}
                errorMessage={fieldError}
                disabled={isLoading}
                className={inputSurfaceClass}
              />

              <div className="p-3 rounded-xl bg-t-surface-2/75 dark:bg-t-surface-2 border border-t-border text-[11px] text-t-text-3 flex items-start gap-2">
                <FileText className="h-3.5 w-3.5 text-t-text-3 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Lưu ý bảo mật: Liên kết đặt lại mật khẩu là thông tin xác thực sử dụng một lần và tự động hết hạn sau 15 phút.
                </span>
              </div>

              <div className="pt-1">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  isLoading={isLoading}
                  loadingText="Đang gửi liên kết..."
                  rightIcon={!isLoading ? <ArrowRight className="h-4 w-4" /> : null}
                >
                  Gửi Liên Kết Khôi Phục
                </Button>
              </div>
            </form>
          </div>
        ) : (
          /* Anti-Enumeration Success State */
          <div className="space-y-5 animate-in fade-in duration-200">
            <div className="flex h-14 w-14 mx-auto items-center justify-center rounded-2xl bg-t-surface-2 text-t-accent border border-t-border">
              <MailCheck className="h-7 w-7 stroke-[2]" aria-hidden="true" />
            </div>

            <div className="space-y-2 text-center">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-t-ok-bg border border-t-ok/25 dark:border-t-ok/30 text-[11px] font-mono-tech font-medium text-t-ok tracking-wide uppercase">
                <span>Đã Tiếp Nhận Yêu Cầu</span>
              </div>

              <h1 className="text-xl font-bold tracking-tight text-t-text">
                Kiểm Tra Hộp Thư Của Bạn
              </h1>
              <p className="text-xs sm:text-sm text-t-text-3 leading-relaxed">
                Nếu tài khoản trùng khớp với{" "}
                <span className="font-mono-tech font-semibold text-t-text">
                  {email.trim().toLowerCase()}
                </span>
                , liên kết đặt lại mật khẩu an toàn đã được gửi tới hộp thư của bạn.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-t-surface-2/75 dark:bg-t-surface-2 border border-t-border text-xs text-t-text-3 space-y-1">
              <p className="font-semibold text-t-text">Lưu ý bảo mật:</p>
              <p>
                Liên kết chỉ có hiệu lực một lần trong 15 phút. Vui lòng kiểm tra cả hộp thư đến và thư mục thư rác (Spam).
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <Button
                variant="outline"
                size="md"
                fullWidth
                onClick={handleResend}
                disabled={resendCooldown > 0 || isLoading}
                isLoading={isLoading}
                leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              >
                {resendCooldown > 0
                  ? `Gửi lại sau ${resendCooldown}s`
                  : "Gửi lại liên kết khôi phục"}
              </Button>
            </div>
          </div>
        )}

        {/* Back to sign in prompt */}
        <p className="text-center text-xs text-t-text-3 pt-3 border-t border-t-border">
          Bạn đã nhớ lại mật khẩu?{" "}
          <Link
            to="/login"
            className="font-semibold text-t-accent hover:text-t-accent-hover hover:underline transition-colors"
          >
            Đăng nhập ngay
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}

export default ForgotPassword
