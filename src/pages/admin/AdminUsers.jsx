import AdminPager from "./components/AdminPager"
import { readPages } from "../../services/adminPages"
import { useState, useEffect, useCallback } from "react"
import {
  Search,
  UserPlus,
  X,
  Save,
  RefreshCw,
  Trash2,
} from "lucide-react"
import AdminHeader from "./components/AdminHeader"
import { Card, Button } from "../../components/common"
import adminService from "../../services/adminService"
import useNotificationStore from "../../stores/useNotificationStore"

const ROLE_OPTIONS = [
  { value: "ROLE_ADMIN", label: "Quản trị viên SOC" },
  { value: "ROLE_USER", label: "Học viên" },
]

function getPrimaryRoleCode(roles) {
  if (!Array.isArray(roles) || roles.length === 0) return "ROLE_USER"
  const upper = roles.map((r) => String(r).trim().toUpperCase())
  if (upper.some((r) => r === "ROLE_ADMIN" || r === "ADMIN")) return "ROLE_ADMIN"
  return "ROLE_USER"
}

function getRoleLabel(roleCode) {
  return ROLE_OPTIONS.find((opt) => opt.value === roleCode)?.label || "Học viên"
}

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "CP"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function getRoleBadgeStyle(roleCode) {
  switch (roleCode) {
    case "ROLE_ADMIN":
      return "bg-t-crit-bg text-t-crit border-t-crit/25"
    default:
      return "bg-t-surface-2 text-t-text-3 border-t-border"
  }
}

function mapBackendUser(u) {
  const fullName =
    [u.firstName, u.lastName].filter(Boolean).join(" ").trim() ||
    u.fullName ||
    u.username ||
    u.email ||
    "Người dùng"
  const roleCode = getPrimaryRoleCode(u.roles)
  return {
    id: u.id,
    username: u.username || "",
    firstName: u.firstName || "",
    lastName: u.lastName || "",
    name: fullName,
    email: u.email || "",
    roleCode,
    roleLabel: getRoleLabel(roleCode),
    enabled: u.enabled !== false,
    status: u.enabled === false ? "suspended" : "active",
    createdAt: u.createdAt
      ? new Date(u.createdAt).toLocaleDateString("vi-VN")
      : "—",
  }
}

const EMPTY_CREATE_FORM = {
  username: "",
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  roleCode: "ROLE_USER",
  enabled: true,
}

