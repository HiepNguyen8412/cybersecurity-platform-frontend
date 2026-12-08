import { useState, useEffect, useCallback, useRef } from "react"
import {
  Plus,
  Search,
  Eye,
  EyeOff,
  Server,
  X,
  Save,
  RefreshCw,
  AlertCircle,
  FlaskConical,
} from "lucide-react"
import AdminHeader from "./components/AdminHeader"
import { Card, Button } from "../../components/common"
import challengeService from "../../services/challengeService"
import api, { parseApiError } from "../../services/api"
import useNotificationStore from "../../stores/useNotificationStore"

const TRACK_OPTIONS = [
  { label: "Phòng thủ Ứng dụng Web", category: "WEB" },
  { label: "Vận hành SOC & Giám sát SIEM", category: "NETWORK" },
  { label: "Điều tra Mạng & Gói tin", category: "FORENSICS" },
  { label: "Bảo mật Đám mây & Hạ tầng", category: "CLOUD" },
  { label: "Mật mã học & Giải mã", category: "CRYPTO" },
  { label: "Khai thác Hệ thống & Mã nhị phân", category: "PWN" },
]

const DIFFICULTY_OPTIONS = [
  { label: "Cơ bản", value: "EASY" },
  { label: "Trung cấp", value: "MEDIUM" },
  { label: "Nâng cao", value: "HARD" },
  { label: "Chuyên gia", value: "HARD" },
]

function mapCategoryToTrack(category) {
  switch (String(category || "").toUpperCase()) {
    case "WEB":
      return "Phòng thủ Ứng dụng Web"
    case "CRYPTO":
      return "Mật mã học & Giải mã"
    case "PWN":
    case "REV":
      return "Khai thác Hệ thống & Mã nhị phân"
    case "FORENSICS":
      return "Điều tra Mạng & Gói tin"
    case "CLOUD":
      return "Bảo mật Đám mây & Hạ tầng"
    default:
      return "Vận hành SOC & Giám sát SIEM"
  }
}

function mapDifficultyLabel(difficulty) {
  switch (String(difficulty || "").toUpperCase()) {
    case "EASY":
    case "BEGINNER":
      return "Cơ bản"
    case "HARD":
      return "Nâng cao"
    case "EXPERT":
      return "Chuyên gia"
    default:
      return "Trung cấp"
  }
}

function getDifficultyBadgeStyle(difficulty) {
  switch (difficulty) {
    case "Chuyên gia":
      return "bg-t-crit-bg text-t-crit border-t-crit/25"
    case "Nâng cao":
      return "bg-t-purple-bg text-t-purple border-t-purple/25"
    case "Trung cấp":
      return "bg-t-accent-bg text-t-accent border-t-accent/25"
    default:
      return "bg-t-ok-bg text-t-ok border-t-ok/25"
  }
}

const mapBackendChallenge = (ch) => ({
  id: ch.id,
  isBackendRecord: true,
  title: ch.title,
  slug: ch.slug,
  category: ch.category || "WEB",
  track: mapCategoryToTrack(ch.category),
  difficulty: mapDifficultyLabel(ch.difficulty),
  points: ch.points || 100,
  containerImage: `cyberpath/ctf-${ch.slug || ch.id}:latest`,
  memoryLimit: "512 MB",
  cpuLimit: "0.5 vCPU",
  flagSecret: "",
  description: ch.description || "Bài thực hành nghiệm thu cờ CTF trên hạ tầng Sandbox cô lập.",
  status: "published",
  instancesActive: ch.solvesCount || 0,
})

const EMPTY_LAB_FORM = {
  title: "",
  track: "Phòng thủ Ứng dụng Web",
  difficulty: "Trung cấp",
  points: 400,
  containerImage: "cyberpath/defense-lab:latest",
  memoryLimit: "512 MB",
  cpuLimit: "0.5 vCPU",
  flagSecret: "",
  description: "",
  status: "published",
}

