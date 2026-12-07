import { useState, useEffect, useCallback } from "react"
import { Link } from "react-router-dom"
import {
  Users,
  BookOpen,
  Flag,
  ClipboardCheck,
  RefreshCw,
  Database,
  Cpu,
  ArrowRight,
} from "lucide-react"
import AdminHeader from "./components/AdminHeader"
import { Card, Badge, Button, ProgressBar, CountUp } from "../../components/common"
import adminService from "../../services/adminService"
import courseService from "../../services/courseService"
import challengeService from "../../services/challengeService"

function formatUptimeMillis(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return "—"
  const totalSeconds = Math.floor(ms / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  if (days > 0) return `${days} ngày ${hours} giờ`
  if (hours > 0) return `${hours} giờ ${minutes} phút`
  return `${Math.max(1, minutes)} phút`
}

function formatBytesToMb(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return 0
  return Math.round(bytes / (1024 * 1024))
}

function extractCount(data) {
  if (Array.isArray(data)) return data.length
  if (data && typeof data === "object") {
    if (typeof data.totalElements === "number") return data.totalElements
    if (Array.isArray(data.content)) return data.content.length
  }
  return 0
}

function mapCircuitBreakerLabel(state) {
  switch (state) {
    case "CLOSED":
      return "Đóng (Ổn định)"
    case "OPEN":
      return "Mở (Ngắt mạch)"
    case "HALF_OPEN":
      return "Bán mở (Thử lại)"
    default:
      return "—"
  }
}

function mapAuditItem(item) {
  return {
    id: item.id,
    timestamp: item.createdAt
      ? new Date(item.createdAt).toLocaleString("vi-VN")
      : "Không rõ thời gian",
    severity:
      item.status === "FAILED" || item.status === "ERROR" || item.status === "CRITICAL"
        ? "CRITICAL"
        : item.status === "WARNING" || item.status === "WARN"
          ? "WARN"
          : item.status === "SUCCESS"
            ? "SUCCESS"
            : "INFO",
    eventType: item.action || item.entityType || "KIỂM_TOÁN",
    user: item.adminUsername || "Hệ thống",
    ip: item.ipAddress || "127.0.0.1",
    action: item.details || item.action || "Hoạt động quản trị hệ thống",
  }
}

export function AdminDashboard() {
  const [totalUsers, setTotalUsers] = useState(null)
  const [totalCourses, setTotalCourses] = useState(null)
  const [totalLabs, setTotalLabs] = useState(null)
  const [pendingCapstones, setPendingCapstones] = useState(null)
  const [serverStatus, setServerStatus] = useState(null)
  const [serverMetrics, setServerMetrics] = useState(null)
  const [recentLogs, setRecentLogs] = useState([])
  const [isLiveTelemetry, setIsLiveTelemetry] = useState(false)
  const [loading, setLoading] = useState(true)

  const fetchTelemetrySnapshot = useCallback(async () => {
    const [
      usersRes,
      coursesRes,
      labsRes,
      capstonesRes,
      statusRes,
      metricsRes,
      logsRes,
    ] = await Promise.allSettled([
      adminService.getUsers({ page: 0, size: 1 }),
      courseService.getCourses(),
      challengeService.getChallenges(),
      adminService.getPendingCapstones(),
      adminService.getServerStatus(),
      adminService.getServerMetrics(),
      adminService.getAuditLogs({ size: 4 }),
    ])

    return {
      usersRes,
      coursesRes,
      labsRes,
      capstonesRes,
      statusRes,
      metricsRes,
      logsRes,
    }
  }, [])

  const applyTelemetrySnapshot = useCallback(
    ({
      usersRes,
      coursesRes,
      labsRes,
      capstonesRes,
      statusRes,
      metricsRes,
      logsRes,
    }) => {
      setTotalUsers(
        usersRes.status === "fulfilled" &&
          usersRes.value?.success &&
          usersRes.value.data != null
          ? extractCount(usersRes.value.data)
          : null
      )

      setTotalCourses(
        coursesRes.status === "fulfilled" &&
          coursesRes.value?.success &&
          coursesRes.value.data != null
          ? extractCount(coursesRes.value.data)
          : null
      )

      setTotalLabs(
        labsRes.status === "fulfilled" &&
          labsRes.value?.success &&
          labsRes.value.data != null
          ? extractCount(labsRes.value.data)
          : null
      )

      setPendingCapstones(
        capstonesRes.status === "fulfilled" &&
          capstonesRes.value?.success &&
          capstonesRes.value.data != null
          ? extractCount(capstonesRes.value.data)
          : null
      )

      const hasStatus =
        statusRes.status === "fulfilled" &&
        Boolean(statusRes.value?.success && statusRes.value.data)
      const hasMetrics =
        metricsRes.status === "fulfilled" &&
        Boolean(metricsRes.value?.success && metricsRes.value.data)

      setIsLiveTelemetry(hasStatus || hasMetrics)
      setServerStatus(hasStatus ? statusRes.value.data : null)
      setServerMetrics(hasMetrics ? metricsRes.value.data : null)

      if (
        logsRes.status === "fulfilled" &&
        logsRes.value?.success &&
        logsRes.value.data != null
      ) {
        const rawContent = Array.isArray(logsRes.value.data)
          ? logsRes.value.data
          : logsRes.value.data.content || []
        setRecentLogs(rawContent.slice(0, 4).map(mapAuditItem))
      } else {
        setRecentLogs([])
      }
    },
    []
  )

  const resetOnFailure = useCallback(() => {
    setTotalUsers(null)
    setTotalCourses(null)
    setTotalLabs(null)
    setPendingCapstones(null)
    setServerStatus(null)
    setServerMetrics(null)
    setRecentLogs([])
    setIsLiveTelemetry(false)
  }, [])

  const loadTelemetry = useCallback(async () => {
    setLoading(true)
    try {
      const snapshot = await fetchTelemetrySnapshot()
      applyTelemetrySnapshot(snapshot)
    } catch {
      resetOnFailure()
    } finally {
      setLoading(false)
    }
  }, [fetchTelemetrySnapshot, applyTelemetrySnapshot, resetOnFailure])

  useEffect(() => {
    let ignore = false
    async function initTelemetry() {
      try {
        const snapshot = await fetchTelemetrySnapshot()
        if (!ignore) applyTelemetrySnapshot(snapshot)
      } catch {
        if (!ignore) resetOnFailure()
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    initTelemetry()
    return () => {
      ignore = true
    }
  }, [fetchTelemetrySnapshot, applyTelemetrySnapshot, resetOnFailure])

  const jvmUsedMb = serverMetrics?.jvmMemory
    ? formatBytesToMb(serverMetrics.jvmMemory.usedBytes)
    : null
  const jvmMaxMb = serverMetrics?.jvmMemory
    ? formatBytesToMb(serverMetrics.jvmMemory.maxBytes)
    : null
  const jvmPercent =
    serverMetrics?.jvmMemory?.usedPercentage != null
      ? Number(serverMetrics.jvmMemory.usedPercentage.toFixed(1))
      : null

  const dbActive = serverMetrics?.dbConnectionPool?.activeConnections ?? null
  const dbMax = serverMetrics?.dbConnectionPool?.maxPoolSize ?? null
  const dbThreads = serverMetrics?.threads?.liveThreadCount ?? null
  const cpuCores = serverMetrics?.system?.availableProcessors ?? null
  const loadAverage = serverMetrics?.system?.systemLoadAverage

  const uptimeDisplay = serverStatus?.uptimeMillis
    ? formatUptimeMillis(serverStatus.uptimeMillis)
    : "—"

  const circuitBreakerLabel = serverStatus
    ? mapCircuitBreakerLabel(serverStatus.redisCircuitBreakerState)
    : "—"

  const headerStatusLabel =
    serverStatus?.status === "DEGRADED"
      ? "HỆ THỐNG SUY GIẢM HIỆU NĂNG"
      : isLiveTelemetry
        ? "KẾT NỐI MÁY CHỦ TRỰC TIẾP"
        : "MẤT KẾT NỐI MÁY CHỦ"

  const headerStatusTone =
    serverStatus?.status === "DEGRADED" || !isLiveTelemetry
      ? "degraded"
      : "operational"

  return (
    <div className="space-y-6 pb-12 animate-fade-in-up">
      <AdminHeader
        title="Trung tâm Điều hành SOC & Giám sát Hạ tầng"
        subtitle="Theo dõi tổng quan người dùng, học liệu, sức khỏe máy chủ và các sự kiện kiểm toán bảo mật."
        statusLabel={headerStatusLabel}
        statusTone={headerStatusTone}
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={loadTelemetry}
            disabled={loading}
            leftIcon={<RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />}
          >
            Đồng bộ dữ liệu
          </Button>
        }
      />

      {/* 4 Chỉ số tổng quan từ API thực tế */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card
          variant="flat"
          className="p-4 sm:p-5 bg-[#FFFFFF] dark:bg-[#121722] border-[#E5E2DC] dark:border-white/[0.08]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
              Tổng người dùng
            </span>
            <div className="p-2 rounded-lg bg-[#F3F1EC] dark:bg-[#161C2A] text-[#1D4ED8] dark:text-[#38BDF8] border border-[#E5E2DC] dark:border-white/[0.08]">
              <Users className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2 flex-wrap">
            <span className="text-2xl font-bold font-mono-tech text-[#0F172A] dark:text-[#F1F5F9]">
              {totalUsers !== null ? (
                <CountUp key={totalUsers} end={totalUsers} duration={900} />
              ) : (
                "—"
              )}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
            Tài khoản đã đăng ký trên hệ thống
          </p>
        </Card>

        <Card
          variant="flat"
          className="p-4 sm:p-5 bg-[#FFFFFF] dark:bg-[#121722] border-[#E5E2DC] dark:border-white/[0.08]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
              Khóa học trên nền tảng
            </span>
            <div className="p-2 rounded-lg bg-[#F3F1EC] dark:bg-[#161C2A] text-[#1D4ED8] dark:text-[#3B82F6] border border-[#E5E2DC] dark:border-white/[0.08]">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2 flex-wrap">
            <span className="text-2xl font-bold font-mono-tech text-[#0F172A] dark:text-[#F1F5F9]">
              {totalCourses !== null ? (
                <CountUp key={totalCourses} end={totalCourses} duration={900} />
              ) : (
                "—"
              )}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
            Giáo trình và chuyên đề đào tạo hiện có
          </p>
        </Card>

        <Card
          variant="flat"
          className="p-4 sm:p-5 bg-[#FFFFFF] dark:bg-[#121722] border-[#E5E2DC] dark:border-white/[0.08]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
              Phòng Lab CTF
            </span>
            <div className="p-2 rounded-lg bg-[#F3F1EC] dark:bg-[#161C2A] text-emerald-700 dark:text-emerald-400 border border-[#E5E2DC] dark:border-white/[0.08]">
              <Flag className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2 flex-wrap">
            <span className="text-2xl font-bold font-mono-tech text-[#0F172A] dark:text-[#F1F5F9]">
              {totalLabs !== null ? (
                <CountUp key={totalLabs} end={totalLabs} duration={900} />
              ) : (
                "—"
              )}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
            Thử thách thực hành bảo mật trên hệ thống
          </p>
        </Card>

        <Card
          variant="flat"
          className="p-4 sm:p-5 bg-[#FFFFFF] dark:bg-[#121722] border-[#E5E2DC] dark:border-white/[0.08]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
              Đồ án Capstone chờ duyệt
            </span>
            <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/25">
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2.5 flex-wrap">
            <span className="text-2xl font-bold font-mono-tech text-[#0F172A] dark:text-[#F1F5F9]">
              {pendingCapstones !== null ? (
                <CountUp key={pendingCapstones} end={pendingCapstones} duration={700} />
              ) : (
                "—"
              )}
            </span>
            {pendingCapstones !== null && pendingCapstones > 0 && (
              <Badge variant="warning" size="sm" dot>
                Cần thẩm định
              </Badge>
            )}
          </div>
          <p className="mt-1.5 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
            Hồ sơ tốt nghiệp đang chờ đánh giá Rubric
          </p>
        </Card>
      </div>

      {/* Lưới 2 cột cân đối: Tài nguyên máy chủ & Sự kiện kiểm toán mới nhất */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <Card
          variant="flat"
          className="p-5 bg-[#FFFFFF] dark:bg-[#121722] border-[#E5E2DC] dark:border-white/[0.08] space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#E5E2DC] dark:border-white/[0.08]">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-[#1D4ED8] dark:text-[#38BDF8]" aria-hidden="true" />
              <span className="text-xs font-semibold font-mono-tech text-[#0F172A] dark:text-[#F1F5F9] uppercase tracking-wider">
                Tài nguyên máy chủ
              </span>
            </div>
            <Badge variant={isLiveTelemetry ? "success" : "danger"} size="sm" dot>
              {isLiveTelemetry ? "Trực tiếp" : "Ngoại tuyến"}
            </Badge>
          </div>

          <div className="space-y-3.5 font-mono-tech text-xs">
            <div>
              <div className="flex justify-between text-[#475569] dark:text-[#94A3B8] mb-1.5">
                <span>Bộ nhớ JVM Heap</span>
                <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  {jvmUsedMb !== null && jvmMaxMb !== null && jvmPercent !== null
                    ? `${jvmUsedMb} / ${jvmMaxMb} MB (${jvmPercent}%)`
                    : "—"}
                </span>
              </div>
              <ProgressBar value={jvmPercent ?? 0} max={100} variant="primary" size="sm" />
            </div>

            <div>
              <div className="flex justify-between text-[#475569] dark:text-[#94A3B8] mb-1.5">
                <span>Kết nối CSDL (HikariCP)</span>
                <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  {dbActive !== null && dbMax !== null
                    ? `${dbActive} / ${dbMax} phiên`
                    : "—"}
                </span>
              </div>
              <ProgressBar
                value={dbActive ?? 0}
                max={dbMax && dbMax > 0 ? dbMax : 1}
                variant="indigo"
                size="sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="p-2.5 rounded-lg bg-[#F3F1EC] dark:bg-[#161C2A] border border-[#EFEDE7] dark:border-white/[0.06]">
                <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8] uppercase">
                  Thời gian hoạt động
                </div>
                <div className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] mt-0.5">
                  {uptimeDisplay}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F3F1EC] dark:bg-[#161C2A] border border-[#EFEDE7] dark:border-white/[0.06]">
                <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8] uppercase">
                  Mạch bảo vệ Redis
                </div>
                <div
                  className={`text-xs font-semibold mt-0.5 ${
                    serverStatus?.redisCircuitBreakerState === "CLOSED"
                      ? "text-emerald-700 dark:text-emerald-400"
                      : serverStatus?.redisCircuitBreakerState === "OPEN"
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-[#0F172A] dark:text-[#F1F5F9]"
                  }`}
                >
                  {circuitBreakerLabel}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5E2DC] dark:border-white/[0.08] text-[11px] font-mono-tech text-[#64748B] dark:text-[#94A3B8] flex items-center justify-between flex-wrap gap-2">
            <span className="inline-flex items-center gap-1">
              <Database className="h-3 w-3" aria-hidden="true" />
              {cpuCores !== null ? `${cpuCores} vCPU` : "— vCPU"} &middot;{" "}
              {dbThreads !== null ? `${dbThreads} luồng` : "— luồng"}
            </span>
            <span>
              MT: {serverStatus?.environment || "—"} &middot; Tải HT:{" "}
              {typeof loadAverage === "number" && loadAverage >= 0
                ? loadAverage.toFixed(2)
                : "—"}
            </span>
          </div>
        </Card>

        <Card
          variant="flat"
          className="p-5 bg-[#FFFFFF] dark:bg-[#121722] border-[#E5E2DC] dark:border-white/[0.08] space-y-3"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#E5E2DC] dark:border-white/[0.08]">
            <span className="text-xs font-semibold font-mono-tech text-[#0F172A] dark:text-[#F1F5F9] uppercase tracking-wider">
              Sự kiện kiểm toán mới nhất
            </span>
            <Link
              to="/admin/audit-logs"
              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1D4ED8] dark:text-[#38BDF8] hover:underline"
            >
              <span>Xem toàn bộ</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>

          {recentLogs.length > 0 ? (
            <div className="space-y-2.5">
              {recentLogs.slice(0, 4).map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl bg-[#F3F1EC] dark:bg-[#161C2A] border border-[#EFEDE7] dark:border-white/[0.06] text-xs space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 font-mono-tech text-[10px]">
                    <span
                      className={
                        log.severity === "CRITICAL"
                          ? "text-rose-600 dark:text-rose-400 font-semibold"
                          : log.severity === "WARN"
                            ? "text-amber-700 dark:text-amber-400 font-semibold"
                            : log.severity === "SUCCESS"
                              ? "text-emerald-700 dark:text-emerald-400 font-semibold"
                              : "text-[#1D4ED8] dark:text-[#38BDF8] font-semibold"
                      }
                    >
                      [{log.eventType}]
                    </span>
                    <span className="text-[#64748B] dark:text-[#94A3B8] shrink-0">
                      {log.timestamp}
                    </span>
                  </div>
                  <p className="text-[#0F172A] dark:text-[#F1F5F9] text-[11px] leading-snug line-clamp-2">
                    {log.action}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center text-xs text-[#64748B] dark:text-[#94A3B8]">
              {loading
                ? "Đang đồng bộ sự kiện kiểm toán..."
                : "Chưa có sự kiện kiểm toán nào."}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

export default AdminDashboard