export function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [submittingActionId, setSubmittingActionId] = useState(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")

  const [selectedUser, setSelectedUser] = useState(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [newUserData, setNewUserData] = useState(EMPTY_CREATE_FORM)

  const [failed, setFailed] = useState(false)
  const loadUsers = useCallback(async () => {
    setLoading(true)
    const res = await readPages(adminService.getUsers)
    setFailed(!res.success)
    setUsers(res.success ? res.data.map(mapBackendUser) : [])
    if (!res.success) useNotificationStore.getState().error("Không thể tải danh sách người dùng", res.error)
    setLoading(false)
  }, [])

  useEffect(() => {
    let ignore = false
    readPages(adminService.getUsers).then((res) => {
      if (ignore) return
      setFailed(!res.success)
      setUsers(res.success ? res.data.map(mapBackendUser) : [])
      if (!res.success) useNotificationStore.getState().error("Không thể tải danh sách người dùng", res.error)
      setLoading(false)
    })
    return () => { ignore = true }
  }, [])

  const filteredUsers = users.filter((u) => {
    const query = searchQuery.trim().toLowerCase()
    const matchSearch =
      !query ||
      u.name.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      u.username.toLowerCase().includes(query)

    const matchRole = roleFilter === "all" || u.roleCode === roleFilter
    const matchStatus = statusFilter === "all" || u.status === statusFilter

    return matchSearch && matchRole && matchStatus
  })
  const [pageIndex, setPageIndex] = useState(0)
  const pageSize = 25
  const page = Math.min(pageIndex, Math.max(0, Math.ceil(filteredUsers.length / pageSize) - 1))
  const pageRows = filteredUsers.slice(page * pageSize, (page + 1) * pageSize)

  const totalActive = users.filter((u) => u.status === "active").length
  const totalSuspended = users.filter((u) => u.status === "suspended").length

  const handleSaveEdit = async (e) => {
    e.preventDefault()
    if (!selectedUser || saving) return

    setSaving(true)
    const payload = {
      firstName: selectedUser.firstName.trim(),
      lastName: selectedUser.lastName.trim(),
      email: selectedUser.email.trim(),
      roles: [selectedUser.roleCode],
      enabled: selectedUser.status === "active",
    }

    const res = await adminService.updateUser(selectedUser.id, payload)
    setSaving(false)

    if (res.success) {
      await loadUsers()
      closeEditModal()
      useNotificationStore.getState().success(
        "Cập nhật hồ sơ thành công",
        `Đã lưu phân quyền và trạng thái tài khoản cho ${selectedUser.email}.`
      )
    } else {
      useNotificationStore.getState().error(
        "Không thể cập nhật người dùng",
        res.error || "Vui lòng kiểm tra lại thông tin đã nhập."
      )
    }
  }

  const handleCreateUser = async (e) => {
    e.preventDefault()
    if (saving) return

    const cleanEmail = newUserData.email.trim().toLowerCase()
    const cleanUsername =
      newUserData.username.trim() ||
      cleanEmail.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "_").slice(0, 50)

    if (!cleanEmail || !newUserData.password || !cleanUsername) {
      useNotificationStore.getState().error(
        "Thiếu thông tin bắt buộc",
        "Vui lòng nhập đầy đủ tên đăng nhập, email và mật khẩu."
      )
      return
    }

    setSaving(true)
    const payload = {
      username: cleanUsername,
      email: cleanEmail,
      password: newUserData.password,
      firstName: newUserData.firstName.trim() || cleanUsername,
      lastName: newUserData.lastName.trim() || "",
      roles: [newUserData.roleCode],
      enabled: newUserData.enabled,
    }

    const res = await adminService.createUser(payload)
    setSaving(false)

    if (res.success) {
      await loadUsers()
      setIsCreateModalOpen(false)
      setNewUserData(EMPTY_CREATE_FORM)
      useNotificationStore.getState().success(
        "Tạo tài khoản thành công",
        `Đã cấp vai trò ${getRoleLabel(newUserData.roleCode)} cho địa chỉ ${cleanEmail}.`
      )
    } else {
      useNotificationStore.getState().error(
        "Không thể tạo tài khoản",
        res.error || "Đã xảy ra lỗi khi tạo người dùng mới."
      )
    }
  }

  const closeEditModal = () => {
    setIsEditModalOpen(false)
    setSelectedUser(null)
  }

  const closeCreateModal = () => {
    setIsCreateModalOpen(false)
    setNewUserData(EMPTY_CREATE_FORM)
  }

  const handleToggleStatus = async (u) => {
    if (submittingActionId) return
    const nextEnabled = u.status !== "active"
    setSubmittingActionId(`toggle-${u.id}`)
    try {
      const res = await adminService.updateUserStatus(u.id, nextEnabled)
      if (res.success) {
        await loadUsers()
        useNotificationStore.getState().success(
          nextEnabled ? "Đã kích hoạt lại tài khoản" : "Đã tạm khóa tài khoản",
          `Tài khoản ${u.email} hiện ở trạng thái: ${nextEnabled ? "Đang hoạt động" : "Tạm khóa"}.`
        )
      } else {
        useNotificationStore.getState().error(
          "Không thể thay đổi trạng thái tài khoản",
          res.error || "Vui lòng thử lại."
        )
      }
    } finally {
      setSubmittingActionId(null)
    }
  }

  const handleDeleteUser = async (u) => {
    if (submittingActionId) return
    if (!window.confirm(`Xác nhận xóa tài khoản "${u.email}"?`)) return
    setSubmittingActionId(`delete-${u.id}`)
    try {
      const res = await adminService.deleteUser(u.id)
      if (res.success) {
        await loadUsers()
        useNotificationStore.getState().success(
          "Đã xóa tài khoản",
          `Tài khoản ${u.email} đã được xóa khỏi hệ thống.`
        )
      } else {
        useNotificationStore.getState().error(
          "Không thể xóa tài khoản",
          res.error || "Vui lòng thử lại."
        )
      }
    } finally {
      setSubmittingActionId(null)
    }
  }

  return (
    <div className="space-y-6 pb-12 animate-fade-in-up">
      <AdminHeader
        title="Quản lý Người dùng & Phân quyền SOC"
        subtitle="Danh bạ học viên và chuyên viên an ninh mạng, kiểm soát vai trò truy cập và trạng thái tài khoản."
        statusLabel={loading ? "ĐANG TẢI" : failed ? "KHÔNG TẢI ĐƯỢC DANH BẠ" : "ĐÃ ĐỒNG BỘ DANH BẠ"}
        statusTone={failed ? "degraded" : "operational"}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={loadUsers}
              disabled={loading}
              leftIcon={<RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />}
            >
              Làm mới
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setNewUserData(EMPTY_CREATE_FORM)
                setIsCreateModalOpen(true)
              }}
              leftIcon={<UserPlus className="h-3.5 w-3.5" />}
            >
              Thêm tài khoản mới
            </Button>
          </div>
        }
      />

      {/* Thống kê tóm tắt danh bạ */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card variant="flat" className="p-4 bg-t-surface border-t-border">
          <div className="text-[11px] font-mono-tech uppercase text-t-text-3">
            Tổng tài khoản
          </div>
          <div className="mt-1 text-2xl font-bold font-mono-tech text-t-text">
            {loading || failed ? "—" : users.length}
          </div>
        </Card>
        <Card variant="flat" className="p-4 bg-t-surface border-t-border">
          <div className="text-[11px] font-mono-tech uppercase text-t-text-3">
            Đang hoạt động
          </div>
          <div className="mt-1 text-2xl font-bold font-mono-tech text-t-ok">
            {loading || failed ? "—" : totalActive}
          </div>
        </Card>
        <Card variant="flat" className="p-4 bg-t-surface border-t-border">
          <div className="text-[11px] font-mono-tech uppercase text-t-text-3">
            Đang tạm khóa
          </div>
          <div className="mt-1 text-2xl font-bold font-mono-tech text-t-crit">
            {loading || failed ? "—" : totalSuspended}
          </div>
        </Card>
      </div>

      {/* Thanh tìm kiếm & lọc */}
      <Card variant="flat" className="p-4 bg-t-surface border-t-border">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-t-text-3" aria-hidden="true" />
            <input
              id="admin-users-search"
              name="adminUsersSearch"
              type="text"
              aria-label="Tìm kiếm người dùng theo tên, username hoặc email"
              placeholder="Tìm kiếm theo họ tên, username hoặc địa chỉ email..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPageIndex(0) }}
              className="w-full pl-10 pr-4 py-2 rounded-xl text-xs bg-t-surface-2 border border-t-border text-t-text placeholder:text-t-text-3 focus:outline-none focus:border-t-accent"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <select
              id="admin-users-role-filter"
              name="adminUsersRoleFilter"
              aria-label="Lọc theo vai trò"
              value={roleFilter}
              onChange={(e) => { setRoleFilter(e.target.value); setPageIndex(0) }}
              className="px-3 py-2 rounded-xl text-xs bg-t-surface-2 border border-t-border text-t-text focus:outline-none focus:border-t-accent cursor-pointer"
            >
              <option value="all">Tất cả vai trò</option>
              {ROLE_OPTIONS.map((role) => (
                <option key={role.value} value={role.value}>
                  {role.label}
                </option>
              ))}
            </select>

            <select
              id="admin-users-status-filter"
              name="adminUsersStatusFilter"
              aria-label="Lọc theo trạng thái tài khoản"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPageIndex(0) }}
              className="px-3 py-2 rounded-xl text-xs bg-t-surface-2 border border-t-border text-t-text focus:outline-none focus:border-t-accent cursor-pointer"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="active">Đang hoạt động</option>
              <option value="suspended">Đã tạm khóa</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Bảng dữ liệu người dùng */}
      <Card variant="flat" padding="none" className="bg-t-surface border-t-border">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="bg-t-surface-2 border-b border-t-border text-t-text-3 font-semibold">
                <th className="py-3 px-4">Thành viên</th>
                <th className="py-3 px-4">Vai trò</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4">Ngày tạo</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-t-border">
              {pageRows.map((u) => (
                <tr
                  key={u.id}
                  className="hover:bg-t-hover dark:hover:bg-t-hover/60 transition-colors"
                >
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-t-surface-2 border border-t-border font-mono-tech text-[11px] font-semibold text-t-accent">
                        {getInitials(u.name)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-t-text">
                          {u.name}
                        </div>
                        <div className="text-[11px] text-t-text-3 font-mono-tech truncate">
                          @{u.username} &middot; {u.email}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-md font-mono-tech text-[10px] font-semibold border ${getRoleBadgeStyle(u.roleCode)}`}
                    >
                      {u.roleLabel}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 whitespace-nowrap">
                    {u.status === "active" ? (
                      <span className="inline-flex items-center gap-1.5 text-t-ok font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-t-ok" aria-hidden="true" />
                        <span>Hoạt động</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-t-crit font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-t-crit" aria-hidden="true" />
                        <span>Tạm khóa</span>
                      </span>
                    )}
                  </td>

                  <td className="py-3.5 px-4 font-mono-tech text-[11px] text-t-text-3 whitespace-nowrap">
                    {u.createdAt}
                  </td>

                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedUser({ ...u })
                          setIsEditModalOpen(true)
                        }}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-medium text-t-accent hover:bg-t-accent-bg transition-colors border border-t-accent/25 cursor-pointer"
                      >
                        Phân quyền
                      </button>

                      <button
                        type="button"
                        disabled={
                          submittingActionId === `toggle-${u.id}` ||
                          submittingActionId === `delete-${u.id}`
                        }
                        onClick={() => handleToggleStatus(u)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors border cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                          u.status === "active"
                            ? "text-t-crit hover:bg-t-crit-bg border-t-crit/25"
                            : "text-t-ok hover:bg-t-ok-bg border-t-ok/25"
                        }`}
                      >
                        {submittingActionId === `toggle-${u.id}`
                          ? "Đang xử lý..."
                          : u.status === "active"
                          ? "Khóa"
                          : "Mở khóa"}
                      </button>

                      <button
                        type="button"
                        disabled={
                          submittingActionId === `toggle-${u.id}` ||
                          submittingActionId === `delete-${u.id}`
                        }
                        onClick={() => handleDeleteUser(u)}
                        aria-label={`Xóa tài khoản ${u.email}`}
                        className="p-1.5 rounded-lg text-t-crit hover:bg-t-crit-bg border border-transparent hover:border-t-crit/25 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-t-text-3">
                    Không tìm thấy thành viên phù hợp với tiêu chí lọc.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <AdminPager page={page} size={pageSize} total={filteredUsers.length} onChange={setPageIndex} />
      </Card>

      {/* Hộp thoại chỉnh sửa quyền */}
      {isEditModalOpen && selectedUser && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-user-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
        >
          <div className="w-full max-w-md bg-t-surface rounded-2xl border border-t-border p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-t-border">
              <h3
                id="edit-user-modal-title"
                className="font-serif-editorial text-lg font-semibold text-t-text"
              >
                Chỉnh sửa quyền & Trạng thái
              </h3>
              <button
                type="button"
                aria-label="Đóng hộp thoại chỉnh sửa"
                onClick={closeEditModal}
                className="p-1 rounded-lg text-t-text-3 hover:text-t-text hover:bg-t-hover cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="edit-user-firstname"
                    className="block text-t-text font-medium mb-1.5"
                  >
                    Họ
                  </label>
                  <input
                    id="edit-user-firstname"
                    type="text"
                    value={selectedUser.firstName}
                    onChange={(e) =>
                      setSelectedUser({ ...selectedUser, firstName: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text focus:outline-none focus:border-t-accent"
                  />
                </div>
                <div>
                  <label
                    htmlFor="edit-user-lastname"
                    className="block text-t-text font-medium mb-1.5"
                  >
                    Tên
                  </label>
                  <input
                    id="edit-user-lastname"
                    type="text"
                    value={selectedUser.lastName}
                    onChange={(e) =>
                      setSelectedUser({ ...selectedUser, lastName: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text focus:outline-none focus:border-t-accent"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-user-email"
                  className="block text-t-text font-medium mb-1.5"
                >
                  Địa chỉ email
                </label>
                <input
                  id="edit-user-email"
                  type="email"
                  required
                  value={selectedUser.email}
                  onChange={(e) =>
                    setSelectedUser({ ...selectedUser, email: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text font-mono-tech focus:outline-none focus:border-t-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-user-role"
                  className="block text-t-text font-medium mb-1.5"
                >
                  Cấp bậc vai trò
                </label>
                <select
                  id="edit-user-role"
                  value={selectedUser.roleCode}
                  onChange={(e) =>
                    setSelectedUser({ ...selectedUser, roleCode: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text focus:outline-none focus:border-t-accent"
                >
                  {ROLE_OPTIONS.map((role) => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="edit-user-status"
                  className="block text-t-text font-medium mb-1.5"
                >
                  Trạng thái tài khoản
                </label>
                <select
                  id="edit-user-status"
                  value={selectedUser.status}
                  onChange={(e) =>
                    setSelectedUser({ ...selectedUser, status: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text focus:outline-none focus:border-t-accent"
                >
                  <option value="active">Hoạt động bình thường</option>
                  <option value="suspended">Tạm khóa (Cách ly bảo mật)</option>
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-t-border">
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={closeEditModal}
                >
                  Hủy bỏ
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  isLoading={saving}
                  leftIcon={<Save className="h-3.5 w-3.5" />}
                >
                  Lưu thay đổi
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Hộp thoại tạo người dùng mới */}
      {isCreateModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-user-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
        >
          <div className="w-full max-w-md bg-t-surface rounded-2xl border border-t-border p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-t-border">
              <h3
                id="create-user-modal-title"
                className="font-serif-editorial text-lg font-semibold text-t-text"
              >
                Thêm chuyên viên / Học viên mới
              </h3>
              <button
                type="button"
                aria-label="Đóng hộp thoại tạo tài khoản"
                onClick={closeCreateModal}
                className="p-1 rounded-lg text-t-text-3 hover:text-t-text hover:bg-t-hover cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="create-user-firstname"
                    className="block text-t-text font-medium mb-1.5"
                  >
                    Họ
                  </label>
                  <input
                    id="create-user-firstname"
                    type="text"
                    placeholder="Nguyễn"
                    value={newUserData.firstName}
                    onChange={(e) =>
                      setNewUserData({ ...newUserData, firstName: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text placeholder:text-t-text-3 focus:outline-none focus:border-t-accent"
                  />
                </div>
                <div>
                  <label
                    htmlFor="create-user-lastname"
                    className="block text-t-text font-medium mb-1.5"
                  >
                    Tên
                  </label>
                  <input
                    id="create-user-lastname"
                    type="text"
                    placeholder="Tuấn Anh"
                    value={newUserData.lastName}
                    onChange={(e) =>
                      setNewUserData({ ...newUserData, lastName: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text placeholder:text-t-text-3 focus:outline-none focus:border-t-accent"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="create-user-username"
                  className="block text-t-text font-medium mb-1.5"
                >
                  Tên đăng nhập (Username)
                </label>
                <input
                  id="create-user-username"
                  type="text"
                  required
                  placeholder="tuananh.soc"
                  value={newUserData.username}
                  onChange={(e) =>
                    setNewUserData({ ...newUserData, username: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text font-mono-tech placeholder:text-t-text-3 focus:outline-none focus:border-t-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="create-user-email"
                  className="block text-t-text font-medium mb-1.5"
                >
                  Địa chỉ email
                </label>
                <input
                  id="create-user-email"
                  type="email"
                  required
                  placeholder="tuananh@cyberpath.edu.vn"
                  value={newUserData.email}
                  onChange={(e) =>
                    setNewUserData({ ...newUserData, email: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text placeholder:text-t-text-3 focus:outline-none focus:border-t-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="create-user-password"
                  className="block text-t-text font-medium mb-1.5"
                >
                  Mật khẩu khởi tạo
                </label>
                <input
                  id="create-user-password"
                  type="password"
                  required
                  minLength={8}
                  placeholder="Tối thiểu 8 ký tự..."
                  value={newUserData.password}
                  onChange={(e) =>
                    setNewUserData({ ...newUserData, password: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text placeholder:text-t-text-3 focus:outline-none focus:border-t-accent"
                />
              </div>

              <div>
                <label
                  htmlFor="create-user-role"
                  className="block text-t-text font-medium mb-1.5"
                >
                  Cấp bậc vai trò
                </label>
                <select
                  id="create-user-role"
                  value={newUserData.roleCode}
                  onChange={(e) =>
                    setNewUserData({ ...newUserData, roleCode: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-t-surface-2 border border-t-border text-t-text focus:outline-none focus:border-t-accent"
                >
                  {ROLE_OPTIONS.map((role) => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-t-border">
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={closeCreateModal}
                >
                  Hủy bỏ
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  type="submit"
                  isLoading={saving}
                  leftIcon={<UserPlus className="h-3.5 w-3.5" />}
                >
                  Tạo tài khoản
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminUsers
