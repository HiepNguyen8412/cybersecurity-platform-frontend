import AdminPager from "./components/AdminPager"
import { readPages, auditReport } from "../../services/adminPages"
import { useState, useEffect, useCallback } from "react"
import { Search, Download, RefreshCw, AlertCircle } from "lucide-react"
import AdminHeader from "./components/AdminHeader"
import { Card, Button } from "../../components/common"
import adminService from "../../services/adminService"
import { parseApiError } from "../../services/api"
import useNotificationStore from "../../stores/useNotificationStore"

function formatAuditTimestamp(raw) {
  if (!raw) return "Không rõ thời gian"
  const parsed = new Date(raw)
  if (Number.isNaN(parsed.getTime())) return "Không rõ thời gian"
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(parsed)
}

function mapAuditSeverity(status) {
  switch (String(status || "").toUpperCase()) {
    case "FAILED":
    case "ERROR":
    case "CRITICAL":
      return "CRITICAL"
    case "WARNING":
    case "WARN":
      return "WARN"
    case "SUCCESS":
      return "SUCCESS"
    default:
      return "INFO"
  }
}

function getSeverityBadgeStyle(severity) {
  switch (severity) {
    case "CRITICAL":
      return "bg-t-crit-bg text-t-crit border-t-crit/25"
    case "WARN":
      return "bg-t-warn-bg text-t-warn border-t-warn/25"
    case "SUCCESS":
      return "bg-t-ok-bg text-t-ok border-t-ok/25"
    default:
      return "bg-t-accent-bg text-t-accent border-t-accent/25"
  }
}

function getSeverityLabel(severity) {
  switch (severity) {
    case "CRITICAL":
      return "NGHIÊM TRỌNG"
    case "WARN":
      return "CẢNH BÁO"
    case "SUCCESS":
      return "THÀNH CÔNG"
    default:
      return "THÔNG TIN"
  }
}

