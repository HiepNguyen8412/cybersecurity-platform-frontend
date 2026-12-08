import { certificateVerificationPath } from "../../utils/certificateUrl"
import { useState, useEffect, useMemo, useCallback } from "react"
import { Link } from "react-router-dom"
import {
  Award,
  CheckCircle2,
  Lock,
  ExternalLink,
  FileCheck,
  Check,
  Copy,
  RefreshCw,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  FileKey2,
  Hash,
  Calendar,
  UserCheck,
  ArrowRight,
  AlertCircle,
} from "lucide-react"
import { Card, Button, CountUp } from "../../components/common"
import certificationService from "../../services/certificationService"
import progressService from "../../services/progressService"
import courseService from "../../services/courseService"
import challengeService from "../../services/challengeService"
import { parseApiError } from "../../services/api"
import useAuth from "../../hooks/useAuth"

const COMPETENCY_BADGES = [
  {
    id: "b1",
    title: "Kiểm toán & Vá lỗ hổng Injection Web",
    domainKeys: ["web"],
    standard: "CWE-89 · CWE-79 · OWASP A03",
    tier: "Bậc 2",
    description:
      "Hoàn thành học phần Bảo mật Web hoặc giải thành công thử thách CTF thuộc nhóm lỗ hổng ứng dụng Web.",
  },
  {
    id: "b2",
    title: "Pháp chứng Lưu lượng Gói tin Mạng",
    domainKeys: ["network"],
    standard: "PCAP · MITRE T1040",
    tier: "Bậc 2",
    description:
      "Hoàn thành học phần Điều tra Gói tin Mạng hoặc giải thành công thử thách phân tích lưu lượng PCAP.",
  },
  {
    id: "b3",
    title: "Kỹ sư Giám sát SIEM & Quy tắc Sigma",
    domainKeys: ["defensive", "soc"],
    standard: "Sigma · MITRE ATT&CK",
    tier: "Bậc 1",
    description:
      "Hoàn thành học phần Vận hành SOC / SIEM hoặc giải thành công thử thách phòng thủ và săn lùng mối đe dọa.",
  },
  {
    id: "b4",
    title: "Mật mã học Ứng dụng & Giao thức TLS 1.3",
    domainKeys: ["crypto"],
    standard: "RFC 8446 · PKI · SHA-256",
    tier: "Bậc 2",
    description:
      "Hoàn thành các thử thách mật mã học ứng dụng và kiểm toán cơ chế xác thực chữ ký số.",
  },
  {
    id: "b5",
    title: "Kiểm toán Danh tính & Phân quyền Cloud IAM",
    domainKeys: ["cloud"],
    standard: "AWS STS · IMDSv2 · NIST NICE",
    tier: "Bậc 3",
    description:
      "Hoàn thành học phần Bảo mật Hạ tầng Đám mây hoặc giải thành công thử thách Cloud IAM.",
  },
  {
    id: "b6",
    title: "Khai thác Bộ nhớ & Dịch ngược Nhị phân",
    domainKeys: ["reverse", "pwn"],
    standard: "CWE-121 · x86_64 · ROP",
    tier: "Bậc 3",
    description:
      "Hoàn thành học phần hoặc thử thách phân tích nhị phân, dịch ngược mã nguồn và an toàn bộ nhớ.",
  },
]

const FILTER_TABS = [
  { id: "all", label: "Tất cả" },
  { id: "unlocked", label: "Đã đạt" },
  { id: "locked", label: "Đang tiến hành" },
]

function formatIssueDate(rawDate) {
  if (!rawDate) return "Chưa xác định"
  const parsed = new Date(rawDate)
  if (Number.isNaN(parsed.getTime())) return String(rawDate)
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(parsed)
}

function truncateHash(hash) {
  if (!hash) return "Chưa có mã băm"
  if (hash.length <= 24) return hash
  return `${hash.slice(0, 14)}…${hash.slice(-10)}`
}

function unwrapList(res) {
  if (!res?.success || !res.data) return []
  if (Array.isArray(res.data)) return res.data
  if (Array.isArray(res.data.content)) return res.data.content
  return []
}

