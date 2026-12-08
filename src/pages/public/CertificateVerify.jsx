import { certificateVerificationPath } from "../../utils/certificateUrl"
import { useState, useEffect, useCallback, useRef } from "react"
import { useParams, useSearchParams, useNavigate, Link } from "react-router-dom"
import {
  Search,
  ShieldCheck,
  ShieldAlert,
  SearchX,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  FileKey2,
  Hash,
  Calendar,
  UserCheck,
  Award,
  Link2,
  AlertTriangle,
  Loader2,
  ArrowRight,
  BookOpen,
  FileCheck2,
  RefreshCw,
} from "lucide-react"
import certificationService from "../../services/certificationService"
import { parseApiError } from "../../services/api"

function formatIssueDate(rawDate) {
  if (!rawDate) return "Không xác định"
  const parsed = new Date(rawDate)
  if (Number.isNaN(parsed.getTime())) return String(rawDate)
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed)
}

function getCertificateStatusMeta(record) {
  if (!record) {
    return {
      key: "NOT_FOUND",
      badgeText: "Không tìm thấy",
      Icon: SearchX,
      badgeClass:
        "bg-t-warn-bg text-t-warn border-t-warn/25 dark:border-t-warn/30",
      accentBorder: "border-t-warn/25 dark:border-t-warn/30",
    }
  }

  const status = String(record.verificationStatus || "").toUpperCase()

  if (status === "REVOKED" || (!status && record.revoked)) {
    return {
      key: "REVOKED",
      badgeText: "Đã thu hồi",
      Icon: ShieldAlert,
      badgeClass:
        "bg-t-crit-bg text-t-crit border-t-crit/25 dark:border-t-crit/30",
      accentBorder: "border-t-crit/25 dark:border-t-crit/30",
    }
  }

  if (status === "INVALID_SIGNATURE") {
    return {
      key: "INVALID_SIGNATURE",
      badgeText: "Chữ ký không hợp lệ",
      Icon: ShieldAlert,
      badgeClass:
        "bg-t-crit-bg text-t-crit border-t-crit/25 dark:border-t-crit/30",
      accentBorder: "border-t-crit/25 dark:border-t-crit/30",
    }
  }

  if (status === "VALID_SIGNATURE") {
    return {
      key: "VALID_SIGNATURE",
      badgeText: "Chữ ký hợp lệ",
      Icon: ShieldCheck,
      badgeClass:
        "bg-t-ok-bg text-t-ok border-t-ok/25 dark:border-t-ok/30",
      accentBorder: "border-t-ok/25 dark:border-t-ok/30",
    }
  }

  if (status === "REGISTRY_ONLY" || (!status && record.valid)) {
    return {
      key: "REGISTRY_ONLY",
      badgeText: "Đã tìm thấy trong sổ cấp chứng chỉ",
      Icon: FileCheck2,
      badgeClass:
        "bg-t-accent-bg text-t-accent border-t-accent/25 dark:border-t-accent/30",
      accentBorder: "border-t-accent/25 dark:border-t-accent/30",
    }
  }

  if (status === "ERROR") {
    return {
      key: "ERROR",
      badgeText: "Lỗi kết nối máy chủ",
      Icon: AlertTriangle,
      badgeClass:
        "bg-t-crit-bg text-t-crit border-t-crit/25 dark:border-t-crit/30",
      accentBorder: "border-t-crit/25 dark:border-t-crit/30",
    }
  }

  return {
    key: "NOT_FOUND",
    badgeText: "Không tìm thấy",
    Icon: SearchX,
    badgeClass:
      "bg-t-warn-bg text-t-warn border-t-warn/25 dark:border-t-warn/30",
    accentBorder: "border-t-warn/25 dark:border-t-warn/30",
  }
}

