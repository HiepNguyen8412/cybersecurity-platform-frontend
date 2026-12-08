import { Search, X } from "lucide-react"

const DIFFICULTY_LABELS = {
  all: "Mọi cấp độ",
  Novice: "Cơ bản",
  Intermediate: "Trung cấp",
  Advanced: "Nâng cao",
}

export function LabFilterBar({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  selectedDifficulty,
  setSelectedDifficulty,
  categories,
  difficulties,
}) {
  return (
    <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5 p-3.5 sm:p-4 rounded-xl border border-t-border bg-t-surface shadow-xs">
      {/* Category Filter Pills — wrap cleanly without horizontal overflow */}
      <div
        role="group"
        aria-label="Lọc theo chuyên mục thí nghiệm"
        className="flex flex-wrap items-center gap-1.5 min-w-0"
      >
        {categories.map((cat) => {
          const isActive = selectedCategory === cat.id
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
                isActive
                  ? "bg-t-accent text-white border-t-accent font-semibold"
                  : "bg-t-surface-2 hover:bg-t-hover text-t-text-3 hover:text-t-text border-t-border"
              }`}
            >
              <span>{cat.label}</span>
              {cat.count !== undefined && (
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono-tech tabular-nums leading-none ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-t-surface dark:bg-t-bg text-t-text-3 border border-t-border"
                  }`}
                >
                  {cat.count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Right Controls: Difficulty Select & Search Input */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
        <div className="shrink-0">
          <label htmlFor="lab-difficulty-select" className="sr-only">
            Lọc theo cấp độ khó
          </label>
          <select
            id="lab-difficulty-select"
            name="labDifficulty"
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 rounded-lg bg-t-bg border border-t-border text-xs font-medium text-t-text focus:border-t-accent focus-visible:outline-2 focus-visible:outline-t-accent cursor-pointer"
          >
            {difficulties.map((diff) => (
              <option key={diff} value={diff}>
                {DIFFICULTY_LABELS[diff] || diff}
              </option>
            ))}
          </select>
        </div>

        <div className="relative flex-1 sm:w-56 md:w-64">
          <label htmlFor="lab-search-input" className="sr-only">
            Tìm kiếm bài thí nghiệm
          </label>
          <Search
            className="w-4 h-4 text-t-text-3 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="lab-search-input"
            name="labSearch"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm bài lab, mã MITRE, CWE..."
            className="w-full pl-9 pr-8 py-2 rounded-lg bg-t-bg border border-t-border text-xs text-t-text placeholder:text-t-text-3 focus:border-t-accent focus-visible:outline-2 focus-visible:outline-t-accent"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Xóa từ khóa tìm kiếm"
              title="Xóa từ khóa tìm kiếm"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-t-text-3 hover:text-t-text cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default LabFilterBar