export function Achievements() {
  const { isAuthenticated } = useAuth()

  const [certificates, setCertificates] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [courses, setCourses] = useState([])
  const [challenges, setChallenges] = useState([])
  const [totalXp, setTotalXp] = useState(0)
  const [sourceMode, setSourceMode] = useState("loading") // "loading" | "official" | "official_empty" | "error"
  const [loadError, setLoadError] = useState("")
  const [expandedSigIds, setExpandedSigIds] = useState({})
  const [activeCategory, setActiveCategory] = useState("all")
  const [copiedId, setCopiedId] = useState(null)

  const fetchAchievementsData = useCallback(async () => {
    setSourceMode("loading")
    setLoadError("")
    try {
      const [certRes, summaryRes, enrollRes, courseRes, challengeRes] = await Promise.allSettled([
        isAuthenticated ? certificationService.getMyCertificates() : Promise.resolve([]),
        isAuthenticated ? progressService.getSummary() : Promise.resolve({ success: false }),
        isAuthenticated ? progressService.getMyEnrollments() : Promise.resolve({ success: false }),
        courseService.getCourses(),
        challengeService.getChallenges(),
      ])

      const certFailed = isAuthenticated && certRes.status === "rejected"
      const catalogFailed =
        (courseRes.status === "rejected" || !courseRes.value?.success) &&
        (challengeRes.status === "rejected" || !challengeRes.value?.success)

      if (certFailed && catalogFailed) {
        const errObj = certRes.reason || courseRes.reason || challengeRes.reason
        setCertificates([])
        setLoadError(
          parseApiError(
            errObj,
            "Không thể đồng bộ dữ liệu chứng chỉ và huy hiệu từ máy chủ. Vui lòng thử lại."
          )
        )
        setSourceMode("error")
        return
      }

      const certData = certRes.status === "fulfilled" ? certRes.value : []
      if (certFailed) {
        setCertificates([])
        setLoadError(
          parseApiError(
            certRes.reason,
            "Không thể truy vấn sổ cái chứng chỉ số lúc này. Vui lòng thử lại."
          )
        )
        setSourceMode("error")
      } else if (Array.isArray(certData) && certData.length > 0) {
        setCertificates(certData)
        setSourceMode("official")
      } else {
        setCertificates([])
        setSourceMode("official_empty")
      }

      if (summaryRes.status === "fulfilled" && summaryRes.value?.success && summaryRes.value.data) {
        setTotalXp(Number(summaryRes.value.data.totalXp ?? 0))
      } else {
        setTotalXp(0)
      }

      if (enrollRes.status === "fulfilled" && enrollRes.value?.success) {
        setEnrollments(unwrapList(enrollRes.value))
      } else {
        setEnrollments([])
      }

      if (courseRes.status === "fulfilled" && courseRes.value?.success) {
        setCourses(unwrapList(courseRes.value))
      }

      if (challengeRes.status === "fulfilled" && challengeRes.value?.success) {
        setChallenges(unwrapList(challengeRes.value))
      }
    } catch (err) {
      setCertificates([])
      setLoadError(
        parseApiError(err, "Đã xảy ra lỗi khi đồng bộ chứng chỉ từ máy chủ. Vui lòng thử lại.")
      )
      setSourceMode("error")
    }
  }, [isAuthenticated])

  useEffect(() => {
    let active = true
    const run = async () => {
      if (!active) return
      await fetchAchievementsData()
    }
    run()
    return () => {
      active = false
    }
  }, [fetchAchievementsData])

  const handleCopy = async (id, text) => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      window.setTimeout(() => setCopiedId(null), 2000)
    } catch {
      // Bỏ qua nếu môi trường trình duyệt chặn clipboard
    }
  }

  const toggleSignature = (certKey) => {
    setExpandedSigIds((prev) => ({
      ...prev,
      [certKey]: !prev[certKey],
    }))
  }

  const competencyBadges = useMemo(() => {
    return COMPETENCY_BADGES.map((badge) => {
      const matchingCourses = courses.filter((c) =>
        badge.domainKeys.includes(String(c.category || "").toLowerCase())
      )
      const matchingEnrollments = enrollments.filter((e) =>
        matchingCourses.some((c) => c.id === e.courseId || (c.slug && c.slug === e.courseSlug))
      )
      const totalLessons = matchingEnrollments.reduce(
        (sum, e) => sum + (Number(e.totalLessons) || 0),
        0
      )
      const doneLessons = matchingEnrollments.reduce(
        (sum, e) => sum + (Number(e.completedLessons) || 0),
        0
      )
      const coursePct = totalLessons > 0 ? Math.round((doneLessons / totalLessons) * 100) : 0
      const hasCompletedCourse = matchingEnrollments.some(
        (e) => Number(e.progressPercentage) >= 100 || e.status === "COMPLETED"
      )

      const matchingChallenges = challenges.filter((ch) =>
        badge.domainKeys.includes(String(ch.category || "").toLowerCase())
      )
      const solvedInDomain = matchingChallenges.filter((ch) => Boolean(ch.solved)).length
      const hasSolvedAllDomainLabs =
        matchingChallenges.length > 0 && solvedInDomain >= matchingChallenges.length

      const unlocked = hasCompletedCourse || hasSolvedAllDomainLabs
      const labPct =
        matchingChallenges.length > 0
          ? Math.round((solvedInDomain / matchingChallenges.length) * 100)
          : 0
      const progress = unlocked ? 100 : Math.max(coursePct, labPct)

      return {
        ...badge,
        unlocked,
        progress,
      }
    })
  }, [courses, enrollments, challenges])

  const unlockedCount = competencyBadges.filter((b) => b.unlocked).length

  const filteredBadges = useMemo(() => {
    return competencyBadges.filter((b) => {
      if (activeCategory === "all") return true
      if (activeCategory === "unlocked") return b.unlocked
      if (activeCategory === "locked") return !b.unlocked
      return true
    })
  }, [competencyBadges, activeCategory])

  const activeCertCount = certificates.filter((c) => !c.revoked).length

  return (
    <div className="space-y-10 pb-14 animate-fade-in-up">
      {/* ====================================================================
          §01. TỔNG QUAN VĂN BẰNG & CHỨNG CHỈ HỌC THUẬT
         ==================================================================== */}
      <section className="rounded-2xl bg-t-surface border border-t-border p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono-tech text-[11px] font-semibold px-2.5 py-1 rounded-md bg-t-accent text-white uppercase tracking-[0.08em]">
                §01 // VĂN BẰNG &amp; CHỨNG THỰC MẬT MÃ
              </span>
              <span className="font-mono-tech text-[11px] font-semibold px-2.5 py-1 rounded-md border inline-flex items-center gap-1.5 bg-t-ok-bg text-t-ok border-t-ok/25">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{activeCertCount} VĂN BẰNG HỢP LỆ</span>
              </span>
              <span className="font-mono-tech text-[11px] font-semibold px-2.5 py-1 rounded-md bg-t-surface-2 text-t-accent border border-t-border">
                {totalXp.toLocaleString("vi-VN")} XP TÍCH LŨY
              </span>
            </div>

            <h1 className="page-title">
              Hồ sơ Chứng chỉ Số &amp;{" "}
              <em className="italic font-normal text-t-accent">
                Huy hiệu Năng lực
              </em>
            </h1>

            <p className="text-t-text-3 text-xs sm:text-sm leading-relaxed">
              Lưu trữ các văn bằng tốt nghiệp Capstone gắn dấu vân tay SHA-256 và chữ ký số Ed25519, cùng hệ thống huy hiệu năng lực đồng bộ trực tiếp từ cơ sở dữ liệu.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
            <div className="p-3.5 rounded-xl bg-t-bg dark:bg-t-surface-2 border border-t-border text-center min-w-[118px]">
              <span className="text-[10px] font-mono-tech text-t-text-3 uppercase block font-semibold">
                Huy Hiệu Đã Đạt
              </span>
              <span className="text-lg font-mono-tech font-bold text-t-accent mt-0.5 block">
                <CountUp
                  key={`badges-${unlockedCount}`}
                  end={unlockedCount}
                  start={unlockedCount}
                  duration={250}
                />{" "}
                / {competencyBadges.length}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-t-bg dark:bg-t-surface-2 border border-t-border text-center min-w-[118px]">
              <span className="text-[10px] font-mono-tech text-t-text-3 uppercase block font-semibold">
                Chứng Chỉ Số
              </span>
              <span className="text-lg font-mono-tech font-bold text-t-ok mt-0.5 block">
                <CountUp
                  key={`certs-${activeCertCount}`}
                  end={activeCertCount}
                  start={activeCertCount}
                  duration={250}
                />
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-t-bg dark:bg-t-surface-2 border border-t-border text-center min-w-[118px] col-span-2 sm:col-span-1">
              <span className="text-[10px] font-mono-tech text-t-text-3 uppercase block font-semibold">
                Chuẩn Xác Thực
              </span>
              <span className="text-sm font-mono-tech font-bold text-t-text mt-1 block">
                SHA-256 · Ed25519
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          §02. CHỨNG CHỈ ĐÃ CẤP TỪ SỔ CÁI (GET /api/certificates/my-certificates)
         ==================================================================== */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-t-text flex items-center gap-2">
              <FileCheck className="h-5 w-5 text-t-accent" />
              <span>Văn bằng &amp; Chứng chỉ Học thuật (Sổ cái SHA-256)</span>
            </h2>
            <p className="text-xs text-t-text-3 mt-0.5">
              Chứng thư ký mật mã dùng để đối chiếu trực tiếp qua cổng xác thực công khai không cần đăng nhập.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchAchievementsData}
              disabled={sourceMode === "loading"}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-t-surface border border-t-border text-xs font-medium text-t-text hover:border-t-accent-hover transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${sourceMode === "loading" ? "animate-spin" : ""}`}
              />
              <span>Đồng bộ sổ cái</span>
            </button>
            <Link
              to="/verify"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-t-surface-2 border border-t-border text-xs font-semibold text-t-accent hover:border-t-accent-hover transition-colors"
            >
              <span>Cổng tra cứu</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Khung trạng thái đang tải (Skeleton ổn định chiều cao) */}
        {sourceMode === "loading" && (
          <div
            aria-busy="true"
            aria-label="Đang tải danh sách chứng chỉ số"
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className="rounded-xl bg-t-surface border border-t-border p-6 space-y-4 animate-pulse"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="h-5 w-36 rounded bg-t-surface-2" />
                  <div className="h-10 w-10 rounded-xl bg-t-surface-2" />
                </div>
                <div className="h-6 w-3/4 rounded bg-t-surface-2" />
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="h-12 rounded-lg bg-t-surface-2" />
                  <div className="h-12 rounded-lg bg-t-surface-2" />
                </div>
                <div className="h-16 rounded-xl bg-t-surface-2" />
                <div className="h-9 rounded-lg bg-t-surface-2" />
              </div>
            ))}
          </div>
        )}

        {/* Trạng thái lỗi đồng bộ sổ cái */}
        {sourceMode === "error" && (
          <div
            role="alert"
            className="rounded-2xl bg-t-crit-bg border border-t-crit/25 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3 min-w-0">
              <AlertCircle className="h-5 w-5 text-t-crit shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1 min-w-0">
                <h3 className="text-sm font-semibold text-t-crit">
                  Không thể tải danh sách chứng chỉ từ máy chủ
                </h3>
                <p className="text-xs text-t-text-3 leading-relaxed">
                  {loadError || "Kết nối đến sổ cái chứng chỉ tạm thời gián đoạn. Vui lòng thử lại."}
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchAchievementsData}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              className="shrink-0"
            >
              Thử lại
            </Button>
          </div>
        )}

        {/* Trạng thái chưa có văn bằng thực */}
        {sourceMode === "official_empty" && (
          <div className="rounded-2xl bg-t-surface border border-t-border p-6 sm:p-8 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-xl">
                <span className="font-mono-tech text-[11px] font-semibold text-t-accent uppercase">
                  SỔ CÁI ĐÃ ĐỒNG BỘ · 0 VĂN BẰNG ĐÃ CẤP
                </span>
                <h3 className="font-serif-editorial text-xl font-medium text-t-text">
                  Bạn chưa có chứng chỉ số chính thức nào được phát hành
                </h3>
                <p className="text-xs sm:text-sm text-t-text-3 leading-relaxed">
                  Để nhận văn bằng gắn mã băm SHA-256 và chữ ký số Ed25519, hãy hoàn thành 100% bài học trong một chuyên đề và bảo vệ đồ án Capstone đạt tối thiểu 80/100 điểm Rubric NIST NICE.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <Link to="/learning">
                  <Button variant="primary" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                    Mở Giáo trình &amp; Capstone
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Danh sách chứng chỉ thật từ server */}
        {sourceMode === "official" && certificates.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {certificates.map((cert) => {
              const certKey = cert.id || cert.certificateCode
              const isRevoked = Boolean(cert.revoked)
              // Giữ fallback trường dữ liệu cũ từ DTO máy chủ để tương thích ngược, UI chỉ hiển thị chuẩn Ed25519 / SHA-256
              const signatureText = cert.ed25519Signature || cert.pgpSignature || ""
              const isSigOpen = Boolean(expandedSigIds[certKey])

              return (
                <Card
                  key={certKey}
                  variant="flat"
                  padding="lg"
                  className={`border-t-2 ${
                    isRevoked
                      ? "border-t-t-crit"
                      : "border-t-t-accent"
                  } space-y-4`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`font-mono-tech text-[10px] font-semibold px-2 py-0.5 rounded border inline-flex items-center gap-1 ${
                            isRevoked
                              ? "bg-t-crit-bg text-t-crit border-t-crit/25"
                              : "bg-t-ok-bg text-t-ok border-t-ok/25"
                          }`}
                        >
                          {isRevoked ? (
                            <>
                              <ShieldAlert className="h-3 w-3" />
                              <span>ĐÃ THU HỒI</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-3 w-3" />
                              <span>HỢP LỆ</span>
                            </>
                          )}
                        </span>

                        <span className="font-mono-tech text-[10px] font-medium px-2 py-0.5 rounded bg-t-surface-2 text-t-text-3 border border-t-border">
                          CHỨNG THƯ CHÍNH THỨC
                        </span>
                      </div>

                      <h3 className="font-serif-editorial text-lg font-medium text-t-text leading-snug pt-0.5 break-words">
                        {cert.courseTitle}
                      </h3>
                    </div>

                    <div className="h-10 w-10 rounded-xl bg-t-accent-bg border border-t-accent/25 flex items-center justify-center shrink-0">
                      <Award className="h-5 w-5 text-t-accent" />
                    </div>
                  </div>

                  {/* Thông tin người nhận & ngày cấp */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="p-2.5 rounded-lg bg-t-bg dark:bg-t-surface-2 border border-t-border flex items-center gap-2">
                      <UserCheck className="h-3.5 w-3.5 text-t-accent shrink-0" />
                      <div className="min-w-0">
                        <span className="block text-[10px] font-mono-tech text-t-text-3 uppercase">
                          Học viên được cấp
                        </span>
                        <span className="font-semibold text-t-text truncate block">
                          {cert.recipientName || "Học viên CyberPath"}
                        </span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-t-bg dark:bg-t-surface-2 border border-t-border flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-t-accent shrink-0" />
                      <div className="min-w-0">
                        <span className="block text-[10px] font-mono-tech text-t-text-3 uppercase">
                          Ngày cấp phát
                        </span>
                        <span className="font-mono-tech font-semibold text-t-text block">
                          {formatIssueDate(cert.issueDate)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Khối Mã Định Danh & Dấu Vân Tay SHA-256 */}
                  <div className="rounded-xl bg-t-bg border border-t-border p-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px]">
                      <span className="text-t-text-3 truncate">
                        Mã số:{" "}
                        <strong className="text-t-text">
                          {cert.certificateCode}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(`code-${certKey}`, cert.certificateCode)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-t-accent hover:underline cursor-pointer shrink-0"
                        title="Sao chép mã chứng chỉ"
                      >
                        {copiedId === `code-${certKey}` ? (
                          <>
                            <Check className="h-3 w-3 text-t-ok" />
                            <span>Đã chép mã</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Chép mã</span>
                          </>
                        )}
                      </button>
                    </div>

                    {cert.sha256Hash && (
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-t-border font-mono-tech text-[11px]">
                        <span className="inline-flex items-center gap-1.5 text-t-text-3 truncate">
                          <Hash className="h-3 w-3 shrink-0 text-t-accent" />
                          <span className="truncate">{truncateHash(cert.sha256Hash)}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(`hash-${certKey}`, cert.sha256Hash)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-t-accent hover:underline cursor-pointer shrink-0"
                          title="Sao chép mã băm SHA-256"
                        >
                          {copiedId === `hash-${certKey}` ? (
                            <>
                              <Check className="h-3 w-3 text-t-ok" />
                              <span>Đã chép mã băm</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Chép SHA-256</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {signatureText && isSigOpen && (
                    <div className="rounded-xl border border-t-border bg-t-terminal-bg p-3">
                      <pre className="m-0 font-mono-tech text-[10px] leading-relaxed text-t-terminal-text overflow-x-auto whitespace-pre-wrap break-all">
                        {signatureText}
                      </pre>
                    </div>
                  )}

                  {/* Thanh hành động trực tiếp */}
                  <div className="pt-2 border-t border-t-border flex flex-wrap items-center justify-between gap-2.5">
                    {signatureText ? (
                      <button
                        type="button"
                        onClick={() => toggleSignature(certKey)}
                        aria-expanded={isSigOpen}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-t-bg dark:bg-t-surface-2 border border-t-border text-xs font-mono-tech font-medium text-t-text hover:border-t-accent-hover transition-colors cursor-pointer"
                      >
                        <FileKey2 className="h-3.5 w-3.5 text-t-accent" />
                        <span>{isSigOpen ? "Ẩn chữ ký số" : "Xem chữ ký số"}</span>
                        {isSigOpen ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                    ) : (
                      <span className="font-mono-tech text-[11px] text-t-text-3">
                        Sổ cái CyberPath
                      </span>
                    )}

                    <Link
                      to={certificateVerificationPath(cert.certificateCode)}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-t-accent hover:bg-t-accent-hover text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Xác thực công khai</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </section>

      {/* ====================================================================
          §03. DANH MỤC HUY HIỆU NĂNG LỰC HỌC THUẬT
         ==================================================================== */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-t-text flex items-center gap-2">
              <Award className="h-5 w-5 text-t-warn" />
              <span>Huy hiệu Năng lực Thực nghiệm</span>
            </h2>
            <p className="text-xs text-t-text-3 mt-0.5">
              Cấp phát tự động khi hoàn thành các mục tiêu học phần và phòng thí nghiệm trên máy chủ.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Lọc huy hiệu năng lực"
            className="flex flex-wrap items-center gap-1.5"
          >
            {FILTER_TABS.map((tab, idx) => {
              const isActive = activeCategory === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(tab.id)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight") {
                      e.preventDefault()
                      const next = FILTER_TABS[(idx + 1) % FILTER_TABS.length]
                      setActiveCategory(next.id)
                    } else if (e.key === "ArrowLeft") {
                      e.preventDefault()
                      const prev = FILTER_TABS[(idx - 1 + FILTER_TABS.length) % FILTER_TABS.length]
                      setActiveCategory(prev.id)
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono-tech font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-t-accent ${
                    isActive
                      ? "bg-t-accent text-white border-t-accent"
                      : "bg-t-surface text-t-text-3 hover:bg-t-hover border-t-border"
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBadges.map((badge) => (
            <Card
              key={badge.id}
              variant="flat"
              padding="md"
              className={`transition-colors flex flex-col justify-between space-y-4 ${
                badge.unlocked
                  ? "bg-t-surface"
                  : "bg-t-bg dark:bg-t-surface/75"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`h-11 w-11 rounded-xl border flex items-center justify-center shrink-0 ${
                      badge.unlocked
                        ? "bg-t-accent-bg border-t-accent/25 text-t-accent"
                        : "bg-t-surface-2 border-t-border text-t-text-3"
                    }`}
                  >
                    {badge.unlocked ? (
                      <Award className="h-5 w-5" />
                    ) : (
                      <Lock className="h-5 w-5" />
                    )}
                  </div>

                  <span className="font-mono-tech text-[10px] px-2 py-0.5 rounded bg-t-surface-2 text-t-text-3 border border-t-border">
                    {badge.tier}
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="font-mono-tech text-[10px] text-t-text-3 block">
                    {badge.standard}
                  </span>
                  <h3 className="text-sm font-bold text-t-text break-words">
                    {badge.title}
                  </h3>
                  <p className="text-xs text-t-text-3 leading-relaxed">
                    {badge.description}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-t-border text-[11px] font-mono-tech">
                {badge.unlocked ? (
                  <span className="text-t-ok font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>ĐÃ ĐẠT</span>
                  </span>
                ) : (
                  <div className="w-full space-y-1.5">
                    <div className="flex justify-between text-t-text-3">
                      <span>TIẾN ĐỘ</span>
                      <span>{badge.progress}%</span>
                    </div>
                    <div
                      role="progressbar"
                      aria-valuenow={badge.progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={badge.title}
                      className="h-1.5 w-full rounded-full bg-t-surface-2 overflow-hidden"
                    >
                      <div
                        className="h-full rounded-full bg-t-accent transition-all duration-300"
                        style={{ width: `${badge.progress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* ====================================================================
          §04. KÊU GỌI HÀNH ĐỘNG TIẾP THEO
         ==================================================================== */}
      <section className="p-6 rounded-2xl bg-t-surface-2 border border-t-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-t-accent">
            §04 // TIẾP TỤC CHƯƠNG TRÌNH NGHIÊN CỨU
          </span>
          <h3 className="font-serif-editorial text-lg font-medium text-t-text">
            Sẵn sàng chinh phục chứng chỉ an ninh mạng tiếp theo?
          </h3>
          <p className="text-xs text-t-text-3">
            Khởi chạy phòng thí nghiệm Cyber Range để hoàn tất các mục tiêu còn lại hoặc bảo vệ đồ án Capstone.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link to="/labs">
            <Button variant="primary" size="md" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Mở Phòng Thí Nghiệm
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}

export default Achievements
