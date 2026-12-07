import { Link } from "react-router-dom"
import { BookOpen, FlaskConical, Clock, ArrowRight, CheckCircle2 } from "lucide-react"
import { Badge, Button } from "../../../components/common"

function resolveDifficultyMeta(rawDifficulty, rawDifficultyKey) {
  const key = String(rawDifficultyKey || rawDifficulty || "").toLowerCase()
  if (key.includes("cơ bản") || key === "beginner" || key === "easy" || key === "novice") {
    return { variant: "success", label: "Cơ bản" }
  }
  if (
    key.includes("nâng cao") ||
    key.includes("chuyên gia") ||
    key === "advanced" ||
    key === "hard" ||
    key === "specialist"
  ) {
    return { variant: "purple", label: key.includes("chuyên gia") ? "Chuyên gia" : "Nâng cao" }
  }
  return { variant: "primary", label: "Trung cấp" }
}

/**
 * RecommendedCard
 * Thẻ hiển thị từng học phần hoặc phòng thí nghiệm được đề xuất.
 */
export function RecommendedCard({ item, className = "" }) {
  const {
    title,
    description,
    type = "Khóa học",
    typeKey,
    difficulty = "Cơ bản",
    difficultyKey,
    duration = "45 phút",
    progress = 0,
    status = "Chưa bắt đầu",
    ctaLabel = "Bắt đầu",
    path = "/learning",
  } = item

  const isLab =
    typeKey === "lab" ||
    String(type).toLowerCase().includes("lab") ||
    String(type).toLowerCase().includes("thực hành")
  const isStarted = Number(progress) > 0
  const normalizedStatus = String(status).toLowerCase()
  const isCompleted =
    normalizedStatus.includes("hoàn thành") ||
    normalizedStatus.includes("hoàn tất") ||
    normalizedStatus === "completed" ||
    Number(progress) >= 100

  const difficultyMeta = resolveDifficultyMeta(difficulty, difficultyKey)

  return (
    <div
      className={`
        group relative flex flex-col justify-between p-4.5 rounded-xl bg-t-surface
        border border-t-border hover:border-t-accent-hover/45
        shadow-2xs transition-colors ${className}
      `.trim()}
    >
      <div className="space-y-2.5">
        {/* Hàng nhãn phân loại & độ khó */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span
              className={`
                flex h-6 w-6 shrink-0 items-center justify-center rounded-md border
                ${
                  isLab
                    ? "bg-t-ok-bg text-t-ok border-t-ok/25"
                    : "bg-t-accent-bg text-t-accent border-t-accent/25"
                }
              `}
              aria-hidden="true"
            >
              {isLab ? <FlaskConical className="h-3.5 w-3.5" /> : <BookOpen className="h-3.5 w-3.5" />}
            </span>

            <span className="text-[11px] font-semibold uppercase tracking-wider text-t-text-3 font-mono-tech">
              {type}
            </span>
          </div>

          <Badge variant={difficultyMeta.variant} size="sm">
            {difficultyMeta.label}
          </Badge>
        </div>

        {/* Tiêu đề & Mô tả */}
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-t-text leading-snug group-hover:text-t-accent-hover transition-colors line-clamp-1">
            {title}
          </h3>
          <p className="text-xs text-t-text-3 leading-relaxed line-clamp-2">
            {description}
          </p>
        </div>
      </div>

      {/* Chân thẻ: Thời lượng & Điều hướng */}
      <div className="mt-3.5 pt-3 border-t border-t-border flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 text-[11px] font-medium text-t-text-3 font-mono-tech min-w-0">
          <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span className="truncate">{duration}</span>
          {isStarted && !isCompleted && (
            <span className="text-t-accent font-semibold ml-1 shrink-0">
              • {progress}%
            </span>
          )}
          {isCompleted && (
            <span className="text-t-ok font-semibold ml-1 inline-flex items-center gap-0.5 shrink-0">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Hoàn thành
            </span>
          )}
        </div>

        <Link to={path} className="shrink-0">
          <Button
            variant={isStarted ? "primary" : "outline"}
            size="sm"
            rightIcon={<ArrowRight className="h-3 w-3" />}
          >
            {ctaLabel}
          </Button>
        </Link>
      </div>
    </div>
  )
}

export default RecommendedCard
