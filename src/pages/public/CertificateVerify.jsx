import { useState, useEffect, useCallback, useRef } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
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
        "bg-amber-50 dark:bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-500/30",
      accentBorder: "border-amber-300/80 dark:border-amber-500/30",
    }
  }

  const status = String(record.verificationStatus || "").toUpperCase()

  if (status === "REVOKED" || (!status && record.revoked)) {
    return {
      key: "REVOKED",
      badgeText: "Đã thu hồi",
      Icon: ShieldAlert,
      badgeClass:
        "bg-rose-50 dark:bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30",
      accentBorder: "border-rose-300/80 dark:border-rose-500/30",
    }
  }

  if (status === "INVALID_SIGNATURE") {
    return {
      key: "INVALID_SIGNATURE",
      badgeText: "Chữ ký không hợp lệ",
      Icon: ShieldAlert,
      badgeClass:
        "bg-rose-50 dark:bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30",
      accentBorder: "border-rose-300/80 dark:border-rose-500/30",
    }
  }

  if (status === "VALID_SIGNATURE") {
    return {
      key: "VALID_SIGNATURE",
      badgeText: "Chữ ký hợp lệ",
      Icon: ShieldCheck,
      badgeClass:
        "bg-emerald-50 dark:bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30",
      accentBorder: "border-emerald-300/80 dark:border-emerald-500/30",
    }
  }

  if (status === "REGISTRY_ONLY" || (!status && record.valid)) {
    return {
      key: "REGISTRY_ONLY",
      badgeText: "Đã tìm thấy trong sổ cấp chứng chỉ",
      Icon: FileCheck2,
      badgeClass:
        "bg-blue-50 dark:bg-blue-500/12 text-[#1D4ED8] dark:text-[#93C5FD] border-blue-200 dark:border-blue-500/30",
      accentBorder: "border-blue-300/80 dark:border-blue-500/30",
    }
  }

  return {
    key: "NOT_FOUND",
    badgeText: "Không tìm thấy",
    Icon: SearchX,
    badgeClass:
      "bg-amber-50 dark:bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-500/30",
    accentBorder: "border-amber-300/80 dark:border-amber-500/30",
  }
}

