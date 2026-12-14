import { useEffect, useState } from "react"
import { RefreshCw, Save } from "lucide-react"
import AdminHeader from "./components/AdminHeader"
import { Button, Card } from "../../components/common"
import adminService from "../../services/adminService"
import { parseApiError } from "../../services/api"

const fields = [
  ["capstoneMinScore", "Điểm tối thiểu để duyệt đồ án", 100, "Áp dụng khi chấm hoặc chấm lại. Kết quả đã lưu được giữ nguyên."],
  ["loginPerMinute", "Lượt đăng nhập mỗi phút trên một IP", 100, "Giới hạn số yêu cầu đăng nhập trong một phút."],
  ["aiPerMinute", "Yêu cầu AI mỗi phút trên một IP", 1000, "Áp dụng cho các dịch vụ AI trên máy chủ."],
]

function validate(data) {
  if (!Number.isInteger(data?.revision) || fields.some(([key]) => !Number.isInteger(data[key]))) {
    throw new Error("Cấu hình máy chủ không hợp lệ.")
  }
  return data
}

export function AdminSettings() {
  const [settings, setSettings] = useState(null)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState("")
  const [saved, setSaved] = useState(false)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let cancelled = false
    adminService.getSettings().then(validate).then((policy) => {
      if (!cancelled) setSettings(policy)
    }).catch((err) => {
      if (!cancelled) setError(parseApiError(err, "Không tải được cấu hình."))
    }).finally(() => {
      if (!cancelled) setBusy(false)
    })
    return () => { cancelled = true }
  }, [reload])

  async function save(event) {
    event.preventDefault()
    if (!settings || busy) return
    setError("")
    setBusy(true)
    setSaved(false)
    try {
      const updated = validate(await adminService.updateSettings(settings))
      const current = validate(await adminService.getSettings())
      if (updated.revision !== current.revision || fields.some(([key]) => current[key] !== settings[key])) {
        setError("Cấu hình đã thay đổi. Hãy kiểm tra lại các giá trị hiện tại.")
      } else {
        setSaved(true)
      }
      setSettings(current)
    } catch (err) {
      setError(parseApiError(err, "Chưa xác nhận được cấu hình. Hãy tải lại trước khi thử lại."))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6 pb-12">
      <AdminHeader title="Chính sách máy chủ"
        subtitle="Quản lý điều kiện duyệt đồ án và giới hạn truy cập trên toàn hệ thống."
        statusLabel={busy ? "ĐANG ĐỒNG BỘ" : error ? "CẦN KIỂM TRA" : "ĐÃ KẾT NỐI"}
        statusTone={error ? "degraded" : "operational"}
        actions={<Button variant="outline" size="sm" disabled={busy}
          leftIcon={<RefreshCw className="h-4 w-4" />}
          onClick={() => {
            setError("")
            setSaved(false)
            setBusy(true)
            setSettings(null)
            setReload((value) => value + 1)
          }}>Tải lại</Button>}
      />
      {error && <p role="alert" className="text-sm text-t-crit">{error}</p>}
      {saved && <p role="status" className="text-sm text-t-ok">Máy chủ đã xác nhận cấu hình mới.</p>}
      {settings && <Card variant="flat" className="p-6">
        <form onSubmit={save} className="divide-y divide-t-border">
          {fields.map(([key, label, max, help]) => (
            <div key={key} className="flex flex-wrap items-center justify-between gap-4 py-5">
              <div>
                <label className="text-sm font-semibold text-t-text" htmlFor={key}>{label}</label>
                <p className="mt-1 text-xs text-t-text-3">{help}</p>
              </div>
              <input className="w-28 rounded-xl border border-t-border bg-t-surface-2 px-3 py-2 text-t-text"
                id={key} required type="number" min={1} max={max} disabled={busy}
                value={settings[key]} onChange={(event) => {
                  setSaved(false)
                  setSettings({ ...settings, [key]: event.target.value === "" ? "" : event.target.valueAsNumber })
                }} />
            </div>
          ))}
          <div className="flex justify-end pt-5">
            <Button type="submit" disabled={busy} leftIcon={<Save className="h-4 w-4" />}>Lưu chính sách</Button>
          </div>
        </form>
      </Card>}
      <p className="text-xs text-t-text-3">
        Trang này chưa hỗ trợ cấu hình xác thực hai lớp, dải mạng tin cậy, cụm Sandbox và webhook SIEM.
        Các tùy chọn từng lưu trên trình duyệt không có hiệu lực trên máy chủ.
      </p>
    </div>
  )
}

export default AdminSettings
