import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowUpRight, Check, CircleAlert, Cpu, Languages, RefreshCw, RotateCcw, Save, Server, SlidersHorizontal } from "lucide-react"
import AdminHeader from "./components/AdminHeader"
import { Button } from "../../components/common"
import useWorkbenchSettings from "../../hooks/useWorkbenchSettings"
import adminService from "../../services/adminService"
import { parseApiError } from "../../services/api"
import { DemoLibrary, TrainingPanel } from "./components/DemoLibrary"
import { modulesFrom, languages, providerNames } from "../workbench/modules"

const languageNames = { ...languages, AUTO: "Mặc định" }

function modelName(item, value) {
  if (value === "LOCAL") return "Quy tắc cục bộ"
  if (value === "AUTO") return item.id === "chat" ? "Người học chọn" : "Tự động"
  return item.models.find((m) => m.id === value)?.name || value
}

function ModuleList({ demo, items, current, drafts, saving, onSelect }) {
  const dirtyCount = items.filter((item) => drafts[item.id]).length
  return (
    <aside className="min-w-0 lg:border-r border-t-border bg-t-surface-2/40">
      <div className="flex items-center justify-between px-4 pt-4 pb-2 lg:px-5 lg:pt-5">
        <h2 className="text-xs uppercase tracking-wider font-mono-tech text-t-text-3">Module</h2>
        {dirtyCount > 0 && <span className="text-xs text-t-warn">{dirtyCount} chưa lưu</span>}
      </div>
      <select className="mx-4 mb-4 w-[calc(100%-2rem)] rounded-lg border border-t-border bg-t-surface p-3 text-sm text-t-text lg:hidden"
        aria-label="Chọn module" value={current.id} disabled={saving} onChange={(e) => onSelect(e.target.value)}>
        {items.map((item) => <option key={item.id} value={item.id}>
          {item.label} · {drafts[item.id] ? "Chưa lưu" : item.policy.enabled ? "Bật" : "Tắt"}
        </option>)}
      </select>
      <div className="hidden lg:block space-y-1 p-2.5" role="group" aria-label="Chọn module">
        {items.map((item) => {
          const { id, label, policy, icon: Icon } = item
          const active = id === current.id
          return (
            <button key={id} type="button" disabled={saving} aria-pressed={active} onClick={() => onSelect(id)}
              className={"flex w-full gap-3 rounded-xl border p-3 text-left transition-colors focus-visible:outline-t-accent " +
                (active ? "border-t-accent/35 bg-t-accent/10 text-t-accent" : "border-transparent text-t-text hover:bg-t-hover")}>
              <Icon size={18} strokeWidth={1.6} className="mt-0.5 shrink-0" />
              <span className="min-w-0 grow">
                <span className="block text-sm font-semibold">{label}</span>
                <span className="mt-1 block truncate text-xs text-t-text-3">
                  {demo ? "Demo · " + item.examples.length + " ví dụ" :
                    modelName(item, policy.model) + (policy.model !== "LOCAL" ? " · " + languageNames[policy.language] : "")}
                </span>
              </span>
              {drafts[id] ? <span className="text-xs text-t-warn">Đã sửa</span> :
                <span className={"mt-1.5 size-2 shrink-0 rounded-full " + (policy.enabled ? "bg-t-ok" : "bg-t-text-3")}>
                  <span className="sr-only">{policy.enabled ? "Bật" : "Tắt"}</span>
                </span>}
            </button>
          )
        })}
      </div>
    </aside>
  )
}

