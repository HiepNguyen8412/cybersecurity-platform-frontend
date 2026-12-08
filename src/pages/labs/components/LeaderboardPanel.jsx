import { useState, useEffect, useCallback } from "react"
import { RefreshCw, Trophy, ShieldCheck, Info, Award, CheckCircle2, AlertTriangle } from "lucide-react"
import challengeService from "../../../services/challengeService"

function resolveResearchTier(totalPoints) {
  if (totalPoints >= 2500) {
    return {
      label: "Nghiên cứu viên Chính",
      code: "TIER I",
      badgeClass:
        "bg-t-accent-bg text-t-accent border-t-accent/25",
    }
  }
  if (totalPoints >= 1500) {
    return {
      label: "Chuyên viên Phân tích",
      code: "TIER II",
      badgeClass:
        "bg-t-accent-bg text-t-accent border-t-accent/25",
    }
  }
  if (totalPoints >= 800) {
    return {
      label: "Học viên Thực nghiệm",
      code: "TIER III",
      badgeClass:
        "bg-t-ok-bg text-t-ok border-t-ok/25",
    }
  }
  return {
    label: "Nghiên cứu Dự bị",
    code: "TIER IV",
    badgeClass:
      "bg-t-surface-2 text-t-text-3 border-t-border",
  }
}

function formatSolvedTimestamp(isoValue) {
  if (!isoValue) return "—"
  const parsed = new Date(isoValue)
  if (Number.isNaN(parsed.getTime())) return "—"
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed)
}

function normalizeEntries(rawEntries) {
  return rawEntries.map((entry, idx) => ({
    rank: Number(entry?.rank ?? idx + 1),
    userId: entry?.userId ?? `researcher-${idx + 1}`,
    username: entry?.username || `researcher_${idx + 1}`,
    totalPoints: Number(entry?.totalPoints ?? 0),
    challengesSolved: Number(entry?.challengesSolved ?? 0),
    lastSolvedAt: entry?.lastSolvedAt || null,
    accuracy: typeof entry?.accuracy === "number" ? entry.accuracy : null,
  }))
}

export function LeaderboardPanel({
  userPoints = 0,
  completedCount = 0,
  currentUsername = "",
}) {
  const [entries, setEntries] = useState([])
  const [dataSource, setDataSource] = useState("loading") // "loading" | "live" | "empty" | "error"
  const [errorMessage, setErrorMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [lastSyncedAt, setLastSyncedAt] = useState(null)

  const loadLeaderboardData = useCallback(async () => {
    try {
      const res = await challengeService.getLeaderboard()
      if (res.success && Array.isArray(res.data)) {
        if (res.data.length > 0) {
          return {
            rows: normalizeEntries(res.data),
            source: "live",
            error: "",
          }
        }
        return {
          rows: [],
          source: "empty",
          error: "",
        }
      }
      return {
        rows: [],
        source: "error",
        error: res.error || "Không thể kết nối tới API bảng xếp hạng trực tiếp.",
      }
    } catch {
      return {
        rows: [],
        source: "error",
        error: "Không thể kết nối tới API bảng xếp hạng trực tiếp.",
      }
    }
  }, [])

  useEffect(() => {
    let isMounted = true

    async function init() {
      const result = await loadLeaderboardData()
      if (!isMounted) return
      setEntries(result.rows)
      setDataSource(result.source)
      setErrorMessage(result.error)
      setLastSyncedAt(new Date())
      setIsLoading(false)
    }

    init()

    return () => {
      isMounted = false
    }
  }, [loadLeaderboardData])

  const handleRefresh = async () => {
    setIsRefreshing(true)
    const result = await loadLeaderboardData()
    setEntries(result.rows)
    setDataSource(result.source)
    setErrorMessage(result.error)
    setLastSyncedAt(new Date())
    setIsRefreshing(false)
  }

  const topPoints = entries.length > 0 ? entries[0].totalPoints : 0
  const isLive = dataSource === "live"

  return (
    <section
      aria-label="Bảng xếp hạng nghiên cứu thực chiến"
      className="space-y-5"
    >
      {/* Archival Header & Status Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-xl bg-t-surface border border-t-border shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[11px] font-mono-tech uppercase tracking-wider text-t-accent">
            <Trophy className="w-3.5 h-3.5" />
            <span>§02 // BẢNG XẾP HẠNG NGHIÊN CỨU (LIVE)</span>
          </div>
          <h2 className="text-lg font-semibold tracking-tight text-t-text">
            Thứ Hạng Nghiên Cứu Viên Thực Chiến
          </h2>
          <p className="text-xs sm:text-sm text-t-text-3">
            Tổng hợp điểm số thực nghiệm được xác thực bằng chữ ký Flag trên hệ thống Cyber Range.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!isLoading && (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono-tech border ${
                isLive
                  ? "bg-t-ok-bg text-t-ok border-t-ok/25"
                  : "bg-t-surface-2 text-t-text-3 border-t-border"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  isLive ? "bg-t-ok" : "bg-t-warn"
                }`}
                aria-hidden="true"
              />
              <span>
                {isLive
                  ? "Đồng bộ Máy chủ Trực tiếp"
                  : dataSource === "empty"
                  ? "Chưa có dữ liệu xếp hạng"
                  : "Lỗi kết nối API"}
              </span>
            </span>
          )}

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isLoading || isRefreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-t-bg hover:bg-t-hover dark:bg-t-surface-2 text-t-text border border-t-border transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* Empty / Error Notice */}
      {!isLoading && dataSource === "empty" && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-t-surface-2 border border-t-border text-xs text-t-text-3">
          <Info className="w-4 h-4 text-t-accent shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <span className="font-semibold text-t-text">
              Máy chủ chưa ghi nhận lượt giải thử thách nào.
            </span>{" "}
            Hãy đăng nhập và hoàn thành thử thách đầu tiên để ghi tên vào Bảng Xếp Hạng Cyber Range.
          </div>
        </div>
      )}

      {!isLoading && dataSource === "error" && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-t-crit-bg border border-t-crit/25 text-xs text-t-crit">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <span className="font-semibold">Không thể tải bảng xếp hạng:</span>{" "}
              {errorMessage || "Lỗi kết nối máy chủ."}
            </div>
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-t-surface border border-t-border text-t-text font-semibold hover:border-t-accent transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            <span>Thử lại</span>
          </button>
        </div>
      )}

      {/* Summary Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-t-surface border border-t-border">
          <div className="text-[11px] font-mono-tech uppercase tracking-wider text-t-text-3">
            Nghiên cứu viên ghi danh
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-semibold font-mono-tech tabular-nums text-t-text">
              {isLoading ? "—" : entries.length}
            </span>
            <span className="text-xs text-t-text-3">hồ sơ hoạt động</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-t-surface border border-t-border">
          <div className="text-[11px] font-mono-tech uppercase tracking-wider text-t-text-3">
            Điểm dẫn đầu bảng
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-semibold font-mono-tech tabular-nums text-t-accent">
              {isLoading ? "—" : `${topPoints.toLocaleString("vi-VN")} XP`}
            </span>
            <span className="text-xs text-t-text-3">mức cao nhất</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-t-surface border border-t-border">
          <div className="text-[11px] font-mono-tech uppercase tracking-wider text-t-text-3">
            Phiên thực hành của bạn
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-semibold font-mono-tech tabular-nums text-t-text">
              {userPoints.toLocaleString("vi-VN")} XP
            </span>
            <span className="text-xs text-t-ok font-medium">
              {completedCount} bài đã giải
            </span>
          </div>
        </div>
      </div>

      {/* Archival Leaderboard Table */}
      <div className="rounded-xl bg-t-surface border border-t-border overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-t-surface-2 border-b border-t-border text-[11px] font-mono-tech uppercase tracking-wider text-t-text-3">
                <th scope="col" className="py-3.5 px-4 w-20">
                  Hạng
                </th>
                <th scope="col" className="py-3.5 px-4">
                  Nghiên cứu viên
                </th>
                <th scope="col" className="py-3.5 px-4">
                  Cấp bậc / Hiệu suất
                </th>
                <th scope="col" className="py-3.5 px-4 text-right">
                  Bài đã giải
                </th>
                <th scope="col" className="py-3.5 px-4 text-right">
                  Tổng điểm
                </th>
                <th scope="col" className="py-3.5 px-4 text-right hidden md:table-cell">
                  Lần giải gần nhất
                </th>
              </tr>
            </thead>

            <tbody
              aria-busy={isLoading}
              className="divide-y divide-t-border text-sm"
            >
              {isLoading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx}>
                    <td className="py-4 px-4">
                      <div className="h-4 w-10 rounded bg-t-surface-2 dark:bg-white/[0.05]" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-36 rounded bg-t-surface-2 dark:bg-white/[0.05]" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-5 w-28 rounded bg-t-surface-2 dark:bg-white/[0.05]" />
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="h-4 w-12 ml-auto rounded bg-t-surface-2 dark:bg-white/[0.05]" />
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="h-4 w-20 ml-auto rounded bg-t-surface-2 dark:bg-white/[0.05]" />
                    </td>
                    <td className="py-4 px-4 text-right hidden md:table-cell">
                      <div className="h-4 w-28 ml-auto rounded bg-t-surface-2 dark:bg-white/[0.05]" />
                    </td>
                  </tr>
                ))
              ) : entries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 px-4 text-center text-xs text-t-text-3">
                    {dataSource === "error"
                      ? "Không có dữ liệu hiển thị do lỗi kết nối máy chủ."
                      : "Chưa có nghiên cứu viên nào ghi nhận điểm CTF trên máy chủ."}
                  </td>
                </tr>
              ) : (
                entries.map((entry) => {
                  const tier = resolveResearchTier(entry.totalPoints)
                  const isCurrentUser =
                    Boolean(currentUsername) &&
                    entry.username.toLowerCase() === currentUsername.toLowerCase()
                  const avgPointsPerSolve =
                    entry.challengesSolved > 0
                      ? Math.round(entry.totalPoints / entry.challengesSolved)
                      : 0
                  const efficiencyLabel =
                    entry.accuracy !== null
                      ? `Độ chính xác ${entry.accuracy}%`
                      : `TB ${avgPointsPerSolve} XP/bài`

                  return (
                    <tr
                      key={`${entry.userId}-${entry.rank}`}
                      className={`transition-colors ${
                        isCurrentUser
                          ? "bg-t-accent-bg"
                          : "hover:bg-t-hover dark:hover:bg-t-hover/70"
                      }`}
                    >
                      <td className="py-3.5 px-4 font-mono-tech font-semibold tabular-nums">
                        <span
                          className={`inline-flex items-center justify-center w-8 h-7 rounded-md text-xs border ${
                            entry.rank === 1
                              ? "bg-t-accent text-white border-t-accent"
                              : entry.rank <= 3
                              ? "bg-t-surface-2 text-t-text border-t-border-strong dark:border-t-border"
                              : "bg-transparent text-t-text-3 border-t-border"
                          }`}
                        >
                          #{String(entry.rank).padStart(2, "0")}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-t-surface-2 border border-t-border flex items-center justify-center text-xs font-mono-tech font-semibold text-t-text shrink-0 uppercase">
                            {entry.username.slice(0, 2)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono-tech text-xs sm:text-sm font-semibold text-t-text truncate">
                                @{entry.username}
                              </span>
                              {isCurrentUser && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-t-accent/10 text-t-accent dark:bg-t-accent/15">
                                  <ShieldCheck className="w-3 h-3" />
                                  Bạn
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border whitespace-nowrap ${tier.badgeClass}`}
                          >
                            <Award className="w-3 h-3 shrink-0" />
                            <span>{tier.label}</span>
                          </span>
                          <span className="text-[11px] font-mono-tech text-t-text-3 whitespace-nowrap">
                            {efficiencyLabel}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono-tech tabular-nums text-xs sm:text-sm text-t-text">
                        <span className="inline-flex items-center gap-1 justify-end">
                          <CheckCircle2 className="w-3.5 h-3.5 text-t-ok" />
                          <span>{entry.challengesSolved}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono-tech tabular-nums font-semibold text-t-text">
                        {entry.totalPoints.toLocaleString("vi-VN")}{" "}
                        <span className="text-xs font-normal text-t-text-3">
                          XP
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono-tech text-xs text-t-text-3 hidden md:table-cell whitespace-nowrap">
                        {formatSolvedTimestamp(entry.lastSolvedAt)}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Archival Footer Note */}
        <div className="px-4 py-3 bg-t-bg dark:bg-t-bg/70 border-t border-t-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] font-mono-tech text-t-text-3">
          <span>Chuẩn đối chiếu: CWE™ / MITRE ATT&CK® v14 Scoring Index</span>
          <span>
            {lastSyncedAt
              ? `Cập nhật lúc ${lastSyncedAt.toLocaleTimeString("vi-VN")}`
              : "Đang tải dữ liệu..."}
          </span>
        </div>
      </div>
    </section>
  )
}

export default LeaderboardPanel