export function CertificateVerify() {
  const { certificateCode: paramCode } = useParams()
  const navigate = useNavigate()

  const decodedParam = paramCode ? decodeURIComponent(paramCode).trim() : ""
  const [prevParam, setPrevParam] = useState(decodedParam)
  const [inputCode, setInputCode] = useState(decodedParam)
  const [isVerifying, setIsVerifying] = useState(() => Boolean(decodedParam))
  const [verificationResult, setVerificationResult] = useState(null)
  const [sourceMode, setSourceMode] = useState(null) // "official" | "offline_error"
  const [isSignatureExpanded, setIsSignatureExpanded] = useState(false)
  const [copiedKey, setCopiedKey] = useState(null)

  const verifySeqRef = useRef(0)

  if (decodedParam !== prevParam) {
    setPrevParam(decodedParam)
    setInputCode(decodedParam)
    if (decodedParam) {
      setIsVerifying(true)
      setIsSignatureExpanded(false)
    } else {
      setIsVerifying(false)
      setVerificationResult(null)
      setSourceMode(null)
    }
  }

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
          verificationStatus: "NOT_FOUND",
          certificateCode: cleanCode,
          recipientName: null,
          courseTitle: null,
          issueDate: null,
          sha256Hash: null,
          signature: null,
          statusMessage: parseApiError(
            err,
            "Không thể kết nối tới cổng xác thực chính thức của máy chủ. Vui lòng thử lại sau."
          ),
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
    if (!decodedParam) return undefined
    let cancelled = false
    const seq = ++verifySeqRef.current
    fetchVerificationResult(decodedParam, seq, () => cancelled)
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
      navigate(`/verify/${encodeURIComponent(clean)}`)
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
      ? `${window.location.origin}${import.meta.env.BASE_URL}verify/${encodeURIComponent(verificationResult.certificateCode)}`
      : ""

  return (
    <div className="w-full bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#0F172A] dark:text-[#F1F5F9] transition-colors duration-200 py-10 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* ====================================================================
            TIÊU ĐỀ CỔNG XÁC THỰC VĂN BẰNG HỌC THUẬT
           ==================================================================== */}
        <header className="space-y-4 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#F3F1EC] dark:bg-[#161C2A] border border-[#E5E2DC] dark:border-white/[0.08] font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#1D4ED8] dark:text-[#38BDF8]">
            <FileKey2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>SỔ CÁI CHỨNG THỰC CÔNG KHAI // SHA-256 &amp; Ed25519</span>
          </div>

          <h1 className="font-serif-editorial text-3xl sm:text-4xl lg:text-[2.75rem] font-medium tracking-[-0.02em] leading-[1.12] text-[#0F172A] dark:text-[#F1F5F9]">
            Cổng Tra Cứu &amp; Xác Thực Chứng Chỉ Học Thuật
          </h1>

          <p className="font-sans text-sm sm:text-base text-[#475569] dark:text-[#94A3B8] leading-relaxed">
            Nhà tuyển dụng, giảng viên và tổ chức đối tác có thể kiểm tra trực tiếp tính hợp lệ, trạng thái thu hồi và chữ ký số Ed25519 của chứng chỉ Capstone CyberPath mà không cần đăng nhập.
          </p>
        </header>

        {/* ====================================================================
            KHUNG TRA CỨU MÃ ĐỊNH DANH CHỨNG CHỈ
           ==================================================================== */}
        <section className="rounded-xl bg-white dark:bg-[#121722] border border-[#E5E2DC] dark:border-white/[0.08] p-5 sm:p-7 space-y-4 shadow-xs">
          <form onSubmit={handleSearchSubmit} className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="certificate-verify-input"
                className="font-mono-tech text-[11px] uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]"
              >
                Mã định danh chứng chỉ (Certificate Serial Code)
              </label>
              <span className="font-mono-tech text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                Định dạng chuẩn: CERT-CYBER-2026-* hoặc CP-2026-*
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-[#64748B] dark:text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="certificate-verify-input"
                  name="certificateCode"
                  type="text"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  placeholder="Nhập mã chứng chỉ, VD: CP-2026-WEB-8F4C3E19"
                  className="w-full pl-10 pr-4 py-3 rounded-lg bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#E5E2DC] dark:border-white/[0.12] focus:outline-none focus:border-[#1D4ED8] dark:focus:border-[#3B82F6] font-mono-tech text-xs sm:text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B]"
                />
              </div>

              <button
                type="submit"
                disabled={isVerifying || !inputCode.trim()}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] disabled:opacity-60 text-white font-sans font-semibold text-sm cursor-pointer transition-colors shrink-0"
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
            className="rounded-xl bg-white dark:bg-[#121722] border border-[#E5E2DC] dark:border-white/[0.08] p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 font-mono-tech text-xs text-[#1D4ED8] dark:text-[#38BDF8]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Đang đối chiếu dữ liệu chứng chỉ trên sổ cái...</span>
              </span>
              <div className="h-6 w-48 rounded-full bg-[#F3F1EC] dark:bg-[#161C2A]" />
            </div>
            <div className="h-8 w-2/3 rounded bg-[#F3F1EC] dark:bg-[#161C2A]" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="h-16 rounded-lg bg-[#F3F1EC] dark:bg-[#161C2A]" />
              <div className="h-16 rounded-lg bg-[#F3F1EC] dark:bg-[#161C2A]" />
            </div>
            <div className="h-20 rounded-lg bg-[#F3F1EC] dark:bg-[#161C2A]" />
          </div>
        )}

        {!isVerifying && verificationResult && (
          <div className="space-y-4">
            {sourceMode === "offline_error" && (
              <div className="rounded-xl bg-rose-50/80 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 px-4 py-3.5 flex items-start gap-3 text-rose-900 dark:text-rose-200">
                <AlertTriangle className="h-4 w-4 text-rose-700 dark:text-rose-300 shrink-0 mt-0.5" />
                <p className="text-xs leading-relaxed">{verificationResult.statusMessage}</p>
              </div>
            )}

            {/* THẺ CHỨNG CHỈ LƯU TRỮ (ARCHIVAL ACADEMIC FOLIO CARD) */}
            <article
              className={`rounded-2xl bg-white dark:bg-[#121722] border ${statusMeta.accentBorder} p-2 sm:p-3 shadow-sm`}
            >
              <div className="rounded-xl border border-[#EFEDE7] dark:border-white/[0.06] bg-[#FAF9F6]/60 dark:bg-[#0B0E14]/50 p-5 sm:p-8 space-y-6">
                {/* Hàng trạng thái & nguồn chứng thực */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#E5E2DC] dark:border-white/[0.08]">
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
                          ? "bg-blue-50 dark:bg-blue-500/12 text-[#1D4ED8] dark:text-[#93C5FD] border-blue-200 dark:border-blue-500/25"
                          : "bg-[#F3F1EC] dark:bg-[#161C2A] text-[#475569] dark:text-[#94A3B8] border-[#E5E2DC] dark:border-white/[0.09]"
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
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#121722] border border-[#E5E2DC] dark:border-white/[0.08] hover:border-[#1D4ED8] dark:hover:border-[#3B82F6] text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] cursor-pointer transition-colors"
                    >
                      {copiedKey === "url" ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                          <span>Đã sao chép URL xác thực</span>
                        </>
                      ) : (
                        <>
                          <Link2 className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#38BDF8]" />
                          <span>Sao chép liên kết xác thực</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Nội dung chính của chứng chỉ */}
                {statusMeta.key === "NOT_FOUND" ? (
                  <div className="py-6 text-center space-y-3 max-w-lg mx-auto">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-500/12 border border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-300">
                      <SearchX className="h-6 w-6" />
                    </div>
                    <h2 className="font-serif-editorial text-2xl font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                      Không tìm thấy hồ sơ cho mã {verificationResult.certificateCode}
                    </h2>
                    <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                      {verificationResult.statusMessage ||
                        "Mã định danh này không tồn tại trên cơ sở dữ liệu chứng thực hoặc có thể đã bị nhập sai ký tự."}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Tiêu đề văn bằng */}
                    <div className="space-y-2">
                      <div className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#64748B] dark:text-[#94A3B8]">
                        HỌC VIỆN AN NINH MẠNG CYBERPATH // CHỨNG CHỈ HOÀN THÀNH CAPSTONE
                      </div>
                      <h2 className="font-serif-editorial text-2xl sm:text-3xl font-medium text-[#0F172A] dark:text-[#F1F5F9] leading-tight">
                        {verificationResult.courseTitle}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8]">
                        {verificationResult.statusMessage}
                      </p>
                    </div>

                    {/* Lưới thông tin định danh học viên & ngày cấp */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="rounded-xl bg-white dark:bg-[#121722] border border-[#E5E2DC] dark:border-white/[0.08] p-4 space-y-1">
                        <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                          <UserCheck className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#38BDF8]" />
                          <span>Học viên được cấp</span>
                        </div>
                        <div className="font-serif-editorial text-lg font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                          {verificationResult.recipientName || "Không có dữ liệu"}
                        </div>
                      </div>

                      <div className="rounded-xl bg-white dark:bg-[#121722] border border-[#E5E2DC] dark:border-white/[0.08] p-4 space-y-1">
                        <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                          <Calendar className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#38BDF8]" />
                          <span>Thời điểm cấp phát</span>
                        </div>
                        <div className="font-mono-tech text-xs sm:text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] pt-1">
                          {formatIssueDate(verificationResult.issueDate)}
                        </div>
                      </div>

                      <div className="rounded-xl bg-white dark:bg-[#121722] border border-[#E5E2DC] dark:border-white/[0.08] p-4 space-y-1">
                        <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                          <Award className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#38BDF8]" />
                          <span>Mã định danh (Serial)</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="font-mono-tech text-xs font-semibold text-[#1D4ED8] dark:text-[#38BDF8] truncate">
                            {verificationResult.certificateCode}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              copyToClipboard("code", verificationResult.certificateCode)
                            }
                            aria-label="Sao chép mã chứng chỉ"
                            className="p-1 rounded hover:bg-[#F3F1EC] dark:hover:bg-[#161C2A] text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] cursor-pointer"
                          >
                            {copiedKey === "code" ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Dấu vân tay toàn vẹn SHA-256 */}
                    {verificationResult.sha256Hash && (
                      <div className="rounded-xl bg-white dark:bg-[#121722] border border-[#E5E2DC] dark:border-white/[0.08] p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[#475569] dark:text-[#94A3B8]">
                            <Hash className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#38BDF8]" />
                            <span>Dấu vân tay Toàn vẹn (SHA-256 Digest)</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => copyToClipboard("sha256", verificationResult.sha256Hash)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1D4ED8] dark:text-[#38BDF8] hover:underline cursor-pointer"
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
                        <div className="font-mono-tech text-xs text-[#0F172A] dark:text-[#F1F5F9] bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#EFEDE7] dark:border-white/[0.06] rounded-lg px-3 py-2.5 break-all">
                          {verificationResult.sha256Hash}
                        </div>
                      </div>
                    )}

                    {/* Khối chữ ký số Ed25519 có thể mở rộng / thu gọn */}
                    {verificationResult.signature && (
                      <div className="rounded-xl bg-white dark:bg-[#121722] border border-[#E5E2DC] dark:border-white/[0.08] overflow-hidden">
                        <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 bg-[#FAF9F6] dark:bg-[#161C2A]">
                          <button
                            type="button"
                            onClick={() => setIsSignatureExpanded((prev) => !prev)}
                            aria-expanded={isSignatureExpanded}
                            className="inline-flex items-center gap-2 text-xs font-mono-tech font-semibold text-[#0F172A] dark:text-[#F1F5F9] cursor-pointer"
                          >
                            <FileKey2 className="h-4 w-4 text-[#1D4ED8] dark:text-[#38BDF8]" />
                            <span>
                              {isSignatureExpanded
                                ? `Thu gọn Chữ ký số (${verificationResult.signatureAlgorithm || "Ed25519"})`
                                : `Xem Chữ ký số (${verificationResult.signatureAlgorithm || "Ed25519"})`}
                            </span>
                            {isSignatureExpanded ? (
                              <ChevronUp className="h-4 w-4 text-[#64748B]" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-[#64748B]" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => copyToClipboard("signature", verificationResult.signature)}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1D4ED8] dark:text-[#38BDF8] hover:underline cursor-pointer"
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
                          <div className="p-4 border-t border-[#E5E2DC] dark:border-white/[0.08] bg-[#0F172A] dark:bg-[#080B10]">
                            <pre className="m-0 font-mono-tech text-[11px] leading-relaxed text-slate-100 overflow-x-auto whitespace-pre-wrap break-all">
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
            <div className="rounded-xl bg-white dark:bg-[#121722] border border-[#E5E2DC] dark:border-white/[0.08] p-5 space-y-2">
              <div className="font-mono-tech text-[11px] text-[#1D4ED8] dark:text-[#38BDF8]">
                01 // MÃ BĂM TOÀN VẸN
              </div>
              <h2 className="font-serif-editorial text-lg font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                Đối chiếu SHA-256
              </h2>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                Mỗi chứng chỉ Capstone đều gắn mã băm SHA-256 duy nhất sinh từ mã định danh, hồ sơ học viên, khóa học và dấu thời gian phát hành.
              </p>
            </div>

            <div className="rounded-xl bg-white dark:bg-[#121722] border border-[#E5E2DC] dark:border-white/[0.08] p-5 space-y-2">
              <div className="font-mono-tech text-[11px] text-[#1D4ED8] dark:text-[#38BDF8]">
                02 // CHỮ KÝ SỐ ED25519
              </div>
              <h2 className="font-serif-editorial text-lg font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                Xác minh Chữ ký Ed25519
              </h2>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                Chữ ký số Ed25519 trên payload chứng chỉ giúp máy chủ xác thực tính toàn vẹn và phát hiện mọi hành vi chỉnh sửa dữ liệu trái phép.
              </p>
            </div>

            <div className="rounded-xl bg-white dark:bg-[#121722] border border-[#E5E2DC] dark:border-white/[0.08] p-5 space-y-2">
              <div className="font-mono-tech text-[11px] text-[#1D4ED8] dark:text-[#38BDF8]">
                03 // KIỂM TRA THU HỒI
              </div>
              <h2 className="font-serif-editorial text-lg font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                Trạng thái Thu hồi Thời gian thực
              </h2>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                Hệ thống phân biệt rõ chứng chỉ <strong className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Chữ ký hợp lệ</strong>, <strong className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Đã tìm thấy trong sổ cấp chứng chỉ</strong>, <strong className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Chữ ký không hợp lệ</strong> và <strong className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Đã thu hồi</strong> trực tiếp từ sổ cái API.
              </p>
            </div>
          </section>
        )}

        {/* Chân trang liên kết học thuật */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748B] dark:text-[#94A3B8]">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-[#38BDF8]" />
            <span>Tiêu chuẩn đánh giá Capstone tuân theo NIST NICE SP 800-181 &amp; OWASP ASVS.</span>
          </span>
          <Link
            to="/learning-paths"
            className="font-medium text-[#1D4ED8] dark:text-[#38BDF8] hover:underline"
          >
            Xem lộ trình cấp chứng chỉ →
          </Link>
        </div>
      </div>
    </div>
  )
}

export default CertificateVerify
