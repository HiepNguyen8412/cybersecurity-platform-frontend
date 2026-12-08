import { useState, useEffect, useMemo, useContext, useCallback } from "react"
import {
  Clock,
  Server,
  Terminal,
  CheckCircle2,
  FlaskConical,
  Trophy,
  RotateCcw,
  Users,
  AlertTriangle,
  RefreshCw,
} from "lucide-react"
import { CountUp } from "../../components/common"
import { LabFilterBar } from "./components/LabFilterBar"
import { FlagSubmissionCard } from "./components/FlagSubmissionCard"
import { LeaderboardPanel } from "./components/LeaderboardPanel"
import useLabStore from "../../stores/useLabStore"
import useNotificationStore from "../../stores/useNotificationStore"
import challengeService from "../../services/challengeService"
import AuthContext from "../../context/AuthContext"

const CATEGORY_DEFAULTS = {
  web: {
    mitre: "T1190",
    tags: ["OWASP Top 10", "Web Security"],
    duration: "30 phút",
    durationMinutes: 30,
    targetIp: "10.10.14.89",
    targetPort: "8080",
  },
  soc: {
    mitre: "T1071",
    tags: ["SOC", "DFIR"],
    duration: "35 phút",
    durationMinutes: 35,
    targetIp: "10.10.14.101",
    targetPort: "443",
  },
  network: {
    mitre: "T1557",
    tags: ["Network Security", "PCAP"],
    duration: "35 phút",
    durationMinutes: 35,
    targetIp: "10.10.14.110",
    targetPort: "80",
  },
  cloud: {
    mitre: "T1078.004",
    tags: ["Cloud Security", "IAM"],
    duration: "45 phút",
    durationMinutes: 45,
    targetIp: "10.10.14.120",
    targetPort: "8000",
  },
  crypto: {
    mitre: "T1600",
    tags: ["Cryptography", "CTF"],
    duration: "35 phút",
    durationMinutes: 35,
    targetIp: "10.10.14.22",
    targetPort: "443",
  },
  pwn: {
    mitre: "T1203",
    tags: ["Binary Exploitation", "CTF"],
    duration: "45 phút",
    durationMinutes: 45,
    targetIp: "10.10.14.31",
    targetPort: "9001",
  },
}

const BACKEND_SLUG_META = {
  "classic-sql-injection": {
    mitre: "T1190",
    tags: ["CWE-89", "SQL Injection", "OWASP A03"],
    duration: "25 phút",
    durationMinutes: 25,
    targetIp: "10.10.14.11",
    targetPort: "8080",
  },
  "reflected-xss-search": {
    mitre: "T1059.007",
    tags: ["CWE-79", "Reflected XSS", "DOM"],
    duration: "20 phút",
    durationMinutes: 20,
    targetIp: "10.10.14.12",
    targetPort: "3000",
  },
  "idor-profile-leak": {
    mitre: "T1078",
    tags: ["CWE-639", "IDOR / BOLA", "REST API"],
    duration: "35 phút",
    durationMinutes: 35,
    targetIp: "10.10.14.15",
    targetPort: "8000",
  },
  "rsa-weak-key": {
    mitre: "T1600",
    tags: ["RSA", "Fermat Factorization", "Mật mã học"],
    duration: "40 phút",
    durationMinutes: 40,
    targetIp: "10.10.14.22",
    targetPort: "443",
  },
  "buffer-overflow-101": {
    mitre: "T1203",
    tags: ["CWE-121", "Stack Overflow", "x86/EIP"],
    duration: "50 phút",
    durationMinutes: 50,
    targetIp: "10.10.14.31",
    targetPort: "9001",
  },
}

const CATEGORY_CATALOG = [
  { id: "all", label: "Tất cả" },
  { id: "web", label: "Khai thác Web" },
  { id: "soc", label: "SOC & Pháp chứng" },
  { id: "network", label: "Phòng thủ Mạng" },
  { id: "cloud", label: "Bảo mật Đám mây" },
  { id: "crypto", label: "Mật mã học" },
  { id: "pwn", label: "Nhị phân (PWN)" },
]

const DIFFICULTIES = ["all", "Novice", "Intermediate", "Advanced"]

const DIFFICULTY_LABELS = {
  Novice: "Cơ bản",
  Intermediate: "Trung cấp",
  Advanced: "Nâng cao",
}

