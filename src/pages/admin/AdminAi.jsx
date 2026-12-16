import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowUpRight, RefreshCw, Save } from "lucide-react"
import AdminHeader from "./components/AdminHeader"
import { Button, Card } from "../../components/common"
import useWorkbenchSettings from "../../hooks/useWorkbenchSettings"
import adminService from "../../services/adminService"
import { parseApiError } from "../../services/api"
import { modulesFrom, languages, modelLabel } from "../workbench/modules"

const selectStyle = "mt-2 w-full rounded-xl border border-t-border bg-t-surface-2 px-3 py-3 text-sm text-t-text focus:border-t-accent disabled:opacity-60"

export default function AdminAi() {
  const { settings, setSettings, error, retry } = useWorkbenchSettings()
  const [selected, setSelected] = useState(null)
  const [drafts, setDrafts] = useState({})
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState("")
  const [saved, setSaved] = useState(false)

  const items = settings ? modulesFrom(settings) : []
  const current = items.find((item) => item.id === selected) || items[0]
  const draft = current && (drafts[current.id] || current.policy)
  const local = draft?.model === "LOCAL"
  const loading = !settings && !error

  function clearFeedback() {
    setSaved(false)
    setFailure("")
  }

  function change(patch) {
    clearFeedback()
    const next = { ...draft, ...patch }
    const changed = ["enabled", "language", "model"].some((key) => current.policy[key] !== next[key])
    setDrafts({ ...drafts, [current.id]: changed ? next : undefined })
  }

  async function save(event) {
    event.preventDefault()
    if (saving || !drafts[current.id]) return
    setSaving(true)
    clearFeedback()
    try {
      const updated = await adminService.updateAiModule(draft)
      if (updated?.module !== draft.module || updated.revision !== draft.revision + 1) {
        throw new Error("Chưa xác nhận được cấu hình.")
      }
      setSettings({ ...settings, modules: settings.modules.map((m) => m.module === updated.module ? updated : m) })
      setDrafts({ ...drafts, [current.id]: undefined })
      setSaved(true)
    } catch (err) {
      setFailure(parseApiError(err, "Không lưu được cấu hình AI. Hãy tải lại và thử lại."))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6 pb-12">
      <AdminHeader title="Cấu hình không gian AI"
        subtitle="Chọn module để thiết lập mô hình và ngôn ngữ trả lời cho người học."
        statusLabel={loading ? "ĐANG TẢI" : error ? "CHƯA KẾT NỐI" : items.filter((item) => item.policy.enabled).length + " / " + items.length + " MODULE ĐANG BẬT"}
        statusTone={error ? "degraded" : "operational"}
        actions={<Link to="/workbench" className="inline-flex items-center gap-2 text-sm font-semibold text-t-accent hover:underline">
          Mở không gian AI <ArrowUpRight size={16} />
        </Link>}
      />
      {loading && <p role="status" className="text-sm text-t-text-3">Đang tải cấu hình…</p>}
      {error && <p role="alert" className="text-sm text-t-crit">{error}</p>}
      {(error || failure) && <Button variant="outline" size="sm" leftIcon={<RefreshCw size={15} />}
        onClick={() => {
          clearFeedback()
          setDrafts({ ...drafts, [current?.id]: undefined })
          retry()
        }}>Tải lại cấu hình đã lưu</Button>}
      {current && <div className="grid items-start gap-5 lg:grid-cols-[minmax(15rem,1fr)_2fr]">
        <Card variant="flat" className="min-w-0 p-3">
          <h2 className="px-3 py-2 font-mono-tech text-xs uppercase tracking-wider text-t-text-3">Module</h2>
          <div className="space-y-1" role="group" aria-label="Chọn module">
            {items.map(({ id, icon: Icon, label, policy }) => (
              <button key={id} type="button" aria-pressed={current.id === id} disabled={saving}
                onClick={() => { setSelected(id); clearFeedback() }}
                className={"flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left text-sm font-medium transition-colors " +
                  (id === current.id ? "border-t-accent/40 bg-t-accent/10 text-t-accent" : "border-transparent text-t-text hover:bg-t-hover")}>
                <Icon size={17} className="shrink-0" />
                <span>{label}</span>
                <span className={"ml-auto text-xs " + (drafts[id] ? "text-t-warn" : policy.enabled ? "text-t-ok" : "text-t-text-3")}>
                  {drafts[id] ? "Đã sửa" : policy.enabled ? "Bật" : "Tắt"}
                </span>
              </button>
            ))}
          </div>
        </Card>
        <Card variant="flat" className="min-w-0 p-5 sm:p-6">
          <form onSubmit={save} className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-t-border pb-5">
              <h2 className="text-xl font-semibold text-t-text">{current.label}</h2>
              <button type="button" role="switch" aria-label="Bật module" aria-checked={draft.enabled}
                disabled={saving} onClick={() => change({ enabled: !draft.enabled })}
                className="flex items-center gap-3 text-sm font-medium text-t-text">
                {draft.enabled ? "Đang bật" : "Đã tắt"}
                <span className={"flex w-10 rounded-full p-1 " + (draft.enabled ? "justify-end bg-t-accent" : "bg-t-text-3")}>
                  <span className="h-4 w-4 rounded-full bg-white" />
                </span>
              </button>
            </div>
            <div>
              <label className="text-sm font-semibold text-t-text" htmlFor="ai-model">Mô hình ngôn ngữ (LLM)</label>
              <select id="ai-model" className={selectStyle} disabled={saving} value={draft.model}
                onChange={(e) => change({ model: e.target.value })}>
                <option value="AUTO">{current.id === "chat" ? "Cho phép người học chọn mô hình" : "Tự động theo module"}</option>
                {current.models.map((model) => <option key={model.id} value={model.id}>{modelLabel(model)}</option>)}
                <option value="LOCAL">Chỉ dùng quy tắc cục bộ</option>
              </select>
              <p className="mt-2 text-xs leading-relaxed text-t-text-3">
                {local ? "Máy chủ xử lý bằng quy tắc có sẵn và không gửi dữ liệu tới nhà cung cấp AI."
                  : "Chỉ các mô hình tương thích với module mới xuất hiện ở đây. Nếu dịch vụ AI không khả dụng, máy chủ sẽ dùng quy tắc cục bộ."}
              </p>
            </div>
            <div>
              <label className="text-sm font-semibold text-t-text" htmlFor="ai-language">Ngôn ngữ trả lời của LLM</label>
              <select id="ai-language" className={selectStyle} disabled={saving || local} value={draft.language}
                onChange={(e) => change({ language: e.target.value })}>
                {Object.entries(languages).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <p className="mt-2 text-xs text-t-text-3">Mẫu dành cho khách và kết quả từ quy tắc cục bộ giữ nguyên ngôn ngữ gốc.</p>
            </div>
            {!draft.enabled && <p className="text-sm text-t-warn">Sau khi lưu, module sẽ ẩn với người học và máy chủ sẽ từ chối yêu cầu mới.</p>}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-t-border pt-5">
              <div role="status" className="text-sm text-t-ok">
                {saved && "Đã lưu cấu hình module."}
                {failure && <span role="alert" className="text-t-crit">{failure}</span>}
              </div>
              <Button type="submit" disabled={saving || !drafts[current.id]} leftIcon={<Save size={16} />}>
                {saving ? "Đang lưu…" : "Lưu module"}
              </Button>
            </div>
          </form>
        </Card>
      </div>}
    </div>
  )
}