function ModelOptions({ item, draft, keys, change }) {
  const auto = item.id === "chat" ? "Người học tự chọn" : "Tự động theo module"
  const choices = [
    { id: "AUTO", title: auto, detail: item.id === "chat" ? "Chọn trong danh sách bên dưới" : item.models[0]?.name, icon: SlidersHorizontal },
    ...item.models.map((m) => ({ id: m.id, title: providerNames[m.id] || m.id, detail: m.name, icon: Cpu })),
    { id: "LOCAL", title: "Quy tắc cục bộ", detail: "Không gọi dịch vụ LLM", icon: Server },
  ]
  const missing = draft.model === "AUTO"
    ? item.models.length > 0 && item.models.every((m) => keys[m.id] === false)
    : keys[draft.model] === false
  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 text-sm font-semibold">Mô hình ngôn ngữ (LLM)</legend>
      <div className="divide-y divide-t-border overflow-hidden rounded-xl border border-t-border">
        {choices.map(({ id, title, detail, icon: Icon }) => {
          const selected = draft.model === id
          return (
            <label key={id} className={"relative flex cursor-pointer items-center gap-3 px-3 py-2.5 transition-colors focus-within:ring-2 focus-within:ring-inset focus-within:ring-t-accent " +
              (selected ? "bg-t-accent/10" : "hover:bg-t-hover")}>
              <input className="sr-only" type="radio" name="model" value={id} checked={selected}
                onChange={() => change({ model: id })} />
              <Icon size={17} strokeWidth={1.5} className={selected ? "shrink-0 text-t-accent" : "shrink-0 text-t-text-3"} />
              <span className="flex min-w-0 grow flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <span className="text-sm font-medium">{title}</span>
                <span className="break-all text-xs text-t-text-3">{detail}</span>
              </span>
              {typeof keys[id] === "boolean" && <span className={"max-w-20 shrink-0 text-right text-xs " + (keys[id] ? "text-t-ok" : "text-t-warn")}>
                {keys[id] ? "Đã có khóa" : "Thiếu khóa"}
              </span>}
              <span className={"flex size-4 shrink-0 items-center justify-center rounded-full border " +
                (selected ? "border-t-accent bg-t-accent text-white" : "border-t-text-3")}>
                {selected && <Check size={12} strokeWidth={3} />}
              </span>
            </label>
          )
        })}
      </div>
      {missing && draft.enabled ? (
        <p role="status" className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-t-warn">
          <CircleAlert size={15} className="mt-0.5 shrink-0" />
          {draft.model === "AUTO" ? "Các mô hình của module này đều thiếu khóa API." : "Mô hình đã chọn thiếu khóa API."}
          {" "}Máy chủ sẽ dùng quy tắc cục bộ cho đến khi có khóa.
        </p>
      ) : draft.model !== "LOCAL" && <p className="mt-2 text-xs leading-relaxed text-t-text-3">
        Trạng thái khóa lấy từ máy chủ. Cần gửi câu hỏi để kiểm tra phản hồi thực tế.
      </p>}
    </fieldset>
  )
}