function sanitizeSafeErrorMessage(err) {
  const parsed = parseApiError(
    err,
    "Không thể kết nối tới cổng xác thực chính thức của máy chủ. Vui lòng thử lại sau."
  )
  if (/beancreation|unsatisfieddependency|jar:|nested:|exception|invocation of init/i.test(parsed)) {
    return "Cổng xác thực chứng chỉ trên máy chủ đang gặp sự cố tạm thời. Vui lòng thử lại sau."
  }
  return parsed
}

export function CertificateVerify() {
  const { certificateCode: paramCode } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const decodedParam = (paramCode ?? searchParams.get("code") ?? "").trim()
  const [inputCode, setInputCode] = useState(decodedParam)
  const [isVerifying, setIsVerifying] = useState(() => Boolean(decodedParam))
  const [verificationResult, setVerificationResult] = useState(null)
  const [sourceMode, setSourceMode] = useState(null) // "official" | "offline_error"
  const [isSignatureExpanded, setIsSignatureExpanded] = useState(false)
  const [copiedKey, setCopiedKey] = useState(null)

  const verifySeqRef = useRef(0)

  const fetchVerificationResult = useCallback(async (rawCode, seq, isCancelled = () => false) => {
    const cleanCode = String(rawCode || "").trim()
    if (!cleanCode) return

    try {
      const data = await certificationService.verifyCertificate(encodeURIComponent(cleanCode))
      if (isCancelled() || verifySeqRef.current !== seq) return

      const hasRecord = Boolean(
        data?.verificationStatus || data?.valid || data?.revoked || data?.recipientName
      )
      if (hasRecord) {
        setVerificationResult(data)
      } else {
        setVerificationResult(
          data || {
            valid: false,
            revoked: false,
            verificationStatus: "NOT_FOUND",
            certificateCode: cleanCode,
            recipientName: null,
            courseTitle: null,
            issueDate: null,
            sha256Hash: null,
            signature: null,
            statusMessage: "Mã chứng chỉ không tồn tại trên cơ sở dữ liệu xác thực.",
          }
        )
      }
      setSourceMode("official")
    } catch (err) {
      if (isCancelled() || verifySeqRef.current !== seq) return

      if (err?.response?.status === 404) {
        setVerificationResult({
          valid: false,
          revoked: false,
          verificationStatus: "NOT_FOUND",
          certificateCode: cleanCode,
          recipientName: null,
          courseTitle: null,
          issueDate: null,
          sha256Hash: null,
          signature: null,
          statusMessage: "Mã chứng chỉ không tồn tại trên cơ sở dữ liệu xác thực.",
        })
        setSourceMode("official")
      } else {
        setVerificationResult({
          valid: false,
          revoked: false,
          verificationStatus: "ERROR",
          certificateCode: cleanCode,
          recipientName: null,
          courseTitle: null,
          issueDate: null,
          sha256Hash: null,
          signature: null,
          statusMessage: sanitizeSafeErrorMessage(err),
        })
        setSourceMode("offline_error")
      }
    } finally {
      if (!isCancelled() && verifySeqRef.current === seq) {
        setIsVerifying(false)
      }
    }
  }, [])

  const executeVerification = useCallback(
    (rawCode) => {
      const cleanCode = String(rawCode || "").trim()
      if (!cleanCode) return
      const seq = ++verifySeqRef.current
      setIsVerifying(true)
      setIsSignatureExpanded(false)
      fetchVerificationResult(cleanCode, seq)
    },
    [fetchVerificationResult]
  )

  // Tự động xác thực khi mở trang có :certificateCode hoặc khi URL thay đổi
  useEffect(() => {
    let cancelled = false

    const syncAndVerify = async () => {
      await Promise.resolve()
      if (cancelled) return

      setInputCode(decodedParam)
      if (!decodedParam) {
        setIsVerifying(false)
        setVerificationResult(null)
        setSourceMode(null)
        return
      }

      const seq = ++verifySeqRef.current
      setIsVerifying(true)
      setIsSignatureExpanded(false)
      await fetchVerificationResult(decodedParam, seq, () => cancelled)
    }

    syncAndVerify()

    return () => {
      cancelled = true
    }
  }, [decodedParam, fetchVerificationResult])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const clean = inputCode.trim()
    if (!clean) return
    if (clean === decodedParam) {
      executeVerification(clean)
    } else {
      navigate(certificateVerificationPath(clean))
    }
  }

  const copyToClipboard = async (key, text) => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      window.setTimeout(() => setCopiedKey(null), 1800)
    } catch {
      // Bỏ qua nếu môi trường chặn clipboard
    }
  }

  const statusMeta = getCertificateStatusMeta(verificationResult)
  const StatusIcon = statusMeta.Icon
  const verificationUrl =
    typeof window !== "undefined" && verificationResult?.certificateCode
      ? new URL(import.meta.env.BASE_URL + certificateVerificationPath(verificationResult.certificateCode).slice(1), window.location.origin).href
      : ""

  return (
    <div className="w-full bg-t-bg text-t-text transition-colors duration-200 py-10 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* ====================================================================
            TIÊU ĐỀ CỔNG XÁC THỰC VĂN BẰNG HỌC THUẬT
           ==================================================================== */}
        <header className="space-y-4 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-t-surface-2 border border-t-border font-mono-tech text-[11px] uppercase tracking-[0.12em] text-t-accent">
            <FileKey2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>SỔ CÁI CHỨNG THỰC CÔNG KHAI // SHA-256 &amp; Ed25519</span>
          </div>

          <h1 className="page-title">
            Cổng Tra Cứu &amp; Xác Thực Chứng Chỉ Học Thuật
          </h1>

          <p className="font-sans text-sm sm:text-base text-t-text-3 leading-relaxed">
            Nhà tuyển dụng, giảng viên và tổ chức đối tác có thể kiểm tra trực tiếp tính hợp lệ, trạng thái thu hồi và chữ ký số Ed25519 của chứng chỉ Capstone CyberPath mà không cần đăng nhập.
          </p>
        </header>

        {/* ====================================================================
            KHUNG TRA CỨU MÃ ĐỊNH DANH CHỨNG CHỈ
           ==================================================================== */}
        <section className="rounded-xl bg-t-surface border border-t-border p-5 sm:p-7 space-y-4 shadow-xs">
          <form onSubmit={handleSearchSubmit} className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="certificate-verify-input"
                className="font-mono-tech text-[11px] uppercase tracking-wider text-t-text-3"
              >
                Mã định danh chứng chỉ (Certificate Serial Code)
              </label>
              <span className="font-mono-tech text-[11px] text-t-text-3">
                Định dạng chuẩn: CERT-CYBER-2026-* hoặc CP-2026-*
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-t-text-3 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="certificate-verify-input"
                  name="certificateCode"
                  type="text"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  placeholder="Nhập mã chứng chỉ, VD: CP-2026-WEB-8F4C3E19"
                  className="w-full pl-10 pr-4 py-3 rounded-lg bg-t-bg border border-t-border focus:outline-none focus:border-t-accent font-mono-tech text-xs sm:text-sm text-t-text placeholder:text-t-text-3"
                />
              </div>

              <button
                type="submit"
                disabled={isVerifying || !inputCode.trim()}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-t-accent hover:bg-t-accent-hover disabled:opacity-60 text-white font-sans font-semibold text-sm cursor-pointer transition-colors shrink-0"
              >
                {isVerifying ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Đang truy vấn...</span>
                  </>
                ) : (
                  <>
                    <span>Xác Thực</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* ====================================================================
            KẾT QUẢ XÁC THỰC — THẺ CHỨNG CHỈ LƯU TRỮ HỌC THUẬT
           ==================================================================== */}
        {isVerifying && (
          <div
            aria-busy="true"
            className="rounded-xl bg-t-surface border border-t-border p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 font-mono-tech text-xs text-t-accent">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Đang đối chiếu dữ liệu chứng chỉ trên sổ cái...</span>
              </span>
              <div className="h-6 w-48 rounded-full bg-t-surface-2" />
            </div>
            <div className="h-8 w-2/3 rounded bg-t-surface-2" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="h-16 rounded-lg bg-t-surface-2" />
              <div className="h-16 rounded-lg bg-t-surface-2" />
            </div>
            <div className="h-20 rounded-lg bg-t-surface-2" />
          </div>
        )}

        {!isVerifying && verificationResult && (
          <div className="space-y-4">
            {/* THẺ CHỨNG CHỈ LƯU TRỮ (ARCHIVAL ACADEMIC FOLIO CARD) */}
            <article
              className={`rounded-2xl bg-t-surface border ${statusMeta.accentBorder} p-2 sm:p-3 shadow-sm`}
            >
              <div className="rounded-xl border border-t-border bg-t-bg/60 dark:bg-t-bg/50 p-5 sm:p-8 space-y-6">
                {/* Hàng trạng thái & nguồn chứng thực */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-t-border">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-mono-tech text-xs font-semibold ${statusMeta.badgeClass}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5" />
                      <span>{statusMeta.badgeText}</span>
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-mono-tech text-[11px] font-medium ${
                        sourceMode === "official"
                          ? "bg-t-accent-bg text-t-accent border-t-accent/25"
                          : "bg-t-surface-2 text-t-text-3 border-t-border"
                      }`}
                    >
                      {sourceMode === "official"
                        ? "Xác Thực từ Máy Chủ Chính Thức"
                        : "Mất kết nối Máy chủ"}
                    </span>
                  </div>

                  {verificationUrl && (
                    <button
                      type="button"
                      onClick={() => copyToClipboard("url", verificationUrl)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-t-surface border border-t-border hover:border-t-accent-hover text-xs font-medium text-t-text cursor-pointer transition-colors"
                    >
                      {copiedKey === "url" ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-t-ok" />
                          <span>Đã sao chép URL xác thực</span>
                        </>
                      ) : (
                        <>
                          <Link2 className="h-3.5 w-3.5 text-t-accent" />
                          <span>Sao chép liên kết xác thực</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Nội dung chính của chứng chỉ */}
                {statusMeta.key === "ERROR" ? (
                  <div className="py-6 text-center space-y-4 max-w-lg mx-auto">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-t-crit-bg border border-t-crit/25 dark:border-t-crit/30 text-t-crit">
                      <AlertTriangle className="h-6 w-6" />
                    </div>
                    <h2 className="font-serif-editorial text-2xl font-medium text-t-text">
                      Không thể xác minh chứng chỉ lúc này
                    </h2>
                    <p className="text-sm text-t-text-3 leading-relaxed">
                      {verificationResult.statusMessage ||
                        "Không thể kết nối tới cổng xác thực chính thức của máy chủ. Vui lòng thử lại sau."}
                    </p>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => executeVerification(decodedParam || inputCode)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-t-accent hover:bg-t-accent-hover text-white font-semibold text-xs transition-colors cursor-pointer"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>Thử lại</span>
                      </button>
                    </div>
                  </div>
                ) : statusMeta.key === "NOT_FOUND" ? (
                  <div className="py-6 text-center space-y-3 max-w-lg mx-auto">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-t-warn-bg border border-t-warn/25 dark:border-t-warn/30 text-t-warn">
                      <SearchX className="h-6 w-6" />
                    </div>
                    <h2 className="font-serif-editorial text-2xl font-medium text-t-text">
                      Không tìm thấy hồ sơ cho mã {verificationResult.certificateCode}
                    </h2>
                    <p className="text-sm text-t-text-3 leading-relaxed">
                      {verificationResult.statusMessage ||
                        "Mã định danh này không tồn tại trên cơ sở dữ liệu chứng thực hoặc có thể đã bị nhập sai ký tự."}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Tiêu đề văn bằng */}
                    <div className="space-y-2">
                      <div className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-t-text-3">
                        HỌC VIỆN AN NINH MẠNG CYBERPATH // CHỨNG CHỈ HOÀN THÀNH CAPSTONE
                      </div>
                      <h2 className="font-serif-editorial text-2xl sm:text-3xl font-medium text-t-text leading-tight">
                        {verificationResult.courseTitle}
                      </h2>
                      <p className="text-xs sm:text-sm text-t-text-3">
                        {verificationResult.statusMessage}
                      </p>
                    </div>

                    {/* Lưới thông tin định danh học viên & ngày cấp */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="rounded-xl bg-t-surface border border-t-border p-4 space-y-1">
                        <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-t-text-3">
                          <UserCheck className="h-3.5 w-3.5 text-t-accent" />
                          <span>Học viên được cấp</span>
                        </div>
                        <div className="font-serif-editorial text-lg font-medium text-t-text">
                          {verificationResult.recipientName || "Không có dữ liệu"}
                        </div>
                      </div>

                      <div className="rounded-xl bg-t-surface border border-t-border p-4 space-y-1">
                        <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-t-text-3">
                          <Calendar className="h-3.5 w-3.5 text-t-accent" />
                          <span>Thời điểm cấp phát</span>
                        </div>
                        <div className="font-mono-tech text-xs sm:text-sm font-semibold text-t-text pt-1">
                          {formatIssueDate(verificationResult.issueDate)}
                        </div>
                      </div>

                      <div className="rounded-xl bg-t-surface border border-t-border p-4 space-y-1">
                        <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-t-text-3">
                          <Award className="h-3.5 w-3.5 text-t-accent" />
                          <span>Mã định danh (Serial)</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="font-mono-tech text-xs font-semibold text-t-accent truncate">
                            {verificationResult.certificateCode}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              copyToClipboard("code", verificationResult.certificateCode)
                            }
                            aria-label="Sao chép mã chứng chỉ"
                            className="p-1 rounded hover:bg-t-hover text-t-text-3 hover:text-t-text cursor-pointer"
                          >
                            {copiedKey === "code" ? (
                              <Check className="h-3.5 w-3.5 text-t-ok" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Dấu vân tay toàn vẹn SHA-256 */}
                    {verificationResult.sha256Hash && (
                      <div className="rounded-xl bg-t-surface border border-t-border p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-t-text-3">
                            <Hash className="h-3.5 w-3.5 text-t-accent" />
                            <span>Dấu vân tay Toàn vẹn (SHA-256 Digest)</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => copyToClipboard("sha256", verificationResult.sha256Hash)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-t-accent hover:underline cursor-pointer"
                          >
                            {copiedKey === "sha256" ? (
                              <>
                                <Check className="h-3 w-3" />
                                <span>Đã sao chép SHA-256</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>Sao chép Hash</span>
                              </>
                            )}
                          </button>
                        </div>
                        <div className="font-mono-tech text-xs text-t-text bg-t-bg border border-t-border rounded-lg px-3 py-2.5 break-all">
                          {verificationResult.sha256Hash}
                        </div>
                      </div>
                    )}

                    {/* Khối chữ ký số Ed25519 có thể mở rộng / thu gọn */}
                    {verificationResult.signature && (
                      <div className="rounded-xl bg-t-surface border border-t-border overflow-hidden">
                        <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 bg-t-bg dark:bg-t-surface-2">
                          <button
                            type="button"
                            onClick={() => setIsSignatureExpanded((prev) => !prev)}
                            aria-expanded={isSignatureExpanded}
                            className="inline-flex items-center gap-2 text-xs font-mono-tech font-semibold text-t-text cursor-pointer"
                          >
                            <FileKey2 className="h-4 w-4 text-t-accent" />
                            <span>
                              {isSignatureExpanded
                                ? `Thu gọn Chữ ký số (${verificationResult.signatureAlgorithm || "Ed25519"})`
                                : `Xem Chữ ký số (${verificationResult.signatureAlgorithm || "Ed25519"})`}
                            </span>
                            {isSignatureExpanded ? (
                              <ChevronUp className="h-4 w-4 text-t-text-3" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-t-text-3" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => copyToClipboard("signature", verificationResult.signature)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-t-accent hover:underline cursor-pointer"
                          >
                            {copiedKey === "signature" ? (
                              <>
                                <Check className="h-3 w-3" />
                                <span>Đã sao chép chữ ký</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>Sao chép chữ ký</span>
                              </>
                            )}
                          </button>
                        </div>

                        {isSignatureExpanded && (
                          <div className="p-4 border-t border-t-border bg-t-terminal-bg">
                            <pre className="m-0 font-mono-tech text-[11px] leading-relaxed text-t-terminal-text overflow-x-auto whitespace-pre-wrap break-all">
                              {verificationResult.signature}
                            </pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </article>
          </div>
        )}

        {/* ====================================================================
            TRẠNG THÁI MẶC ĐỊNH TRƯỚC KHI TRA CỨU & HƯỚNG DẪN XÁC MINH
           ==================================================================== */}
        {!isVerifying && !verificationResult && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-xl bg-t-surface border border-t-border p-5 space-y-2">
              <div className="font-mono-tech text-[11px] text-t-accent">
                01 // MÃ BĂM TOÀN VẸN
              </div>
              <h2 className="font-serif-editorial text-lg font-medium text-t-text">
                Đối chiếu SHA-256
              </h2>
              <p className="text-xs text-t-text-3 leading-relaxed">
                Mỗi chứng chỉ Capstone đều gắn mã băm SHA-256 duy nhất sinh từ mã định danh, hồ sơ học viên, khóa học và dấu thời gian phát hành.
              </p>
            </div>

            <div className="rounded-xl bg-t-surface border border-t-border p-5 space-y-2">
              <div className="font-mono-tech text-[11px] text-t-accent">
                02 // CHỮ KÝ SỐ ED25519
              </div>
              <h2 className="font-serif-editorial text-lg font-medium text-t-text">
                Xác minh Chữ ký Ed25519
              </h2>
              <p className="text-xs text-t-text-3 leading-relaxed">
                Chữ ký số Ed25519 trên payload chứng chỉ giúp máy chủ xác thực tính toàn vẹn và phát hiện mọi hành vi chỉnh sửa dữ liệu trái phép.
              </p>
            </div>

            <div className="rounded-xl bg-t-surface border border-t-border p-5 space-y-2">
              <div className="font-mono-tech text-[11px] text-t-accent">
                03 // KIỂM TRA THU HỒI
              </div>
              <h2 className="font-serif-editorial text-lg font-medium text-t-text">
                Trạng thái Thu hồi Thời gian thực
              </h2>
              <p className="text-xs text-t-text-3 leading-relaxed">
                Hệ thống phân biệt rõ chứng chỉ <strong className="font-semibold text-t-text">Chữ ký hợp lệ</strong>, <strong className="font-semibold text-t-text">Đã tìm thấy trong sổ cấp chứng chỉ</strong>, <strong className="font-semibold text-t-text">Chữ ký không hợp lệ</strong> và <strong className="font-semibold text-t-text">Đã thu hồi</strong> trực tiếp từ sổ cái API.
              </p>
            </div>
          </section>
        )}

        {/* Chân trang liên kết học thuật */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-t-text-3">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-t-accent" />
            <span>Tiêu chuẩn đánh giá Capstone tuân theo NIST NICE SP 800-181 &amp; OWASP ASVS.</span>
          </span>
          <Link
            to="/learning-paths"
            className="font-medium text-t-accent hover:underline"
          >
            Xem lộ trình cấp chứng chỉ →
          </Link>
        </div>
      </div>
    </div>
  )
}

export default CertificateVerify