export function AdminAuditLogs() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [isLiveLogs, setIsLiveLogs] = useState(false)
  const [severityFilter, setSeverityFilter] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")

  const fetchAuditLogsSnapshot = useCallback(async () => {
    const res = await readPages(adminService.getAuditLogs, { sort: "id,asc" })
    if (res.success && res.data) {
      const rawContent = res.data.slice().reverse()
      const mapped = rawContent.map((item) => ({
        id: item.id,
        timestamp: formatAuditTimestamp(item.createdAt),
        severity: mapAuditSeverity(item.status),
        eventType: item.action || item.entityType || "KIỂM_TOÁN",
        user: item.adminUsername || "Hệ thống",
        ip: item.ipAddress || "—",
        action: item.details || item.action || "Hoạt động quản trị hệ thống",
      }))
      return { items: mapped, isLive: true, error: "" }
    }
    return {
      items: [],
      isLive: false,
      error: res.error || "Vui lòng kiểm tra kết nối máy chủ.",
    }
  }, [])

  const fetchLogs = useCallback(async () => {
    setLoading(true)
    setLoadError("")
    try {
      const { items, isLive, error } = await fetchAuditLogsSnapshot()
      setLogs(items)
      setIsLiveLogs(isLive)
      if (!isLive) {
        const msg = error || "Vui lòng kiểm tra kết nối máy chủ."
        setLoadError(msg)
        useNotificationStore.getState().error("Không thể tải nhật ký kiểm toán", msg)
      }
    } catch (err) {
      const msg = parseApiError(err, "Vui lòng kiểm tra kết nối máy chủ.")
      setLogs([])
      setIsLiveLogs(false)
      setLoadError(msg)
      useNotificationStore.getState().error("Không thể tải nhật ký kiểm toán", msg)
    } finally {
      setLoading(false)
    }
  }, [fetchAuditLogsSnapshot])

  useEffect(() => {
    let ignore = false
    async function initLogs() {
      setLoading(true)
      setLoadError("")
      try {
        const { items, isLive, error } = await fetchAuditLogsSnapshot()
        if (!ignore) {
          setLogs(items)
          setIsLiveLogs(isLive)
          if (!isLive) {
            const msg = error || "Vui lòng kiểm tra kết nối máy chủ."
            setLoadError(msg)
            useNotificationStore.getState().error("Không thể tải nhật ký kiểm toán", msg)
          }
        }
      } catch (err) {
        if (!ignore) {
          const msg = parseApiError(err, "Vui lòng kiểm tra kết nối máy chủ.")
          setLogs([])
          setIsLiveLogs(false)
          setLoadError(msg)
          useNotificationStore.getState().error("Không thể tải nhật ký kiểm toán", msg)
        }
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    initLogs()
    return () => {
      ignore = true
    }
  }, [fetchAuditLogsSnapshot])

  const filteredLogs = logs.filter((l) => {
    const matchSeverity = severityFilter === "all" || l.severity === severityFilter
    const query = searchQuery.trim().toLowerCase()
    const matchSearch =
      !query ||
      l.action.toLowerCase().includes(query) ||
      l.user.toLowerCase().includes(query) ||
      l.ip.includes(query) ||
      l.eventType.toLowerCase().includes(query)
    return matchSeverity && matchSearch
  })

  const [pageIndex, setPageIndex] = useState(0)
  const pageSize = 25
  const page = Math.min(pageIndex, Math.max(0, Math.ceil(filteredLogs.length / pageSize) - 1))
  const pageRows = filteredLogs.slice(page * pageSize, (page + 1) * pageSize)

  const handleExportLogs = (rows) => {
    const url = URL.createObjectURL(auditReport(rows))
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = `nhat_ky_kiem_toan_soc_${Date.now()}.json`
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 60000)
  }

  return (
    <div className="space-y-6 pb-12 animate-fade-in-up">
      <AdminHeader
        title="Nhật ký Kiểm toán & Truy vết Hệ thống"
        subtitle="Tra cứu các sự kiện quản trị đã ghi nhận. Làm mới để tải các sự kiện mới nhất."
        statusLabel={loading ? "ĐANG TẢI" : isLiveLogs ? "ĐÃ ĐỒNG BỘ NHẬT KÝ" : "MẤT KẾT NỐI MÁY CHỦ"}
        statusTone={isLiveLogs ? "operational" : "degraded"}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchLogs}
              isLoading={loading}
              leftIcon={<RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />}
            >
              Làm mới
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleExportLogs(filteredLogs)}
              disabled={loading || filteredLogs.length === 0}
              leftIcon={<Download className="h-3.5 w-3.5" />}
            >
              Xuất JSON theo bộ lọc ({filteredLogs.length})
            </Button>
            {filteredLogs.length > pageSize && (
              <Button variant="outline" size="sm" disabled={loading} onClick={() => handleExportLogs(pageRows)}>
                Xuất JSON trang này ({pageRows.length})
              </Button>
            )}
          </div>
        }
      />

      {/* Thanh tìm kiếm & lọc mức độ */}
      <Card variant="flat" className="p-4 bg-t-surface border-t-border">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-t-text-3" aria-hidden="true" />
            <input
              id="admin-audit-search"
              name="adminAuditSearch"
              type="text"
              aria-label="Tìm kiếm nhật ký kiểm toán"
              placeholder="Tìm kiếm theo nội dung thao tác, địa chỉ IP, tài khoản hoặc mã sự kiện..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPageIndex(0) }}
              className="w-full pl-10 pr-4 py-2 rounded-xl text-xs bg-t-surface-2 border border-t-border text-t-text placeholder:text-t-text-3 focus:outline-none focus:border-t-accent"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              id="admin-audit-severity"
              name="adminAuditSeverity"
              aria-label="Lọc theo mức độ sự kiện"
              value={severityFilter}
              onChange={(e) => { setSeverityFilter(e.target.value); setPageIndex(0) }}
              className="px-3 py-2 rounded-xl text-xs bg-t-surface-2 border border-t-border text-t-text focus:outline-none focus:border-t-accent cursor-pointer"
            >
              <option value="all">Tất cả mức độ ({logs.length})</option>
              <option value="INFO">Thông tin</option>
              <option value="SUCCESS">Thành công</option>
              <option value="WARN">Cảnh báo</option>
              <option value="CRITICAL">Nghiêm trọng</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Thông báo lỗi tải nhật ký */}
      {loadError && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-t-crit/25 dark:border-t-crit/30 bg-t-crit-bg text-xs text-t-crit"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-0.5 min-w-0">
              <p className="font-semibold">Không thể tải nhật ký kiểm toán</p>
              <p className="text-t-text-3">{loadError}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchLogs}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            className="shrink-0"
          >
            Thử lại
          </Button>
        </div>
      )}

      {/* Bảng nhật ký kiểm toán */}
      <Card variant="flat" padding="none" className="bg-t-surface border-t-border">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="bg-t-surface-2 border-b border-t-border text-t-text-3 font-semibold">
                <th className="py-3 px-4">Thời gian</th>
                <th className="py-3 px-4">Mức độ</th>
                <th className="py-3 px-4">Loại sự kiện</th>
                <th className="py-3 px-4">Tài khoản thực hiện</th>
                <th className="py-3 px-4">Địa chỉ IP</th>
                <th className="py-3 px-4">Chi tiết tác vụ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-t-border">
              {loading ? (
                [0, 1, 2, 3, 4].map((idx) => (
                  <tr key={idx} aria-busy="true" className="animate-pulse">
                    <td className="py-3.5 px-4"><div className="h-4 w-32 rounded bg-t-surface-2" /></td>
                    <td className="py-3.5 px-4"><div className="h-5 w-20 rounded bg-t-surface-2" /></td>
                    <td className="py-3.5 px-4"><div className="h-4 w-28 rounded bg-t-surface-2" /></td>
                    <td className="py-3.5 px-4"><div className="h-4 w-24 rounded bg-t-surface-2" /></td>
                    <td className="py-3.5 px-4"><div className="h-4 w-24 rounded bg-t-surface-2" /></td>
                    <td className="py-3.5 px-4"><div className="h-4 w-56 rounded bg-t-surface-2" /></td>
                  </tr>
                ))
              ) : (
                pageRows.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-t-hover dark:hover:bg-t-hover/60 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono-tech text-[11px] text-t-text-3 whitespace-nowrap">
                      {log.timestamp}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold font-mono-tech border ${getSeverityBadgeStyle(log.severity)}`}
                      >
                        {getSeverityLabel(log.severity)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono-tech font-semibold text-t-text whitespace-nowrap">
                      {log.eventType}
                    </td>
                    <td className="py-3.5 px-4 text-t-text max-w-[220px] truncate">
                      {log.user}
                    </td>
                    <td className="py-3.5 px-4 font-mono-tech text-[11px] text-t-text-3 whitespace-nowrap">
                      {log.ip}
                    </td>
                    <td className="py-3.5 px-4 text-t-text-3 min-w-[260px] max-w-[360px] break-words">
                      {log.action}
                    </td>
                  </tr>
                ))
              )}
              {!loading && filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 px-4 text-center">
                    <div className="max-w-md mx-auto space-y-3">
                      <p className="text-xs sm:text-sm text-t-text-3">
                        {logs.length === 0
                          ? isLiveLogs
                            ? "Chưa có sự kiện kiểm toán nào được ghi nhận."
                            : "Không thể tải nhật ký kiểm toán từ máy chủ."
                          : "Không có bản ghi kiểm toán nào phù hợp với bộ lọc."}
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {logs.length === 0 ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={fetchLogs}
                            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                          >
                            {isLiveLogs ? "Làm mới" : "Thử lại"}
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSeverityFilter("all")
                              setSearchQuery("")
                            }}
                          >
                            Xóa bộ lọc
                          </Button>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <AdminPager page={page} size={pageSize} total={filteredLogs.length} onChange={setPageIndex} />
      </Card>
    </div>
  )
}

export default AdminAuditLogs
