import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Database, Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react"
import { Button } from "../../../components/common"
import { parseApiError } from "../../../services/api"
import adminService from "../../../services/adminService"

const inputClass = "mt-1.5 w-full rounded-lg border border-t-border bg-t-bg px-3 py-2 text-sm text-t-text focus:border-t-accent focus:outline-none"
const empty = { name: "", application: "", feature: "", keywords: "", context: "", sample: "", title: "", answer: "", steps: [], revision: 0 }

function Editor({ item, action, current, close, refresh }) {
  const dialog = useRef(null)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const removing = action === "delete"
  const heading = removing ? "Xóa tình huống" : item.id ? "Sửa tình huống" : "Thêm tình huống"

  useEffect(() => {
    const el = dialog.current
    el.showModal()
    return () => el.close()
  }, [])

  function field(key, label, max, rows, hint, optional = false) {
    const Input = rows ? "textarea" : "input"
    const initial = key === "steps" ? item.steps.join("\n") : item[key]
    return (
      <label className="block min-w-0 text-sm font-medium">
        {label}{optional && <span className="font-normal text-t-text-3"> · Tùy chọn</span>}
        <Input name={key} rows={rows} required={!optional} defaultValue={initial}
          placeholder={hint} maxLength={max} className={inputClass} />
      </label>
    )
  }

  async function submit(event) {
    event.preventDefault()
    event.stopPropagation()
    if (busy) return
    setError("")
    const form = new FormData(event.currentTarget)
    setBusy(true)
    try {
      if (removing) {
        await adminService.deleteDemo(item.id, item.revision)
      } else {
        const data = Object.fromEntries(form)
        data.steps = data.steps.split("\n").map((line) => line.trim()).filter(Boolean)
        if (!data.steps.length || data.steps.length > 12 || data.steps.some((step) => step.length > 500)) {
          setError("Nhập từ 1 đến 12 bước. Mỗi bước tối đa 500 ký tự.")
          return
        }
        if (["name", "context", "title", "answer", "application", "feature"].some((key) => !data[key].trim())) {
          setError("Vui lòng điền đủ nội dung bắt buộc.")
          return
        }
        const input = { ...data, module: current.module, revision: item.revision }
        if (item.id) await adminService.updateDemo(item.id, input)
        else await adminService.createDemo(input)
      }
      await refresh(removing ? "Đã xóa tình huống." : "Đã lưu tình huống và lời giải.")
      close()
    } catch (err) {
      setError(parseApiError(err, "Chưa xác nhận được thay đổi. Hãy kiểm tra lại danh sách."))
    } finally {
      setBusy(false)
    }
  }

  return createPortal(
    <dialog ref={dialog} onCancel={(e) => { e.preventDefault(); if (!busy) close() }}
      aria-labelledby="demo-heading"
      className="fixed inset-0 m-auto max-h-[92dvh] w-[94vw] max-w-2xl overflow-hidden rounded-2xl border border-t-border bg-t-surface text-t-text shadow-xl backdrop:bg-black/60">
      <form onSubmit={submit} className="flex max-h-[90dvh] flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-t-border px-5 py-4">
          <div>
            <p className="text-xs font-medium text-t-accent">{current.label}</p>
            <h2 id="demo-heading" className="mt-1 text-lg font-semibold">{heading}</h2>
          </div>
          <button type="button" aria-label="Đóng" disabled={busy} onClick={close} className="rounded-lg p-2 hover:bg-t-hover"><X size={18} /></button>
        </header>
        <fieldset disabled={busy} className="min-h-0 min-w-0 space-y-4 overflow-y-auto p-5">
          {removing ? <p className="break-words text-sm leading-relaxed">
            Xóa <strong>{item.name}</strong> cùng lời giải mẫu khỏi module này? Tình huống sẽ biến mất khỏi danh sách và kết quả gợi ý.
          </p> : <>
            <p className="text-xs leading-relaxed text-t-text-3">Nội dung hiển thị công khai khi module đang bật. Chỉ dùng ví dụ minh họa, không nhập dữ liệu cá nhân hoặc khóa bí mật.</p>
            {field("name", "Tên tình huống", 140)}
            <div className="grid gap-4 sm:grid-cols-2">
              {field("application", "Ứng dụng", 100, undefined, "Ví dụ: Lịch học")}
              {field("feature", "Tính năng", 120, undefined, "Ví dụ: Sao lưu dữ liệu")}
            </div>
            {field("keywords", "Từ khóa gợi ý", 400, undefined, "sao lưu, backup, khôi phục", true)}
            {field("context", current.id === "chat" ? "Câu hỏi mẫu" : "Mô tả tình huống", 2500, 3)}
            {field("sample", "Dữ liệu minh họa", 6000, 3, "Văn bản mẫu", true)}
            <h3 className="border-t border-t-border pt-4 text-base font-semibold">Lời giải mẫu</h3>
            {field("title", "Tiêu đề lời giải", 200)}
            {field("answer", "Nội dung lời giải", 5000, 4)}
            {field("steps", "Các bước gợi ý", 6100, 3, "Mỗi bước một dòng, tối đa 12 bước")}
          </>}
        </fieldset>
        <footer className="space-y-2 border-t border-t-border px-5 py-3">
          {error && <p role="alert" className="text-sm text-t-crit">{error}</p>}
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" disabled={busy} onClick={close}>Hủy</Button>
            <Button type="submit" variant={removing ? "danger" : "primary"} disabled={busy}>
              {busy ? "Đang cập nhật kho…" : removing ? "Xác nhận xóa" : "Lưu tình huống"}
            </Button>
          </div>
        </footer>
      </form>
    </dialog>, document.body
  )
}

export function DemoLibrary({ current, refresh, busy }) {
  const [editor, setEditor] = useState(null)
  const [filter, setFilter] = useState("")
  const entries = current.examples.filter((item) => [item.name, item.application, item.feature, item.keywords]
    .join(" ").toLowerCase().includes(filter.trim().toLowerCase()))
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Tình huống và lời giải ({current.examples.length})</h3>
        <Button size="sm" disabled={busy} leftIcon={<Plus size={15} />} onClick={() => setEditor({ action: "new", item: empty })}>
          Thêm tình huống
        </Button>
      </div>
      {(filter || current.examples.length > 4) && <input aria-label="Lọc tình huống" className={inputClass}
        placeholder="Lọc theo tên, ứng dụng hoặc tính năng" value={filter} onChange={(e) => setFilter(e.target.value)} />}
      {!entries.length && <p className="text-sm text-t-text-3">{filter ? "Không có kết quả." : "Chưa có tình huống. Hãy thêm ví dụ đầu tiên."}</p>}
      <div className="divide-y divide-t-border">
        {entries.map((item) => (
          <div key={item.id} className="flex flex-wrap items-start gap-2 py-3">
            <details className="min-w-0 flex-1 basis-52 break-words">
              <summary className="cursor-pointer text-sm font-semibold">{item.name}</summary>
              <p className="mt-2 whitespace-pre-wrap text-sm">{item.context}</p>
              {item.sample && <pre className="mt-2 whitespace-pre-wrap break-words rounded-lg bg-t-bg p-3 font-mono-tech text-xs">{item.sample}</pre>}
              <p className="mt-3 font-semibold">{item.title}</p>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{item.answer}</p>
              <ol className="ml-4 mt-2 list-decimal text-sm">{item.steps.map((step, i) => <li key={i}>{step}</li>)}</ol>
              {item.keywords && <p className="mt-2 text-xs text-t-text-3">{item.keywords}</p>}
            </details>
            <div className="flex gap-1">
              <Button size="sm" variant="ghost" disabled={busy} aria-label={"Sửa " + item.name}
                leftIcon={<Pencil size={14} />} onClick={() => setEditor({ action: "edit", item })}>Sửa</Button>
              <Button size="sm" variant="ghost" disabled={busy} aria-label={"Xóa " + item.name} className="text-t-crit"
                leftIcon={<Trash2 size={14} />} onClick={() => setEditor({ action: "delete", item })}>Xóa</Button>
            </div>
            <p className="w-full break-words text-xs text-t-text-3">{item.application} · {item.feature}</p>
          </div>
        ))}
      </div>
      {editor && <Editor {...editor} current={current} refresh={refresh} close={() => setEditor(null)} />}
    </div>
  )
}

export function TrainingPanel({ training, busy, onTrain }) {
  if (!training) return null
  return (
    <section className="space-y-3 rounded-2xl border border-t-border bg-t-surface p-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="flex items-center gap-2 text-base font-semibold"><Database size={17} className="text-t-accent" /> Kho dữ liệu học</h2>
            <span className="rounded-full border border-t-ok/25 bg-t-ok-bg px-2 py-0.5 text-xs font-medium text-t-ok">
              Tự động huấn luyện
            </span>
          </div>
          <p className="mt-1 text-sm text-t-text-3">{training.examples} tình huống kèm lời giải · {training.lessons} bài học đã xuất bản · {training.indexed} nguồn đã lập chỉ mục</p>
        </div>
        <Button disabled={busy} variant="outline" leftIcon={<RefreshCw size={15} />} onClick={onTrain}>
          {training.version ? "Huấn luyện lại" : "Huấn luyện kho dữ liệu"}
        </Button>
      </div>
      <p className="text-sm leading-relaxed text-t-text-2">
        Kho tự cập nhật khi bạn thêm, sửa hoặc xóa tình huống, lời giải mẫu hay bài học đã xuất bản.
        Bản nháp và nội dung đã ẩn sẽ không xuất hiện trong gợi ý.
      </p>
      <p role="status" className="text-xs text-t-text-3">
        {training.pending > 0
          ? <span className="text-t-warn">{training.pending} nguồn chờ cập nhật</span>
          : training.trainedAt ? <span className="text-t-ok">Đã đồng bộ</span> : "Chưa huấn luyện"}
        {training.trainedAt && <> · {new Date(training.trainedAt).toLocaleString("vi-VN")} · Phiên bản {training.version}</>}
      </p>
      <details className="text-xs leading-relaxed text-t-text-3">
        <summary className="cursor-pointer font-medium text-t-accent">Gợi ý dựa trên dữ liệu nào?</summary>
        <p className="mt-2">TF-IDF xếp hạng từ và cụm từ theo mức độ đặc trưng trong kho. Tính năng, ứng dụng và từ khóa có trọng số cao hơn mô tả. Hệ thống cũng đọc lời giải, các bước gợi ý và nội dung bài học đã xuất bản.</p>
        <p className="mt-1">Khi bạn bật lại module hoặc xuất bản lại khóa học, hệ thống tự đưa nội dung đủ điều kiện vào kho. Bạn vẫn có thể huấn luyện lại thủ công. Quá trình này không gọi LLM.</p>
      </details>
    </section>
  )
}