export default function AdminAi() {
  const { settings, setSettings, error, retry } = useWorkbenchSettings(adminService.getAiSettings)
  const [selected, setSelected] = useState(null)
  const [drafts, setDrafts] = useState({})
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState("")
  const [saved, setSaved] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [notice, setNotice] = useState("")
  const [libraryError, setLibraryError] = useState("")
  const busy = syncing || saving

  async function refreshLibrary(message) {
    setSyncing(true)
    setNotice(message)
    setLibraryError("")
    try {
      setSettings(await adminService.getAiSettings())
    } catch {
      setLibraryError("Đã ghi nhận thao tác nhưng chưa tải được dữ liệu mới.")
    } finally {
      setSyncing(false)
    }
  }

  async function train() {
    setSyncing(true)
    setNotice("Đang lập chỉ mục học liệu…")
    setLibraryError("")
    try {
      const status = await adminService.trainDemo()
      await refreshLibrary("Đã huấn luyện kho dữ liệu với " + status.indexed + " nguồn.")
    } catch (err) {
      setNotice("")
      setLibraryError(parseApiError(err, "Không thể cập nhật kho dữ liệu."))
      setSyncing(false)
    }
  }

  const demo = settings?.demoOnly === true
  const items = settings ? modulesFrom(settings) : []
  const current = items.find((item) => item.id === selected) || items[0]
  const draft = current && (drafts[current.id] || current.policy)
  const local = draft?.model === "LOCAL"
  const loading = !settings && !error

  const dirty = Boolean(current && drafts[current.id])
  const pending = Object.values(drafts).some(Boolean)
  const changes = []
  if (dirty) {
    const before = current.policy
    if (before.enabled !== draft.enabled) changes.push(draft.enabled ? "Bật module" : "Tắt module")
    if (before.model !== draft.model) changes.push(modelName(current, before.model) + " → " + modelName(current, draft.model))
    if (before.language !== draft.language) changes.push(languageNames[before.language] + " → " + languageNames[draft.language])
  }

  useEffect(() => {
    if (!pending) return
    function warn(event) {
      event.preventDefault()
      event.returnValue = true
    }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [pending])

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
    if (busy || !drafts[current.id]) return
    setSaving(true)
    clearFeedback()
    try {
      const updated = await adminService.updateAiModule(draft)
      if (updated?.module !== draft.module || updated.revision !== draft.revision + 1 ||
          ["model", "language", "enabled"].some((key) => updated[key] !== draft[key])) {
        throw new Error("Chưa xác nhận được cấu hình.")
      }
      setSettings({ ...settings, modules: settings.modules.map((m) => m.module === updated.module ? updated : m) })
      setDrafts({ ...drafts, [current.id]: undefined })
      setSaved(true)
      if (demo) await refreshLibrary("")
    } catch (err) {
      setFailure(parseApiError(err, "Không lưu được cấu hình AI. Hãy tải lại và thử lại."))
    } finally {
      setSaving(false)
    }
  }

  function reset() {
    clearFeedback()
    setDrafts({ ...drafts, [current?.id]: undefined })
  }

  return (
    <div className="space-y-5 pb-10 text-t-text">
      <AdminHeader title="Cấu hình không gian AI"
        subtitle={demo ? "Chế độ demo đang áp dụng cho tất cả module. Bạn có thể bật hoặc tắt từng module cho người học."
          : "Quản lý quyền sử dụng, mô hình và ngôn ngữ trả lời của từng module."}
        statusLabel={loading ? "ĐANG TẢI" : error ? "CHƯA KẾT NỐI" : items.filter((item) => item.policy.enabled).length + " / " + items.length + " MODULE ĐANG BẬT"}
        statusTone={error ? "degraded" : "operational"}
        actions={<Link to={"/workbench?module=" + (current?.id || "chat")} target="_blank" rel="noopener"
          className="inline-flex items-center gap-2 rounded-lg border border-t-border bg-t-surface px-3 py-2 text-sm font-semibold text-t-accent hover:bg-t-hover">
          {demo ? "Mở bản demo" : "Mở không gian AI"} <ArrowUpRight size={16} />
        </Link>}
      />
      {loading && <div role="status" className="animate-pulse rounded-xl bg-t-surface p-8 text-sm text-t-text-3">Đang tải cấu hình…</div>}
      {error && <div role="alert" className="space-y-3 text-sm text-t-crit">
        <p>{error}</p><Button variant="outline" onClick={retry}>Thử lại</Button>
      </div>}
      {demo && <TrainingPanel training={settings.training} busy={busy} onTrain={train} />}
      {notice && <p className="text-sm text-t-text" role="status">{notice}</p>}
      {libraryError && <p className="text-sm text-t-crit" role="alert">{libraryError}{" "}
        <button type="button" onClick={() => refreshLibrary("")} className="text-t-accent underline">Tải lại dữ liệu</button>
      </p>}
      {current && <div className="grid min-w-0 overflow-hidden rounded-2xl border border-t-border bg-t-surface lg:grid-cols-[minmax(16rem,29%)_minmax(0,1fr)]">
        <ModuleList demo={demo} items={items} current={current} drafts={drafts} saving={busy}
          onSelect={(id) => { setSelected(id); clearFeedback() }} />
        <form onSubmit={save} className="min-w-0 border-t border-t-border lg:border-t-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-t-border px-4 py-4 sm:px-6">
            <div className="min-w-0">
              <h2 className="text-lg font-semibold tracking-tight">{current.label}</h2>
              <p className="mt-1 text-xs text-t-text-3">{current.subtitle}</p>
            </div>
            <button type="button" role="switch" aria-label="Bật module" aria-checked={draft.enabled}
              disabled={busy} onClick={() => change({ enabled: !draft.enabled })}
              className="flex items-center gap-2.5 text-sm font-medium">
              {draft.enabled ? "Đang bật" : "Đã tắt"}
              <span className={"flex w-10 rounded-full p-1 " + (draft.enabled ? "justify-end bg-t-accent" : "bg-t-text-3")}>
                <span className="size-4 rounded-full bg-white" />
              </span>
            </button>
          </div>
          <fieldset disabled={busy} className="min-w-0 space-y-5 p-4 sm:px-6 sm:py-5">
            {!draft.enabled && <p className="text-sm text-t-warn">Khi tắt, module bị ẩn với người học và máy chủ từ chối yêu cầu mới.</p>}
            {demo ? (
              <div className="space-y-4">
                <DemoLibrary key={current.id} current={current} refresh={refreshLibrary} busy={busy} />
                <details className="text-sm text-t-text-3">
                  <summary className="cursor-pointer font-medium">Cấu hình LLM được giữ lại</summary>
                  <p className="mt-2 break-words">{modelName(current, draft.model)} · {languages[draft.language]}</p>
                  <p className="mt-1 text-xs">Các lựa chọn này chỉ có hiệu lực khi máy chủ tắt chế độ demo.</p>
                </details>
              </div>
            ) : <>
            <ModelOptions item={current} draft={draft} keys={settings.keyConfigured || {}} change={change} />
            <fieldset disabled={local} className="min-w-0">
              <legend className="mb-3 flex items-center gap-2 text-sm font-semibold"><Languages size={16} /> Ngôn ngữ trả lời của LLM</legend>
              <div className={"flex gap-1 rounded-xl border border-t-border bg-t-surface-2 p-1 " + (local ? "opacity-50" : "")}>
                {Object.entries(languageNames).map(([value, label]) => (
                  <label key={value} className={"flex flex-1 items-center justify-center rounded-lg px-1 py-2 text-center text-xs font-medium sm:text-sm focus-within:ring-2 focus-within:ring-t-accent " +
                    (local ? "cursor-not-allowed " : "cursor-pointer ") +
                    (draft.language === value ? "bg-t-surface text-t-accent shadow-sm" : "text-t-text-3 hover:text-t-text")}>
                    <input type="radio" className="sr-only" name="language" value={value}
                      checked={draft.language === value} onChange={() => change({ language: value })} />
                    {label}
                  </label>
                ))}
              </div>
              <p className="mt-2 text-xs text-t-text-3">Chỉ áp dụng cho câu trả lời từ LLM. Mẫu cục bộ giữ nguyên ngôn ngữ gốc.</p>
            </fieldset>
            </>}
          </fieldset>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-t-border bg-t-surface-2/40 px-4 py-4 sm:px-6">
            <div className="min-w-0 flex-1 basis-44 text-xs leading-relaxed" role="status">
              {failure ? <div role="alert" className="text-t-crit">{failure}
                <button type="button" className="mt-2 flex items-center gap-1 text-t-accent" onClick={() => { reset(); retry() }}>
                  <RefreshCw size={14} /> Bỏ bản nháp này và tải lại
                </button></div> :
                saved ? <span className="text-t-ok">Đã lưu cấu hình module.</span> :
                dirty ? <span className="break-words text-t-warn">Chưa lưu · {changes.join(" · ")}</span> :
                <span className="text-t-text-3">Đã đồng bộ · Phiên bản {draft.revision}</span>}
            </div>
            <div className="flex flex-wrap gap-2">
              {dirty && <Button variant="ghost" disabled={saving} leftIcon={<RotateCcw size={15} />} onClick={reset}>Hoàn tác</Button>}
              <Button type="submit" disabled={busy || !dirty} leftIcon={<Save size={15} />}>
                {saving ? "Đang lưu…" : "Lưu module"}
              </Button>
            </div>
          </div>
        </form>
      </div>}
    </div>
  )
}
