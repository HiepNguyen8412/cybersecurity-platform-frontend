import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowUpRight, BookOpen, Search } from "lucide-react"
import { Button } from "../../components/common"
import aiService from "../../services/aiService"
import { parseApiError } from "../../services/api"

function Evidence({ match }) {
  return (
    <div className="mt-1 space-y-1 text-xs leading-relaxed text-t-text-3">
      <p>Khớp trong {match.fields.join(", ").toLowerCase()}</p>
      <div className="flex flex-wrap gap-1">
        {match.terms.map((term) => <span key={term} className="max-w-full break-words rounded border border-t-border bg-t-surface px-1.5 py-0.5">{term}</span>)}
      </div>
    </div>
  )
}

export default function DemoSearch({ current, onChoose }) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  async function search(event) {
    event.preventDefault()
    if (!query.trim() || busy) return
    setBusy(true)
    setResults(null)
    setError("")
    try {
      setResults(await aiService.suggestDemo(current.module, query.trim()))
    } catch (err) {
      setError(parseApiError(err, "Không tìm được gợi ý. Hãy thử lại."))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="min-w-0 space-y-3 rounded-xl border border-t-border bg-t-surface p-4 sm:p-5">
      <form onSubmit={search} className="space-y-2">
        <label htmlFor="demo-query" className="text-sm font-semibold">Tìm tình huống và bài học</label>
        <div className="flex flex-wrap gap-2">
          <input id="demo-query" disabled={busy} maxLength={240} required value={query}
            onChange={(e) => { setQuery(e.target.value); setResults(null); setError("") }}
            className="min-w-0 flex-1 basis-56 rounded-lg border border-t-border bg-t-bg px-3 py-2 text-sm focus:border-t-accent"
            placeholder={current.examples[0]?.feature || "Tên ứng dụng, tính năng hoặc chủ đề"} />
          <Button type="submit" disabled={!query.trim() || busy} leftIcon={<Search size={15} />}>
            {busy ? "Đang tìm…" : "Tìm gợi ý"}
          </Button>
        </div>
        <p className="text-xs leading-relaxed text-t-text-3">
          Máy chủ đối chiếu từ khóa với tình huống trong module và bài học đã xuất bản. Không nhập dữ liệu riêng tư.
        </p>
      </form>
      {error && <p role="alert" className="text-sm text-t-crit">{error}</p>}
      {results && <div aria-live="polite" className="space-y-3 border-t border-t-border pt-3">
        {!results.examples.length && !results.lessons.length ?
          <p className="text-sm text-t-text-3">Chưa có kết quả phù hợp. Thử tên ứng dụng hoặc tính năng khác.</p> :
          <p className="text-xs text-t-text-3">Sắp xếp theo độ khớp từ khóa TF-IDF. Đây là gợi ý học liệu.</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          {!!results.examples.length && <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-t-text-3">Tình huống cùng module</h3>
            {results.examples.map((match) => (
              <div key={match.id} className="break-words">
                <button type="button" className="text-left text-sm font-semibold text-t-accent hover:underline"
                  onClick={() => onChoose(match.id)}>{match.name} <ArrowUpRight size={14} className="inline" /></button>
                <p className="mt-1 text-xs">{match.application} · {match.feature}</p>
                <Evidence match={match} />
              </div>
            ))}
          </div>}
          {!!results.lessons.length && <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-t-text-3">Bài học đã xuất bản</h3>
            {results.lessons.map((match) => (
              <div key={match.id} className="break-words">
                <Link className="text-sm font-semibold text-t-accent hover:underline"
                  to={"/learning/workspace?course=" + match.courseId + "&lesson=" + match.id}>
                  <BookOpen size={14} className="mr-1 inline" />{match.name}
                </Link>
                <p className="mt-1 text-xs">{match.courseTitle}</p>
                <Evidence match={match} />
              </div>
            ))}
          </div>}
        </div>
      </div>}
    </section>
  )
}