export function AdminLabs() {
  const [labs, setLabs] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [isLiveCatalog, setIsLiveCatalog] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [trackFilter, setTrackFilter] = useState("all")
  const [visibleFlags, setVisibleFlags] = useState({})

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingLab, setEditingLab] = useState(null)
  const [saving, setSaving] = useState(false)
  const [modalError, setModalError] = useState("")
  const [formData, setFormData] = useState(EMPTY_LAB_FORM)

  const modalCloseBtnRef = useRef(null)
  const previousFocusRef = useRef(null)

  const fetchChallengesCatalog = useCallback(async () => {
    const res = await challengeService.getChallenges()
    if (res.success && res.data) {
      const items = Array.isArray(res.data) ? res.data : res.data.content || []
      return { items: items.map(mapBackendChallenge), isLive: true, error: "" }
    }
    return {
      items: [],
      isLive: false,
      error: res.error || "Không thể tải danh sách phòng Lab từ máy chủ.",
    }
  }, [])

  const loadChallenges = useCallback(async () => {
    setLoading(true)
    setLoadError("")
    try {
      const { items, isLive, error } = await fetchChallengesCatalog()
      setLabs(items)
      setIsLiveCatalog(isLive)
      if (!isLive && error) {
        setLoadError(error)
        useNotificationStore.getState().error("Không thể tải danh sách phòng Lab", error)
      }
    } catch (err) {
      const msg = parseApiError(err, "Không thể tải danh sách phòng Lab từ máy chủ.")
      setLabs([])
      setIsLiveCatalog(false)
      setLoadError(msg)
      useNotificationStore.getState().error("Không thể tải danh sách phòng Lab", msg)
    } finally {
      setLoading(false)
    }
  }, [fetchChallengesCatalog])

  useEffect(() => {
    let ignore = false
    async function initChallenges() {
      setLoading(true)
      setLoadError("")
      try {
        const { items, isLive, error } = await fetchChallengesCatalog()
        if (!ignore) {
          setLabs(items)
          setIsLiveCatalog(isLive)
          if (!isLive && error) {
            setLoadError(error)
          }
        }
      } catch (err) {
        if (!ignore) {
          setLabs([])
          setIsLiveCatalog(false)
          setLoadError(parseApiError(err, "Không thể tải danh sách phòng Lab từ máy chủ."))
        }
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    initChallenges()
    return () => {
      ignore = true
    }
  }, [fetchChallengesCatalog])

  const handleCloseModal = useCallback(() => {
    if (saving) return
    setIsModalOpen(false)
    setEditingLab(null)
    setModalError("")
    setFormData({ ...EMPTY_LAB_FORM })
  }, [saving])

  useEffect(() => {
    if (!isModalOpen) return
    previousFocusRef.current = document.activeElement
    const timer = window.setTimeout(() => {
      modalCloseBtnRef.current?.focus()
    }, 0)

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        handleCloseModal()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("keydown", onKeyDown)
      const prev = previousFocusRef.current
      if (prev && typeof prev.focus === "function") {
        prev.focus()
      }
    }
  }, [isModalOpen, handleCloseModal])

  const toggleFlagVisibility = (id) => {
    setVisibleFlags((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const filteredLabs = labs.filter((l) => {
    const query = searchQuery.trim().toLowerCase()
    const matchSearch =
      !query ||
      l.title.toLowerCase().includes(query) ||
      l.containerImage.toLowerCase().includes(query) ||
      l.track.toLowerCase().includes(query)
    const matchTrack = trackFilter === "all" || l.track === trackFilter
    return matchSearch && matchTrack
  })

  const handleOpenEdit = (lab) => {
    setModalError("")
    setEditingLab(lab)
    setFormData({
      title: lab.title || "",
      track: lab.track || "Phòng thủ Ứng dụng Web",
      difficulty: lab.difficulty || "Trung cấp",
      points: lab.points || 100,
      containerImage: lab.containerImage || "cyberpath/defense-lab:latest",
      memoryLimit: lab.memoryLimit || "512 MB",
      cpuLimit: lab.cpuLimit || "0.5 vCPU",
      flagSecret: lab.isBackendRecord ? "" : lab.flagSecret || "",
      description: lab.description || "",
      status: lab.status || "published",
    })
    setIsModalOpen(true)
  }

  const handleOpenCreate = () => {
    setModalError("")
    setEditingLab(null)
    setFormData({ ...EMPTY_LAB_FORM })
    setIsModalOpen(true)
  }

  const handleSaveLab = async (e) => {
    e.preventDefault()
    if (!formData.title.trim() || saving) return

    setModalError("")
    const trackMeta = TRACK_OPTIONS.find((t) => t.label === formData.track) || TRACK_OPTIONS[0]
    const diffMeta = DIFFICULTY_OPTIONS.find((d) => d.label === formData.difficulty) || DIFFICULTY_OPTIONS[1]
    const trimmedFlag = formData.flagSecret.trim()

    if (!editingLab && !trimmedFlag) {
      const msg = "Vui lòng nhập cờ nghiệm thu (Flag) khi tạo phòng Lab mới."
      setModalError(msg)
      useNotificationStore.getState().error("Thiếu cờ nghiệm thu (Flag)", msg)
      return
    }

    setSaving(true)
    try {
      if (editingLab) {
        const payload = {
          title: formData.title.trim(),
          category: trackMeta.category,
          difficulty: diffMeta.value,
          points: Math.max(10, Number(formData.points) || 100),
          description: formData.description.trim() || editingLab.description || formData.title.trim(),
          active: formData.status === "published",
          ...(trimmedFlag ? { flag: trimmedFlag } : {}),
        }
        await api.put(`/challenges/${editingLab.id}`, payload)
        await loadChallenges()
        useNotificationStore.getState().success(
          "Đã đồng bộ phòng Lab lên máy chủ",
          `Cấu hình thử thách "${formData.title}" đã được cập nhật thành công.`
        )
        setIsModalOpen(false)
        setEditingLab(null)
        setFormData({ ...EMPTY_LAB_FORM })
      } else {
        await api.post("/challenges", {
          title: formData.title.trim(),
          category: trackMeta.category,
          difficulty: diffMeta.value,
          points: Math.max(10, Number(formData.points) || 100),
          description: formData.description.trim() || `Bài thực hành chuyên sâu: ${formData.title.trim()}`,
          flag: trimmedFlag,
        })
        await loadChallenges()
        useNotificationStore.getState().success(
          "Đã tạo phòng Lab mới trên máy chủ",
          `Thử thách "${formData.title}" đã sẵn sàng trên hệ thống.`
        )
        setIsModalOpen(false)
        setEditingLab(null)
        setFormData({ ...EMPTY_LAB_FORM })
      }
    } catch (err) {
      const msg = parseApiError(err, "Đã xảy ra lỗi khi lưu cấu hình phòng Lab lên máy chủ.")
      setModalError(msg)
      useNotificationStore.getState().error("Không thể lưu phòng Lab", msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6 pb-12 animate-fade-in-up">
      <AdminHeader
        title="Quản trị Phòng Lab & Thử thách CTF"
        subtitle="Quản lý ảnh container cô lập, thiết lập cờ nghiệm thu, định mức tài nguyên và trạng thái xuất bản."
        statusLabel={
          loadError
            ? "LỖI ĐỒNG BỘ MÁY CHỦ"
            : isLiveCatalog
              ? "ĐỒNG BỘ DANH MỤC CTF TRỰC TIẾP"
              : "DANH MỤC CHƯA ĐỒNG BỘ"
        }
        statusTone={loadError ? "degraded" : isLiveCatalog ? "operational" : "sample"}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={loadChallenges}
              disabled={loading}
              leftIcon={<RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />}
            >
              Làm mới
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleOpenCreate}
              leftIcon={<Plus className="h-3.5 w-3.5" />}
            >
              Thêm phòng Lab mới
            </Button>
          </div>
        }
      />

      {/* Thanh tìm kiếm & bộ lọc */}
      <Card variant="flat" className="p-4 bg-t-surface border-t-border">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-t-text-3" aria-hidden="true" />
            <input
              id="admin-labs-search"
              name="adminLabsSearch"
              type="text"
              aria-label="Tìm kiếm phòng lab theo tiêu đề hoặc ảnh container"
              placeholder="Tìm kiếm bài lab theo tiêu đề, chuyên đề hoặc ảnh Docker..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl text-xs bg-t-surface-2 border border-t-border text-t-text placeholder:text-t-text-3 focus:outline-none focus:border-t-accent"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              id="admin-labs-track-filter"
              name="adminLabsTrackFilter"
              aria-label="Lọc phòng lab theo chuyên đề"
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value)}
              className="px-3 py-2 rounded-xl text-xs bg-t-surface-2 border border-t-border text-t-text focus:outline-none focus:border-t-accent cursor-pointer"
            >
              <option value="all">Tất cả chuyên đề</option>
              {TRACK_OPTIONS.map((t) => (
                <option key={t.label} value={t.label}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Thông báo lỗi tải dữ liệu */}
      {loadError && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-t-crit/25 dark:border-t-crit/30 bg-t-crit-bg text-xs text-t-crit"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-0.5 min-w-0">
              <p className="font-semibold">Không thể tải danh sách phòng Lab</p>
              <p className="text-t-text-3">{loadError}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={loadChallenges}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            className="shrink-0"
          >
            Thử lại
          </Button>
        </div>
      )}

      {/* Bảng danh mục Lab */}
      <Card variant="flat" padding="none" className="bg-t-surface border-t-border">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="bg-t-surface-2 border-b border-t-border text-t-text-3 font-semibold">
                <th className="py-3 px-4">Phòng Lab & Chuyên đề</th>
                <th className="py-3 px-4">Độ khó</th>
                <th className="py-3 px-4">Điểm XP</th>
                <th className="py-3 px-4">Ảnh Container</th>
                <th className="py-3 px-4">Định mức</th>
                <th className="py-3 px-4">Cờ xác thực</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-t-border">
              {loading ? (
                [0, 1, 2, 3].map((idx) => (
                  <tr key={idx} aria-busy="true" className="animate-pulse">
                    <td className="py-3.5 px-4">
                      <div className="h-4 w-44 rounded bg-t-surface-2 mb-1.5" />
                      <div className="h-3 w-28 rounded bg-t-surface-2" />
                    </td>
                    <td className="py-3.5 px-4"><div className="h-5 w-16 rounded bg-t-surface-2" /></td>
                    <td className="py-3.5 px-4"><div className="h-4 w-14 rounded bg-t-surface-2" /></td>
                    <td className="py-3.5 px-4"><div className="h-4 w-36 rounded bg-t-surface-2" /></td>
                    <td className="py-3.5 px-4"><div className="h-4 w-24 rounded bg-t-surface-2" /></td>
                    <td className="py-3.5 px-4"><div className="h-4 w-28 rounded bg-t-surface-2" /></td>
                    <td className="py-3.5 px-4"><div className="h-4 w-20 rounded bg-t-surface-2" /></td>
                    <td className="py-3.5 px-4 text-right"><div className="h-7 w-16 rounded-lg bg-t-surface-2 ml-auto" /></td>
                  </tr>
                ))
              ) : (
                filteredLabs.map((l) => (
                  <tr
                    key={l.id}
                    className="hover:bg-t-hover dark:hover:bg-t-hover/60 transition-colors"
                  >
                    <td className="py-3.5 px-4 max-w-[260px] min-w-0">
                      <div className="font-semibold text-t-text leading-snug break-words">
                        {l.title}
                      </div>
                      <div className="text-[11px] text-t-accent font-medium mt-0.5 truncate">
                        {l.track}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold font-mono-tech border ${getDifficultyBadgeStyle(l.difficulty)}`}
                      >
                        {l.difficulty}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-mono-tech font-semibold text-t-warn whitespace-nowrap">
                      +{l.points} XP
                    </td>

                    <td className="py-3.5 px-4 font-mono-tech text-[11px] text-t-text-3">
                      <div className="flex items-center gap-1.5">
                        <Server className="h-3.5 w-3.5 text-t-text-3 shrink-0" aria-hidden="true" />
                        <span className="truncate max-w-[180px]" title={l.containerImage}>
                          {l.containerImage}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-mono-tech text-[11px] text-t-text-3 whitespace-nowrap">
                      {l.cpuLimit} &middot; {l.memoryLimit}
                    </td>

                    <td className="py-3.5 px-4 font-mono-tech text-[11px] whitespace-nowrap">
                      {l.isBackendRecord && !l.flagSecret ? (
                        <span
                          className="text-t-text-3"
                          title="Cờ nghiệm thu đã được băm một chiều trên máy chủ"
                        >
                          Đã băm bảo mật (BCrypt)
                        </span>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <span className="text-t-text font-medium">
                            {visibleFlags[l.id] ? l.flagSecret : "FLAG{••••••••••••••••}"}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleFlagVisibility(l.id)}
                            className="p-1 rounded text-t-text-3 hover:text-t-text cursor-pointer"
                            aria-label={visibleFlags[l.id] ? "Ẩn cờ xác thực" : "Hiển thị cờ xác thực"}
                            title={visibleFlags[l.id] ? "Ẩn cờ" : "Hiện cờ"}
                          >
                            {visibleFlags[l.id] ? (
                              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {l.status === "published" ? (
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-t-ok font-medium font-mono-tech">
                          <span className="w-1.5 h-1.5 rounded-full bg-t-ok" aria-hidden="true" />
                          <span>Đã xuất bản</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[11px] text-t-text-3 font-medium font-mono-tech">
                          <span className="w-1.5 h-1.5 rounded-full bg-t-text-3" aria-hidden="true" />
                          <span>Bản nháp</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(l)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-medium text-t-accent hover:bg-t-accent-bg transition-colors border border-t-accent/25 cursor-pointer"
                      >
                        Cấu hình
                      </button>
                    </td>
                  </tr>
                ))
              )}
              {!loading && filteredLabs.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 px-4 text-center">
                    <div className="max-w-md mx-auto space-y-3">
                      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-t-surface-2 border border-t-border text-t-accent">
                        <FlaskConical className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <p className="text-xs sm:text-sm text-t-text-3">
                        {labs.length === 0
                          ? loadError
                            ? "Chưa thể tải danh mục phòng Lab từ máy chủ."
                            : "Chưa có phòng Lab CTF nào trên hệ thống."
                          : "Không tìm thấy bài Lab nào khớp với bộ lọc hiện tại."}
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {labs.length === 0 ? (
                          loadError ? (
                            <Button variant="outline" size="sm" onClick={loadChallenges} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
                              Thử lại
                            </Button>
                          ) : (
                            <Button variant="primary" size="sm" onClick={handleOpenCreate} leftIcon={<Plus className="h-3.5 w-3.5" />}>
                              Thêm phòng Lab mới
                            </Button>
                          )
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSearchQuery("")
                              setTrackFilter("all")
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
      </Card>

      {/* Hộp thoại thêm / cấu hình phòng Lab */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lab-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseModal()
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/75 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg bg-t-surface rounded-2xl border border-t-border p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-t-border">
              <h3
                id="lab-modal-title"
                className="font-serif-editorial text-lg font-semibold text-t-text"
              >
                {editingLab ? "Cấu hình Phòng Lab & Cờ nghiệm thu" : "Thêm Phòng Lab mới"}
              </h3>
              <button
                ref={modalCloseBtnRef}
                type="button"
                aria-label="Đóng hộp thoại cấu hình phòng Lab"
                onClick={handleCloseModal}
                disabled={saving}
                className="p-1 rounded-lg text-t-text-3 hover:text-t-text hover:bg-t-hover cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-t-accent"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {modalError && (
              <div
                role="alert"
                className="flex items-start gap-2 p-3 rounded-xl border border-t-crit/25 dark:border-t-crit/30 bg-t-crit-bg text-xs text-t-crit"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSaveLab} className="text-xs">
              <fieldset disabled={saving} className="space-y-3.5">
              <div>
                <label
                  htmlFor="lab-form-title"
                  className="block text-t-text font-medium mb-1.5"
                >
                  Tiêu đề bài thực hành
                </label>
                <input
                  id="lab-form-title"
                  name="labTitle"
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ví dụ: Khai thác lỗ hổng Server-Side Template Injection"
                  className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text placeholder:text-t-text-3 focus:outline-none focus:border-t-accent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="lab-form-track"
                    className="block text-t-text font-medium mb-1.5"
                  >
                    Chuyên đề đào tạo
                  </label>
                  <select
                    id="lab-form-track"
                    name="labTrack"
                    value={formData.track}
                    onChange={(e) => setFormData({ ...formData, track: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text focus:outline-none focus:border-t-accent"
                  >
                    {TRACK_OPTIONS.map((t) => (
                      <option key={t.label} value={t.label}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="lab-form-difficulty"
                    className="block text-t-text font-medium mb-1.5"
                  >
                    Mức độ khó
                  </label>
                  <select
                    id="lab-form-difficulty"
                    name="labDifficulty"
                    value={formData.difficulty}
                    onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text focus:outline-none focus:border-t-accent"
                  >
                    {DIFFICULTY_OPTIONS.map((d) => (
                      <option key={d.label} value={d.label}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="lab-form-image"
                  className="block text-t-text font-medium mb-1.5"
                >
                  Định danh ảnh Docker Container
                </label>
                <input
                  id="lab-form-image"
                  name="labContainerImage"
                  type="text"
                  required
                  value={formData.containerImage}
                  onChange={(e) => setFormData({ ...formData, containerImage: e.target.value })}
                  placeholder="cyberpath/ssti-node-hardened:v1.0"
                  className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text font-mono-tech focus:outline-none focus:border-t-accent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="lab-form-memory"
                    className="block text-t-text font-medium mb-1.5"
                  >
                    Giới hạn RAM
                  </label>
                  <input
                    id="lab-form-memory"
                    name="labMemoryLimit"
                    type="text"
                    value={formData.memoryLimit}
                    onChange={(e) => setFormData({ ...formData, memoryLimit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text font-mono-tech focus:outline-none focus:border-t-accent"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lab-form-points"
                    className="block text-t-text font-medium mb-1.5"
                  >
                    Điểm XP thưởng
                  </label>
                  <input
                    id="lab-form-points"
                    name="labPoints"
                    type="number"
                    min={10}
                    value={formData.points}
                    onChange={(e) => setFormData({ ...formData, points: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text font-mono-tech focus:outline-none focus:border-t-accent"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="lab-form-flag"
                  className="block text-t-text font-medium mb-1.5"
                >
                  Cờ nghiệm thu (Flag)
                </label>
                <input
                  id="lab-form-flag"
                  name="labFlagSecret"
                  type="text"
                  required={!editingLab?.isBackendRecord}
                  value={formData.flagSecret}
                  onChange={(e) => setFormData({ ...formData, flagSecret: e.target.value })}
                  placeholder={
                    editingLab?.isBackendRecord
                      ? "Để trống nếu giữ nguyên cờ hiện tại trên CSDL"
                      : "FLAG{...}"
                  }
                  className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text font-mono-tech focus:outline-none focus:border-t-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="lab-form-description"
                  className="block text-t-text font-medium mb-1.5"
                >
                  Mô tả mục tiêu kỹ thuật
                </label>
                <textarea
                  id="lab-form-description"
                  name="labDescription"
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Tóm tắt phạm vi lỗ hổng, phương pháp kiểm chứng và yêu cầu vá lỗi..."
                  className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text placeholder:text-t-text-3 focus:outline-none focus:border-t-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="lab-form-status"
                  className="block text-t-text font-medium mb-1.5"
                >
                  Trạng thái xuất bản
                </label>
                <select
                  id="lab-form-status"
                  name="labStatus"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text focus:outline-none focus:border-t-accent"
                >
                  <option value="published">Xuất bản trực tiếp</option>
                  <option value="draft">Bản nháp nội bộ</option>
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-t-border">
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  disabled={saving}
                  onClick={handleCloseModal}
                >
                  Hủy bỏ
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  disabled={saving}
                  isLoading={saving}
                  leftIcon={<Save className="h-3.5 w-3.5" />}
                >
                  {saving ? "Đang lưu..." : editingLab ? "Lưu cấu hình" : "Tạo phòng Lab"}
                </Button>
              </div>
              </fieldset>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminLabs
