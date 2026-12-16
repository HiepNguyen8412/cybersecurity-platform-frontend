import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { ArrowRight, BookOpen, Check, ChevronRight, Monitor, RotateCcw } from "lucide-react"
import { Button } from "../../components/common"
import DemoSearch from "./DemoSearch"

export default function DemoWorkbench({ tabs, adminLink }) {
  const [params, setParams] = useSearchParams()
  const requested = params.get("module")
  const current = tabs.find((tab) => tab.id === requested) || tabs[0]
  const [progress, setProgress] = useState({})
  const { id, icon: Icon } = current
  const examples = current.examples
  const index = Math.max(0, examples.findIndex((item) => item.id === progress[id]?.exampleId))
  const example = examples[index]
  const revealed = progress[id]?.revealed ?? false
  const chat = id === "chat"

  function choose(nextIndex, show = false) {
    setProgress((old) => ({ ...old, [id]: { exampleId: examples[nextIndex].id, revealed: show } }))
  }

  function openModule(moduleId) {
    const next = new URLSearchParams(params)
    next.set("module", moduleId)
    setParams(next, { replace: true, preventScrollReset: true })
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-7 text-t-text sm:px-6 lg:px-8 lg:py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="page-title">Không gian AI</h1>
            <span className="rounded-md border border-t-accent/30 bg-t-accent/10 px-2.5 py-1 font-mono-tech text-xs font-semibold uppercase tracking-wider text-t-accent">Demo</span>
          </div>
          <p className="text-sm text-t-text-3">Chọn ví dụ có sẵn hoặc tìm theo chủ đề. Lời giải do quản trị viên biên soạn, không gọi LLM.</p>
        </div>
        {adminLink}
      </header>
      {requested && requested !== id && <p role="status" className="text-sm text-t-warn">Module đã chọn không khả dụng. Đang mở {current.label}.</p>}
      <nav aria-label="Module demo" className="flex flex-wrap gap-2 border-b border-t-border pb-5">
        {tabs.map((tab) => {
          const TabIcon = tab.icon
          return (
            <button type="button" key={tab.id} aria-pressed={tab.id === id} onClick={() => openModule(tab.id)}
              className={"inline-flex items-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors sm:text-sm " +
                (tab.id === id ? "border-t-accent/50 bg-t-accent/10 text-t-accent" : "border-t-border bg-t-surface hover:bg-t-hover")}>
              <TabIcon size={16} strokeWidth={1.6} />{tab.label}
            </button>
          )
        })}
      </nav>
      <DemoSearch key={id} current={current} onChoose={(exampleId) => {
        const next = examples.findIndex((item) => item.id === exampleId)
        if (next >= 0) {
          choose(next, true)
          document.getElementById("demo-detail")?.scrollIntoView({ block: "start" })
        } else {
          window.location.reload()
        }
      }} />
      {!example ? <div className="rounded-xl border border-t-border bg-t-surface p-6 text-sm text-t-text-3">
        Chưa có tình huống cho module này. Bạn vẫn có thể tìm bài học theo từ khóa.
      </div> : <div className="grid items-start gap-5 lg:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.55fr)]">
        <aside className="min-w-0 rounded-2xl border border-t-border bg-t-surface p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold"><Icon className="text-t-accent" size={18} /> {current.label}</h2>
            <span className="font-mono-tech text-xs text-t-text-3">{index + 1} / {examples.length}</span>
          </div>
          <div className="space-y-2" role="group" aria-label={chat ? "Câu hỏi mẫu" : "Tình huống mẫu"}>
            {examples.map((item, i) => (
              <button key={item.id} type="button" aria-pressed={index === i} onClick={() => choose(i)}
                className={"flex w-full items-center gap-3 rounded-xl border p-3 text-left text-sm transition-colors " +
                  (index === i ? "border-t-accent/40 bg-t-accent/10 text-t-accent" : "border-transparent hover:bg-t-hover")}>
                <span className="font-mono-tech text-xs">{String(i + 1).padStart(2, "0")}</span>
                <span className="min-w-0 grow break-words font-medium">{item.name}</span>
                <ChevronRight size={15} />
              </button>
            ))}
          </div>
          <div className="mt-5 hidden items-center gap-2 border-t border-t-border pt-4 text-xs text-t-text-3 lg:flex">
            <Monitor size={15} /> Dữ liệu mẫu · Không cần khóa API
          </div>
        </aside>
        <section id="demo-detail" className="min-w-0 scroll-mt-20 break-words overflow-hidden rounded-2xl border border-t-border bg-t-surface">
          <div className="space-y-4 p-5 sm:p-7">
            <p className="font-mono-tech text-xs uppercase tracking-wider text-t-accent">{chat ? "Câu hỏi mẫu" : "Tình huống mẫu"}</p>
            <h2 className="text-xl font-semibold tracking-tight">{chat ? example.context : example.name}</h2>
            <p className="text-xs font-medium text-t-accent">{example.application} · {example.feature}</p>
            {!chat && <p className="whitespace-pre-wrap text-sm leading-relaxed text-t-text-3">{example.context}</p>}
            {example.sample && <pre className="whitespace-pre-wrap break-words rounded-xl border border-t-border bg-t-bg p-4 font-mono-tech text-xs leading-6 sm:text-sm">{example.sample}</pre>}
            <Button aria-expanded={revealed} aria-controls="demo-answer" variant={revealed ? "outline" : "primary"}
              onClick={() => choose(index, !revealed)} leftIcon={revealed ? <RotateCcw size={15} /> : <BookOpen size={16} />}>
              {revealed ? "Ẩn lời giải" : chat ? "Xem câu trả lời mẫu" : "Xem phân tích mẫu"}
            </Button>
          </div>
          <div id="demo-answer" aria-live="polite">
            {revealed && <div className="space-y-4 border-t border-t-border bg-t-surface-2/50 p-5 sm:p-7">
              <div className="flex items-center gap-2 font-mono-tech text-xs uppercase tracking-wider text-t-accent">
                <BookOpen size={15} /> Lời giải mẫu · CyberPath
              </div>
              <h3 className="text-lg font-semibold">{example.title}</h3>
              <p className="whitespace-pre-wrap text-sm leading-6">{example.answer}</p>
              <ul className="space-y-2">
                {example.steps.map((step, n) => <li key={n} className="flex items-start gap-2 text-sm leading-6">
                  <Check size={16} className="mt-1 shrink-0 text-t-ok" />{step}
                </li>)}
              </ul>
              {examples.length > 1 && <button type="button" onClick={() => choose((index + 1) % examples.length)}
                className="inline-flex items-center gap-2 text-sm font-semibold text-t-accent hover:underline">
                {chat ? "Câu hỏi khác" : "Tình huống khác"} <ArrowRight size={15} />
              </button>}
            </div>}
          </div>
        </section>
      </div>}
    </div>
  )
}
