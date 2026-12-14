import { useState, useEffect, useCallback } from "react"
import {
  Plus,
  Search,
  X,
  Save,
  RefreshCw,
  Layers,
  ClipboardCheck,
  Trash2,
} from "lucide-react"
import AdminHeader from "./components/AdminHeader"
import { Card, Badge, Button } from "../../components/common"
import courseService from "../../services/courseService"
import { Link } from "react-router-dom"
import api, { parseApiError } from "../../services/api"
import useNotificationStore from "../../stores/useNotificationStore"

const TRACK_OPTIONS = [
  "Phòng thủ Ứng dụng Web",
  "Vận hành SOC & Giám sát SIEM",
  "Điều tra Mạng & Gói tin",
  "Bảo mật Đám mây & Hạ tầng",
]

const LEVEL_TO_BACKEND = {
  "Cơ bản": "BEGINNER",
  "Trung cấp": "MEDIUM",
  "Nâng cao": "HARD",
  "Chuyên gia": "EXPERT",
}

function mapDifficultyToLevel(difficulty) {
  switch (String(difficulty || "").toUpperCase()) {
    case "BEGINNER":
    case "EASY":
      return "Cơ bản"
    case "HARD":
    case "ADVANCED":
      return "Nâng cao"
    case "EXPERT":
      return "Chuyên gia"
    default:
      return "Trung cấp"
  }
}

const mapBackendCourse = (course) => ({
  ...course,
  code: `#${course.id}`,
  track: course.track ?? "",
  level: mapDifficultyToLevel(course.difficulty),
  status: course.published ? "published" : "draft",
})

const EMPTY_COURSE_FORM = {
  slug: "",
  title: "",
  description: "",
  track: "",
  level: "Trung cấp",
  cvssBase: "",
  status: "draft",
}

export function AdminCourses() {

  // Danh sách khóa học & học phần
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [isLiveCourses, setIsLiveCourses] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [levelFilter, setLevelFilter] = useState("all")

  // Modal tạo / chỉnh sửa khóa học
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [savingCourse, setSavingCourse] = useState(false)
  const [formData, setFormData] = useState(EMPTY_COURSE_FORM)

  // Ngăn kéo quản lý học phần (Modules Drawer)
  const [modulesCourse, setModulesCourse] = useState(null)
  const [courseModules, setCourseModules] = useState([])
  const [loadingModules, setLoadingModules] = useState(false)
  const [savingModule, setSavingModule] = useState(false)
  const [newModuleForm, setNewModuleForm] = useState({
    title: "",
    description: "",
    position: 1,
  })

  const fetchCoursesCatalog = useCallback(async () => {
    const { data } = await api.get("/courses/admin/catalog")
    if (!Array.isArray(data)) throw new Error("Danh sách khóa học không hợp lệ.")
    return { items: data.map(mapBackendCourse), isLive: true }
  }, [])

  const loadCourses = useCallback(async () => {
    setLoading(true)
    try {
      const { items, isLive, error } = await fetchCoursesCatalog()
      setCourses(items)
      setIsLiveCourses(isLive)
      if (!isLive && error) {
        useNotificationStore.getState().error("Không thể tải danh mục khóa học", error)
      }
    } catch (err) {
      setCourses([])
      setIsLiveCourses(false)
      useNotificationStore.getState().error("Không thể tải danh mục khóa học", parseApiError(err))
    } finally {
      setLoading(false)
    }
  }, [fetchCoursesCatalog])

  useEffect(() => {
    let ignore = false
    async function initCourses() {
      try {
        const { items, isLive } = await fetchCoursesCatalog()
        if (!ignore) {
          setCourses(items)
          setIsLiveCourses(isLive)
        }
      } catch {
        if (!ignore) {
          setCourses([])
          setIsLiveCourses(false)
        }
      } finally {
        if (!ignore) setLoading(false)
      }
    }
    initCourses()
    return () => {
      ignore = true
    }
  }, [fetchCoursesCatalog])

  const filteredCourses = courses.filter((c) => {
    const query = searchQuery.trim().toLowerCase()
    const matchSearch =
      !query ||
      c.title.toLowerCase().includes(query) ||
      c.code.toLowerCase().includes(query) ||
      c.slug.toLowerCase().includes(query) ||
      c.track.toLowerCase().includes(query)
    const matchLevel = levelFilter === "all" || c.level === levelFilter
    return matchSearch && matchLevel
  })

  const handleOpenEditCourse = (course) => {
    setSelectedCourse(course)
    setFormData({
      slug: course.slug || "",
      title: course.title || "",
      description: course.description || "",
      track: course.track,
      level: course.level || "Trung cấp",
      cvssBase: course.cvssBase ?? "",
      status: course.status,
    })
    setIsCourseModalOpen(true)
  }

  const handleOpenCreateCourse = () => {
    setSelectedCourse(null)
    setFormData({ ...EMPTY_COURSE_FORM })
    setIsCourseModalOpen(true)
  }

  const handleSaveCourse = async (e) => {
    e.preventDefault()
    if (!formData.title.trim() || savingCourse) return
    setSavingCourse(true)

    const payload = {
      title: formData.title.trim(),
      slug: formData.slug.trim(),
      description: formData.description.trim(),
      difficulty: selectedCourse?.level === formData.level
        ? selectedCourse.difficulty : LEVEL_TO_BACKEND[formData.level],
      published: formData.status === "published",
      metadata: {
        track: formData.track.trim() || null,
        cvssBase: formData.cvssBase === "" ? null : Number(formData.cvssBase),
      },
    }

    try {
      if (selectedCourse) {
        await api.put(`/courses/${selectedCourse.id}`, payload)
        await loadCourses()
        useNotificationStore.getState().success(
          "Đã cập nhật khóa học lên máy chủ",
          `Thông tin giáo trình "${formData.title}" đã được đồng bộ.`
        )
        setIsCourseModalOpen(false)
      } else {
        await api.post("/courses", payload)
        await loadCourses()
        useNotificationStore.getState().success(
          "Đã tạo khóa học mới trên máy chủ",
          `Khóa học "${formData.title}" đã được khởi tạo.`
        )
        setIsCourseModalOpen(false)
      }
    } catch (err) {
      useNotificationStore.getState().error(
        "Không thể lưu khóa học",
        parseApiError(err, "Đã xảy ra lỗi khi lưu khóa học lên máy chủ.")
      )
    } finally {
      setSavingCourse(false)
    }
  }

  // Mở ngăn kéo quản lý Học phần (Modules)
  const handleOpenModulesDrawer = async (course) => {
    setModulesCourse(course)
    setLoadingModules(true)
    setCourseModules([])
    const res = await courseService.getModulesByCourseId(course.id)
    if (!res.success || !Array.isArray(res.data)) {
      setModulesCourse(null)
      useNotificationStore.getState().error("Không thể tải học phần", res.error || "Vui lòng thử lại.")
    } else {
      setCourseModules(res.data)
      setNewModuleForm({
        title: "", description: "",
        position: Math.max(0, ...res.data.map((item) => item.position)) + 1,
      })
    }
    setLoadingModules(false)
  }

  const handleAddModule = async (e) => {
    e.preventDefault()
    if (!modulesCourse || !newModuleForm.title.trim() || savingModule) return
    setSavingModule(true)

    const payload = {
      title: newModuleForm.title.trim(),
      description: newModuleForm.description.trim() || "Nội dung chuyên đề và bài tập thực hành.",
      position: Math.max(1, Number(newModuleForm.position) || courseModules.length + 1),
    }

    try {
      const res = await api.post(`/courses/${modulesCourse.id}/modules`, payload)
      if (res.data) {
        const updated = [...courseModules, res.data].sort((a, b) => a.position - b.position)
        setCourseModules(updated)
        setNewModuleForm({ title: "", description: "", position: Math.max(...updated.map((item) => item.position)) + 1 })
        useNotificationStore.getState().success(
          "Đã thêm học phần mới",
          `Học phần "${payload.title}" đã được lưu vào khóa học.`
        )
      }
    } catch (err) {
      useNotificationStore.getState().error(
        "Không thể thêm học phần",
        parseApiError(err, "Đã xảy ra lỗi khi lưu học phần lên máy chủ.")
      )
    } finally {
      setSavingModule(false)
    }
  }

  const handleDeleteModule = async (mod) => {
    if (!window.confirm(`Gỡ học phần "${mod.title}" và các bài học bên trong?`)) return
    try {
      await api.delete(`/modules/${mod.id}`)
      const nextModules = courseModules.filter((m) => m.id !== mod.id)
      setCourseModules(nextModules)
      await loadCourses()
      useNotificationStore.getState().warning(
        "Đã gỡ học phần",
        `Học phần "${mod.title}" đã được xóa khỏi cấu trúc khóa học.`
      )
    } catch (err) {
      useNotificationStore.getState().error(
        "Không thể gỡ học phần",
        parseApiError(err, "Đã xảy ra lỗi khi xóa học phần trên máy chủ.")
      )
    }
  }

  return (
    <div className="space-y-6 pb-12 animate-fade-in-up">
      <AdminHeader
        title="Quản trị Khóa học, Học phần & Thẩm định Capstone"
        subtitle="Quản lý danh mục giáo trình, cấu trúc học phần chuyên đề và chấm điểm đồ án Capstone theo khung chuẩn NIST NICE."
        statusLabel={loading ? "ĐANG TẢI" : isLiveCourses ? "ĐÃ ĐỒNG BỘ" : "KHÔNG TẢI ĐƯỢC DỮ LIỆU"}
        statusTone={isLiveCourses ? "operational" : "degraded"}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={loadCourses}
              disabled={loading}
              leftIcon={<RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />}
            >
              Làm mới
            </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleOpenCreateCourse}
                leftIcon={<Plus className="h-3.5 w-3.5" />}
              >
                Thêm khóa học mới
              </Button>
          </div>
        }
      />

      <Link to="/admin/capstones" className="inline-flex items-center gap-2 text-sm text-t-accent">
        <ClipboardCheck className="h-4 w-4" /> Thẩm định đồ án Capstone
      </Link>
        <div className="space-y-4">
          <Card variant="flat" className="p-4 bg-t-surface border-t-border">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-t-text-3" aria-hidden="true" />
                <input
                  id="admin-courses-search"
                  name="adminCoursesSearch"
                  type="text"
                  aria-label="Tìm kiếm khóa học theo mã, tiêu đề hoặc chuyên đề"
                  placeholder="Tìm kiếm theo mã khóa học, tiêu đề hoặc chuyên đề..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl text-xs bg-t-surface-2 border border-t-border text-t-text placeholder:text-t-text-3 focus:outline-none focus:border-t-accent"
                />
              </div>

              <select
                id="admin-courses-level-filter"
                name="adminCoursesLevelFilter"
                aria-label="Lọc khóa học theo cấp độ"
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="px-3 py-2 rounded-xl text-xs bg-t-surface-2 border border-t-border text-t-text focus:outline-none focus:border-t-accent cursor-pointer"
              >
                <option value="all">Tất cả cấp độ</option>
                <option value="Cơ bản">Cơ bản</option>
                <option value="Trung cấp">Trung cấp</option>
                <option value="Nâng cao">Nâng cao</option>
                <option value="Chuyên gia">Chuyên gia</option>
              </select>
            </div>
          </Card>

          <Card variant="flat" padding="none" className="bg-t-surface border-t-border">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="bg-t-surface-2 border-b border-t-border text-t-text-3 font-semibold">
                    <th className="py-3 px-4">Mã & Giáo trình</th>
                    <th className="py-3 px-4">Chuyên đề</th>
                    <th className="py-3 px-4">Cấp độ</th>
                    <th className="py-3 px-4">Tham chiếu CVSS</th>
                    <th className="py-3 px-4">Bài học / Học viên</th>
                    <th className="py-3 px-4">Trạng thái</th>
                    <th className="py-3 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-t-border">
                  {filteredCourses.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-t-hover dark:hover:bg-t-hover/60 transition-colors"
                    >
                      <td className="py-3.5 px-4 max-w-[280px]">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono-tech text-[10px] font-semibold px-2 py-0.5 rounded bg-t-surface-2 text-t-accent border border-t-border">
                            {c.code}
                          </span>
                          <span className="text-[10px] font-mono-tech text-t-text-3 truncate">
                            {c.slug}
                          </span>
                        </div>
                        <div className="font-semibold text-t-text leading-snug">
                          {c.title}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-t-text-3 whitespace-nowrap">
                        {c.track || "Chưa phân loại"}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <Badge variant="primary" size="sm">
                          {c.level}
                        </Badge>
                      </td>

                      <td className="py-3.5 px-4 font-mono-tech text-[11px] font-medium text-t-crit whitespace-nowrap">
                        {c.cvssBase == null ? "—" : `CVSS ${c.cvssBase}`}
                      </td>

                      <td className="py-3.5 px-4 font-mono-tech text-[11px] text-t-text-3 whitespace-nowrap">
                        <div className="font-semibold text-t-text">
                          {c.lessonsCount} bài học
                        </div>
                        <div className="text-[10px] text-t-text-3">
                          {c.enrolledCount} học viên ghi danh
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {c.status === "published" ? (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-t-ok">
                            <span className="w-1.5 h-1.5 rounded-full bg-t-ok" aria-hidden="true" />
                            <span>Đã xuất bản</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-t-text-3">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" aria-hidden="true" />
                            <span>Bản nháp</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenModulesDrawer(c)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-t-text bg-t-surface-2 hover:bg-t-hover border border-t-border transition-colors cursor-pointer"
                          >
                            <Layers className="h-3 w-3" aria-hidden="true" />
                            <span>Học phần</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEditCourse(c)}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-medium text-t-accent hover:bg-t-accent-bg border border-t-accent/25 transition-colors cursor-pointer"
                          >
                            Chỉnh sửa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredCourses.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-t-text-3">
                        {loading ? "Đang tải khóa học..." : isLiveCourses
                          ? "Không có khóa học nào khớp với tiêu chí tìm kiếm."
                          : "Không tải được danh sách khóa học. Hãy thử làm mới."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      {/* ====================================================================
          MODAL: TẠO / CHỈNH SỬA KHÓA HỌC
         ==================================================================== */}
      {isCourseModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg bg-t-surface rounded-2xl border border-t-border p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-t-border">
              <h3
                id="course-modal-title"
                className="font-serif-editorial text-lg font-semibold text-t-text"
              >
                {selectedCourse ? "Chỉnh sửa Khóa học" : "Thêm Khóa học mới"}
              </h3>
              <button
                type="button"
                aria-label="Đóng hộp thoại khóa học"
                onClick={() => setIsCourseModalOpen(false)}
                className="p-1 rounded-lg text-t-text-3 hover:text-t-text hover:bg-t-hover cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveCourse} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="course-form-code"
                    className="block text-t-text font-medium mb-1.5"
                  >
                    Mã đường dẫn (slug)
                  </label>
                  <input
                    id="course-form-code"
                    name="courseCode"
                    type="text"
                    required
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text font-mono-tech focus:outline-none focus:border-t-accent"
                  />
                </div>
                <div>
                  <label
                    htmlFor="course-form-level"
                    className="block text-t-text font-medium mb-1.5"
                  >
                    Cấp độ đào tạo
                  </label>
                  <select
                    id="course-form-level"
                    name="courseLevel"
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text focus:outline-none focus:border-t-accent"
                  >
                    <option value="Cơ bản">Cơ bản</option>
                    <option value="Trung cấp">Trung cấp</option>
                    <option value="Nâng cao">Nâng cao</option>
                    <option value="Chuyên gia">Chuyên gia</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="course-form-title"
                  className="block text-t-text font-medium mb-1.5"
                >
                  Tên khóa học
                </label>
                <input
                  id="course-form-title"
                  name="courseTitle"
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ví dụ: Kỹ thuật phân tích mã độc nâng cao"
                  className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text placeholder:text-t-text-3 focus:outline-none focus:border-t-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="course-form-track"
                  className="block text-t-text font-medium mb-1.5"
                >
                  Chuyên đề đào tạo
                </label>
                <input list="course-track-options" maxLength={160}
                  id="course-form-track"
                  name="courseTrack"
                  value={formData.track}
                  onChange={(e) => setFormData({ ...formData, track: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text focus:outline-none focus:border-t-accent"
                />
                <datalist id="course-track-options">
                  {TRACK_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </datalist>
              </div>

              <div>
                <label
                  htmlFor="course-form-description"
                  className="block text-t-text font-medium mb-1.5"
                >
                  Tóm tắt mục tiêu học thuật
                </label>
                <textarea
                  id="course-form-description"
                  name="courseDescription"
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Mô tả trọng tâm kiến thức, chuẩn tham chiếu và năng lực đầu ra..."
                  className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text placeholder:text-t-text-3 focus:outline-none focus:border-t-accent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="course-form-cvss"
                    className="block text-t-text font-medium mb-1.5"
                  >
                    Điểm CVSS tham chiếu
                  </label>
                  <input
                    id="course-form-cvss"
                    name="courseCvss"
                    type="number" min={0} max={10} step={0.1}
                    value={formData.cvssBase}
                    onChange={(e) => setFormData({ ...formData, cvssBase: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text font-mono-tech focus:outline-none focus:border-t-accent"
                  />
                </div>
                <div>
                  <label
                    htmlFor="course-form-status"
                    className="block text-t-text font-medium mb-1.5"
                  >
                    Trạng thái
                  </label>
                  <select
                    id="course-form-status"
                    name="courseStatus"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text focus:outline-none focus:border-t-accent"
                  >
                    <option value="published">Đã xuất bản</option>
                    <option value="draft">Bản nháp</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-t-border">
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={() => setIsCourseModalOpen(false)}
                >
                  Hủy bỏ
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  isLoading={savingCourse}
                  leftIcon={<Save className="h-3.5 w-3.5" />}
                >
                  Lưu khóa học
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================
          DRAWER: QUẢN LÝ HỌC PHẦN (MODULES) CỦA KHÓA HỌC
         ==================================================================== */}
      {modulesCourse && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modules-drawer-title"
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs"
        >
          <div className="w-full max-w-xl h-full bg-t-surface border-l border-t-border flex flex-col shadow-2xl">
            <div className="p-5 border-b border-t-border flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono-tech uppercase text-t-accent font-semibold">
                  Cấu trúc học phần &middot; {modulesCourse.code}
                </div>
                <h3
                  id="modules-drawer-title"
                  className="font-serif-editorial text-lg font-semibold text-t-text mt-0.5"
                >
                  {modulesCourse.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Đóng ngăn kéo học phần"
                onClick={() => setModulesCourse(null)}
                className="p-1.5 rounded-lg text-t-text-3 hover:text-t-text hover:bg-t-hover cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Danh sách học phần */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-t-text">
                    Danh sách học phần hiện có ({courseModules.length})
                  </span>
                  {loadingModules && (
                    <span className="font-mono-tech text-[11px] text-t-text-3">
                      Đang tải dữ liệu...
                    </span>
                  )}
                </div>

                {courseModules.map((mod) => (
                  <div
                    key={mod.id}
                    className="p-3.5 rounded-xl bg-t-surface-2 border border-t-border flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono-tech font-semibold bg-t-surface text-t-accent border border-t-border">
                          Chương {mod.position}
                        </span>
                        <h4 className="text-xs font-semibold text-t-text truncate">
                          {mod.title}
                        </h4>
                      </div>
                      {mod.description && (
                        <p className="text-[11px] text-t-text-3 leading-relaxed">
                          {mod.description}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteModule(mod)}
                      aria-label={`Gỡ học phần ${mod.title}`}
                      className="p-1.5 rounded-lg text-t-crit hover:bg-t-crit-bg shrink-0 cursor-pointer"
                      title="Gỡ học phần"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}

                {!loadingModules && courseModules.length === 0 && (
                  <div className="p-6 text-center rounded-xl border border-dashed border-t-border-strong dark:border-t-border text-xs text-t-text-3">
                    Chưa có học phần nào được khởi tạo cho khóa học này.
                  </div>
                )}
              </div>

              {/* Biểu mẫu thêm học phần */}
              <form
                onSubmit={handleAddModule}
                className="p-4 rounded-xl bg-t-bg border border-t-border space-y-3 text-xs"
              >
                <div className="font-semibold text-t-text">
                  Bổ sung học phần mới
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="sm:col-span-1">
                    <label
                      htmlFor="module-form-position"
                      className="block text-t-text-3 font-medium mb-1"
                    >
                      Thứ tự
                    </label>
                    <input
                      id="module-form-position"
                      name="modulePosition"
                      type="number"
                      min={1}
                      required
                      value={newModuleForm.position}
                      onChange={(e) =>
                        setNewModuleForm({ ...newModuleForm, position: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-t-surface border border-t-border text-t-text font-mono-tech focus:outline-none focus:border-t-accent"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label
                      htmlFor="module-form-title"
                      className="block text-t-text-3 font-medium mb-1"
                    >
                      Tiêu đề học phần
                    </label>
                    <input
                      id="module-form-title"
                      name="moduleTitle"
                      type="text"
                      required
                      placeholder="Ví dụ: Kiểm soát truy cập theo vai trò & Chống leo thang"
                      value={newModuleForm.title}
                      onChange={(e) =>
                        setNewModuleForm({ ...newModuleForm, title: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-t-surface border border-t-border text-t-text placeholder:text-t-text-3 focus:outline-none focus:border-t-accent"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="module-form-description"
                    className="block text-t-text-3 font-medium mb-1"
                  >
                    Mô tả nội dung
                  </label>
                  <textarea
                    id="module-form-description"
                    name="moduleDescription"
                    rows={2}
                    placeholder="Tóm tắt kiến thức trọng tâm và bài lab liên kết..."
                    value={newModuleForm.description}
                    onChange={(e) =>
                      setNewModuleForm({ ...newModuleForm, description: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-t-surface border border-t-border text-t-text placeholder:text-t-text-3 focus:outline-none focus:border-t-accent"
                  />
                </div>

                <div className="flex justify-end">
                  <Button
                    variant="primary"
                    size="sm"
                    type="submit"
                    isLoading={savingModule}
                    leftIcon={<Plus className="h-3.5 w-3.5" />}
                  >
                    Thêm học phần
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default AdminCourses