function normalizeDifficulty(raw) {
  const upper = String(raw || "").toUpperCase()
  if (upper === "EASY" || upper === "BEGINNER" || upper === "NOVICE") return "Novice"
  if (upper === "HARD" || upper === "ADVANCED") return "Advanced"
  return "Intermediate"
}

function mapChallengeToLab(ch) {
  const slugMeta = BACKEND_SLUG_META[ch.slug]
  const category = String(ch.category || "web").toLowerCase()
  const defaults = CATEGORY_DEFAULTS[category] || CATEGORY_DEFAULTS.web

  return {
    id: ch.slug || `lab-${ch.id}`,
    backendId: ch.id,
    title: ch.title || `Thử thách #${ch.id}`,
    category,
    difficulty: normalizeDifficulty(ch.difficulty),
    duration: slugMeta?.duration || defaults.duration,
    durationMinutes: slugMeta?.durationMinutes || defaults.durationMinutes,
    mitre: slugMeta?.mitre || defaults.mitre,
    points: ch.points || 400,
    tags: slugMeta?.tags || defaults.tags,
    description: ch.description || "Thử thách thực hành bảo mật trên hạ tầng CyberPath.",
    targetIp: slugMeta?.targetIp || defaults.targetIp,
    targetPort: slugMeta?.targetPort || defaults.targetPort,
    solvesCount: typeof ch.solvesCount === "number" ? ch.solvesCount : undefined,
    solved: Boolean(ch.solved),
    hintsCount: typeof ch.hintsCount === "number" ? ch.hintsCount : undefined,
  }
}

export function Labs() {
  const [labs, setLabs] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [dataMode, setDataMode] = useState("loading") // "loading" | "live" | "empty" | "error"
  const [activeView, setActiveView] = useState("catalog") // "catalog" | "leaderboard"
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedDifficulty, setSelectedDifficulty] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")

  const authCtx = useContext(AuthContext)
  const isAuthenticated = Boolean(authCtx?.isAuthenticated)
  const currentUsername = authCtx?.user?.username || ""

  const {
    startLab,
    isRunning,
    activeLab,
    openTerminal,
    completedLabs,
    userPoints,
    setLabCatalog,
    syncSolvedLabs,
    setUserPoints,
    resetLabProgress,
  } = useLabStore()
  const { info } = useNotificationStore()

  const loadChallenges = useCallback(async () => {
    setIsLoading(true)
    setLoadError("")
    try {
      const res = await challengeService.getChallenges()
      if (!res?.success) {
        setLabs([])
        setLabCatalog([])
        setDataMode("error")
        setLoadError(
          res?.error || "Không thể tải danh mục thử thách từ máy chủ. Vui lòng thử lại."
        )
        if (!isAuthenticated) resetLabProgress()
        return
      }

      const rawItems = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.content)
        ? res.data.content
        : []

      if (rawItems.length === 0) {
        setLabs([])
        setLabCatalog([])
        setDataMode("empty")
        if (!isAuthenticated) resetLabProgress()
        return
      }

      const liveLabs = rawItems.map(mapChallengeToLab)
      setLabs(liveLabs)
      setDataMode("live")
      setLabCatalog(liveLabs)

      if (isAuthenticated) {
        const solvedLabs = liveLabs.filter((item) => item.solved)
        if (solvedLabs.length > 0) {
          syncSolvedLabs(solvedLabs.map((item) => item.id))
          setUserPoints(
            solvedLabs.reduce((sum, item) => sum + (Number(item.points) || 0), 0)
          )
        }
      } else {
        resetLabProgress()
      }
    } catch {
      setLabs([])
      setLabCatalog([])
      setDataMode("error")
      setLoadError("Không thể kết nối tới máy chủ để tải danh mục thử thách.")
      if (!isAuthenticated) resetLabProgress()
    } finally {
      setIsLoading(false)
    }
  }, [isAuthenticated, setLabCatalog, syncSolvedLabs, setUserPoints, resetLabProgress])

  useEffect(() => {
    let active = true
    const run = async () => {
      if (active) await loadChallenges()
    }
    run()
    return () => {
      active = false
    }
  }, [loadChallenges])

  const categoriesWithCounts = useMemo(() => {
    const knownIds = new Set(CATEGORY_CATALOG.map((c) => c.id))
    const dynamicExtras = Array.from(new Set(labs.map((l) => l.category)))
      .filter((cat) => cat && !knownIds.has(cat))
      .map((cat) => ({ id: cat, label: cat.toUpperCase() }))

    return [...CATEGORY_CATALOG, ...dynamicExtras]
      .map((cat) => ({
        ...cat,
        count:
          cat.id === "all"
            ? labs.length
            : labs.filter((lab) => lab.category === cat.id).length,
      }))
      .filter((cat) => cat.id === "all" || cat.count > 0)
  }, [labs])

  const filteredLabs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return labs.filter((lab) => {
      const matchesCategory = selectedCategory === "all" || lab.category === selectedCategory
      const matchesDifficulty =
        selectedDifficulty === "all" || lab.difficulty === selectedDifficulty
      const matchesSearch =
        !query ||
        lab.title.toLowerCase().includes(query) ||
        lab.description.toLowerCase().includes(query) ||
        lab.tags.some((t) => t.toLowerCase().includes(query)) ||
        lab.mitre.toLowerCase().includes(query)
      return matchesCategory && matchesDifficulty && matchesSearch
    })
  }, [labs, selectedCategory, selectedDifficulty, searchQuery])

  const handleLaunchLab = (lab) => {
    if (activeLab?.id === lab.id && isRunning) {
      openTerminal()
      info("Truy cập Terminal", `Mở phiên dòng lệnh đang hoạt động: ${lab.title}`)
    } else {
      startLab(lab)
      info("Khởi tạo Sandbox", `Đã cấp phát container cô lập cho: ${lab.title}`)
    }
  }

  const handleResetFilters = () => {
    setSelectedCategory("all")
    setSelectedDifficulty("all")
    setSearchQuery("")
  }

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-8 sm:pt-10 pb-14 space-y-8 animate-fade-in-up">
      {/* ====================================================================
          1. SCHOLARLY HEADER & RANGE TELEMETRY
         ==================================================================== */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-t-border">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-t-surface-2 border border-t-border text-t-accent text-[11px] font-mono-tech font-medium uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-t-accent" aria-hidden="true" />
            <span>§01 // CYBER RANGE · PHÒNG THÍ NGHIỆM CÔ LẬP</span>
          </div>

          <h1 className="page-title">
            Phòng Thí Nghiệm Thực Chiến
          </h1>

          <p className="text-sm sm:text-base text-t-text-3 leading-relaxed">
            Thực nghiệm phân tích lỗ hổng và phòng thủ hệ thống trên môi trường container cô lập. Khởi chạy Sandbox CLI, đối chiếu kỹ thuật MITRE ATT&CK® và nộp Flag xác thực năng lực.
          </p>
        </div>

        {/* Range Status Telemetry & Active Session Shortcut */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          {isRunning && activeLab && (
            <button
              type="button"
              onClick={openTerminal}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-t-accent hover:bg-t-accent-hover text-white font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
            >
              <Terminal className="w-4 h-4 shrink-0" />
              <span>Mở Terminal ({activeLab.title.slice(0, 18)}...)</span>
            </button>
          )}

          <div className="flex items-center gap-3.5 px-4 py-3 rounded-xl border border-t-border bg-t-surface shadow-xs">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-t-accent-bg text-t-accent border border-t-accent/25">
              <Server className="h-5 w-5" strokeWidth={1.6} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-mono-tech font-semibold text-t-text">
                <span className="h-2 w-2 rounded-full bg-t-ok shrink-0" aria-hidden="true" />
                <span>Hạ tầng Sandbox: Sẵn sàng</span>
              </div>
              <div className="text-xs font-mono-tech text-t-text-3 mt-0.5 tabular-nums">
                Tích lũy:{" "}
                <span className="text-t-accent font-semibold">
                  {userPoints.toLocaleString("vi-VN")} XP
                </span>{" "}
                · {completedLabs.length}/{labs.length} hoàn thành
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ====================================================================
          2. SECTION VIEW SWITCHER (CATALOG vs LIVE LEADERBOARD)
         ==================================================================== */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Chuyển đổi chế độ xem Phòng thí nghiệm"
          className="inline-flex items-center p-1 rounded-xl bg-t-surface-2 border border-t-border self-start overflow-x-auto max-w-full"
        >
          <button
            id="tab-labs-catalog"
            type="button"
            role="tab"
            aria-selected={activeView === "catalog"}
            onClick={() => setActiveView("catalog")}
            className={`shrink-0 whitespace-nowrap inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              activeView === "catalog"
                ? "bg-t-surface text-t-text shadow-2xs border border-t-border"
                : "text-t-text-3 hover:text-t-text border border-transparent"
            }`}
          >
            <FlaskConical
              className={`w-4 h-4 ${
                activeView === "catalog" ? "text-t-accent" : ""
              }`}
            />
            <span>Danh mục Thí nghiệm</span>
            <span className="px-1.5 py-0.5 rounded text-[11px] font-mono-tech tabular-nums bg-t-surface-2 dark:bg-t-bg text-t-text-3">
              {labs.length}
            </span>
          </button>

          <button
            id="tab-labs-leaderboard"
            type="button"
            role="tab"
            aria-selected={activeView === "leaderboard"}
            onClick={() => setActiveView("leaderboard")}
            className={`shrink-0 whitespace-nowrap inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              activeView === "leaderboard"
                ? "bg-t-surface text-t-text shadow-2xs border border-t-border"
                : "text-t-text-3 hover:text-t-text border border-transparent"
            }`}
          >
            <Trophy
              className={`w-4 h-4 ${
                activeView === "leaderboard" ? "text-t-accent" : ""
              }`}
            />
            <span>Bảng Xếp Hạng Nghiên Cứu (Live)</span>
          </button>
        </div>

        <div className="text-xs font-mono-tech text-t-text-3 flex items-center gap-2">
          <span>
            Nguồn danh mục:{" "}
            <span className="font-medium text-t-text">
              {dataMode === "live"
                ? "Máy chủ CyberPath API"
                : dataMode === "error"
                ? "Lỗi kết nối máy chủ"
                : dataMode === "empty"
                ? "Máy chủ chưa có thử thách"
                : "Đang đồng bộ..."}
            </span>
          </span>
          <button
            type="button"
            onClick={loadChallenges}
            disabled={isLoading}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-t-surface border border-t-border hover:border-t-accent text-t-text transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${isLoading ? "animate-spin" : ""}`} />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* ====================================================================
          3. ACTIVE TAB CONTENT
         ==================================================================== */}
      {activeView === "leaderboard" ? (
        <LeaderboardPanel
          userPoints={userPoints}
          completedCount={completedLabs.length}
          currentUsername={currentUsername}
        />
      ) : (
        <div className="space-y-6">
          <LabFilterBar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            selectedDifficulty={selectedDifficulty}
            setSelectedDifficulty={setSelectedDifficulty}
            categories={categoriesWithCounts}
            difficulties={DIFFICULTIES}
          />

          {isLoading ? (
            <div
              aria-busy="true"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
            >
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-xl bg-t-surface border border-t-border space-y-4 animate-pulse"
                >
                  <div className="h-5 w-1/3 rounded bg-t-surface-2" />
                  <div className="h-6 w-3/4 rounded bg-t-surface-2" />
                  <div className="h-14 w-full rounded bg-t-surface-2" />
                  <div className="h-20 w-full rounded bg-t-surface-2" />
                </div>
              ))}
            </div>
          ) : dataMode === "error" ? (
            <div className="p-10 rounded-xl bg-t-crit-bg border border-t-crit/25 text-center space-y-3">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-t-surface border border-t-crit/30 text-t-crit">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <p className="font-serif-editorial text-xl font-semibold text-t-text">
                Không thể tải danh mục Phòng Thí Nghiệm
              </p>
              <p className="text-sm text-t-text-3 max-w-md mx-auto">
                {loadError}
              </p>
              <button
                type="button"
                onClick={loadChallenges}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-t-accent hover:bg-t-accent-hover text-white transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Thử lại</span>
              </button>
            </div>
          ) : dataMode === "empty" ? (
            <div className="p-10 rounded-xl bg-t-surface border border-t-border text-center space-y-3">
              <p className="font-serif-editorial text-xl font-semibold text-t-text">
                Chưa có bài thí nghiệm CTF nào trên máy chủ
              </p>
              <p className="text-sm text-t-text-3 max-w-md mx-auto">
                Máy chủ hiện chưa công bố thử thách nào trong danh mục. Vui lòng kiểm tra lại sau hoặc tải lại danh sách.
              </p>
              <button
                type="button"
                onClick={loadChallenges}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-t-surface-2 hover:bg-t-hover text-t-text border border-t-border transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Làm mới danh mục</span>
              </button>
            </div>
          ) : filteredLabs.length === 0 ? (
            <div className="p-10 rounded-xl bg-t-surface border border-t-border text-center space-y-3">
              <p className="font-serif-editorial text-xl font-semibold text-t-text">
                Không tìm thấy bài thí nghiệm phù hợp
              </p>
              <p className="text-sm text-t-text-3 max-w-md mx-auto">
                Thử điều chỉnh từ khóa tìm kiếm, mã MITRE hoặc chọn lại bộ lọc chuyên mục và cấp độ.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-t-surface-2 hover:bg-t-hover text-t-text border border-t-border transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Đặt lại bộ lọc</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {filteredLabs.map((lab, idx) => {
                const isCompleted = completedLabs.includes(lab.id)
                const isCurrentActive = activeLab?.id === lab.id && isRunning
                const difficultyText = DIFFICULTY_LABELS[lab.difficulty] || lab.difficulty

                return (
                  <article
                    key={lab.id}
                    className={`p-5 sm:p-6 rounded-xl flex flex-col justify-between bg-t-surface border transition-colors duration-150 group shadow-xs ${
                      isCurrentActive
                        ? "border-t-accent"
                        : isCompleted
                        ? "border-t-ok/25 dark:border-t-ok/35"
                        : "border-t-border hover:border-t-border-strong"
                    }`}
                  >
                    <div className="space-y-3.5">
                      {/* Specimen Top Bar */}
                      <div className="flex items-center justify-between gap-2 pb-3 border-b border-t-border">
                        <span className="text-[11px] font-mono-tech font-medium px-2 py-0.5 rounded bg-t-surface-2 text-t-text-3 border border-t-border">
                          SPEC-{String(idx + 1).padStart(2, "0")} · {lab.mitre}
                        </span>

                        {isCompleted ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-t-ok-bg text-t-ok border border-t-ok/25">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Đã giải</span>
                          </span>
                        ) : (
                          <span className="text-[11px] font-mono-tech font-semibold px-2.5 py-0.5 rounded-md bg-t-accent-bg text-t-accent border border-t-accent/25">
                            +<CountUp end={lab.points} start={lab.points} duration={600} suffix=" XP" />
                          </span>
                        )}
                      </div>

                      {/* Title & Scholarly Abstract */}
                      <div>
                        <h3 className="text-base font-semibold text-t-text group-hover:text-t-accent-hover transition-colors leading-snug">
                          {lab.title}
                        </h3>
                        <p className="text-xs text-t-text-3 mt-2 leading-relaxed line-clamp-3">
                          {lab.description}
                        </p>
                      </div>

                      {/* Endpoint & Solves Telemetry */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono-tech text-t-text-3">
                        <span>
                          Mục tiêu: {lab.targetIp}:{lab.targetPort}
                        </span>
                        {typeof lab.solvesCount === "number" && (
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            <span>{lab.solvesCount} lượt giải</span>
                          </span>
                        )}
                      </div>

                      {/* Technical Tags */}
                      <div className="flex flex-wrap gap-1.5">
                        {lab.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] font-mono-tech font-medium px-2 py-0.5 rounded bg-t-bg text-t-text-3 border border-t-border"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Flag Submission Subcard */}
                      <div className="pt-1">
                        <FlagSubmissionCard lab={lab} />
                      </div>
                    </div>

                    {/* Specimen Card Footer */}
                    <div className="mt-5 pt-3.5 border-t border-t-border flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-mono-tech text-t-text-3 min-w-0">
                        <Clock className="h-3.5 w-3.5 text-t-text-3 shrink-0" />
                        <span className="whitespace-nowrap">{lab.duration}</span>
                        <span aria-hidden="true">&middot;</span>
                        <span className="font-medium text-t-text whitespace-nowrap">
                          {difficultyText}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleLaunchLab(lab)}
                        className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                          isCurrentActive
                            ? "bg-t-accent hover:bg-t-accent-hover text-t-on-accent"
                            : "bg-t-surface-2 hover:bg-t-hover text-t-text border border-t-border hover:border-t-accent"
                        }`}
                      >
                        <Terminal className="h-3.5 w-3.5" />
                        <span>{isCurrentActive ? "Mở Terminal" : "Khởi Chạy Sandbox"}</span>
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default Labs
