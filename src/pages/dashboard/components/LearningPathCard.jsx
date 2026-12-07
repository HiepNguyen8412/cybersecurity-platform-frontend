import { useState } from "react"
import { Link } from "react-router-dom"
import { Compass, ArrowRight, Layers, FlaskConical, Clock, CheckCircle2, ChevronRight } from "lucide-react"
import { Card, Badge, Button, ProgressBar, CountUp } from "../../../components/common"

/**
 * LearningPathCard
 * Trình bày lộ trình đào tạo chuyên môn theo từng chặng và tiến độ hiện tại.
 */
export function LearningPathCard({ paths = [], className = "" }) {
  const defaultPath = paths.find((p) => p.isCurrent) || paths[0] || {}
  const [selectedPathId, setSelectedPathId] = useState(defaultPath.id)

  const activePath = paths.find((p) => p.id === selectedPathId) || defaultPath

  return (
    <Card
      variant="default"
      className={`overflow-hidden bg-t-surface border border-t-border ${className}`.trim()}
    >
      <div className="space-y-4">
        {/* Tiêu đề khối */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-t-border">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-t-accent-bg text-t-accent border border-t-accent/25">
              <Compass className="h-4 w-4 stroke-[1.9]" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-serif-editorial text-lg font-medium text-t-text tracking-tight leading-tight">
                Lộ trình chuyên môn hiện tại
              </h2>
              <p className="text-[11px] text-t-text-3">
                Khung đào tạo chuẩn hóa theo vị trí công việc NIST NICE
              </p>
            </div>
          </div>

          <Link
            to="/learning-paths"
            className="text-xs font-medium text-t-accent hover:underline inline-flex items-center gap-1 transition-colors self-start sm:self-auto"
          >
            <span>Xem toàn bộ lộ trình</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Bộ chuyển đổi giữa các lộ trình */}
        {paths.length > 1 && (
          <div
            role="tablist"
            aria-label="Danh sách lộ trình đào tạo"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
          >
            {paths.map((p) => {
              const isSelected = p.id === activePath.id
              const isEnrolled = Boolean(p.isCurrent)

              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedPathId(p.id)}
                  className={`
                    px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer select-none border
                    ${
                      isSelected
                        ? "bg-t-selected text-t-accent border-t-accent font-semibold"
                        : "bg-t-bg dark:bg-t-surface-2 text-t-text-3 border-t-border hover:text-t-text"
                    }
                  `.trim()}
                >
                  <span className="flex items-center gap-1.5">
                    <span>{p.title}</span>
                    {isEnrolled && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isSelected
                            ? "bg-t-ok"
                            : "bg-t-accent"
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {/* Nội dung lộ trình đang chọn */}
        <div className="rounded-xl border border-t-border bg-t-bg dark:bg-t-surface-2 p-4 space-y-3.5">
          {/* Tên lộ trình & % hoàn thành */}
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-serif-editorial text-lg font-medium text-t-text tracking-tight">
                  {activePath.title}
                </h3>
                {activePath.isCurrent ? (
                  <Badge variant="primary" size="sm" dot>
                    Đang theo học
                  </Badge>
                ) : (
                  <Badge variant="outline" size="sm">
                    Lộ trình đề xuất
                  </Badge>
                )}
              </div>
              <p className="text-xs text-t-text-3 leading-relaxed max-w-2xl">
                {activePath.description}
              </p>
            </div>

            <div className="text-right shrink-0">
              <span className="text-xl sm:text-2xl font-bold font-mono-tech text-t-accent tabular-nums">
                <CountUp key={`path-${activePath.id}-${activePath.progress || 0}`} end={activePath.progress || 0} suffix="%" duration={900} />
              </span>
              <p className="text-[10px] text-t-text-3 font-medium">
                Hoàn tất
              </p>
            </div>
          </div>

          {/* Thanh tiến độ tổng */}
          <div className="space-y-1.5">
            <ProgressBar
              value={activePath.progress || 0}
              max={100}
              variant="primary"
              size="md"
              label={`Tiến độ lộ trình ${activePath.title || ""}`}
              className="[&_[role=progressbar]]:bg-t-surface-2 dark:[&_[role=progressbar]]:bg-white/[0.08] [&>div:first-child]:sr-only"
            />

            <div className="flex items-center justify-between gap-2 text-xs text-t-text-3 font-medium flex-wrap">
              <span className="font-semibold text-t-text">
                {activePath.currentStage}
              </span>
              <span className="font-mono-tech text-[11px]">
                {activePath.completedStages || 0} / {activePath.totalStages || activePath.stages?.length || 4} chặng hoàn tất
              </span>
            </div>
          </div>

          {/* Thông số cấu trúc lộ trình */}
          <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-t-border text-center sm:text-left font-mono-tech">
            <div className="flex items-center sm:justify-start justify-center gap-1.5 text-xs text-t-text-3">
              <Layers className="h-3.5 w-3.5 text-t-text-3 shrink-0" aria-hidden="true" />
              <span>{activePath.modulesCount || 12} học phần</span>
            </div>
            <div className="flex items-center sm:justify-start justify-center gap-1.5 text-xs text-t-text-3">
              <FlaskConical className="h-3.5 w-3.5 text-t-text-3 shrink-0" aria-hidden="true" />
              <span>{activePath.labsCount || 20} phòng Lab</span>
            </div>
            <div className="flex items-center sm:justify-start justify-center gap-1.5 text-xs text-t-text-3">
              <Clock className="h-3.5 w-3.5 text-t-text-3 shrink-0" aria-hidden="true" />
              <span>{activePath.estimatedHours || "18 giờ"}</span>
            </div>
          </div>

          {/* Danh sách chặng đào tạo */}
          {activePath.stages && activePath.stages.length > 0 && (
            <div className="pt-1">
              <p className="text-[11px] font-semibold font-mono-tech text-t-text-3 uppercase tracking-wider mb-2">
                Các chặng trong lộ trình
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                {activePath.stages.map((stage) => {
                  const isDone = stage.status === "completed"
                  const isCurrent = stage.status === "in-progress"

                  return (
                    <div
                      key={stage.id}
                      className={`
                        p-2.5 rounded-lg border text-left transition-colors
                        ${
                          isDone
                            ? "bg-t-ok-bg border-t-ok/25 text-t-ok"
                            : isCurrent
                              ? "bg-t-accent-bg border-t-accent/25 dark:border-t-accent/30 text-t-text"
                              : "bg-t-surface border-t-border text-t-text-3"
                        }
                      `.trim()}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono-tech font-semibold mb-1">
                        <span>CHẶNG {stage.id}</span>
                        {isDone && (
                          <CheckCircle2
                            className="h-3 w-3 text-t-ok"
                            aria-hidden="true"
                          />
                        )}
                        {isCurrent && (
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-t-accent"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <p className="text-[11px] font-medium leading-snug line-clamp-2">
                        {stage.name}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Nút điều hướng */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <span className="text-xs text-t-text-3 hidden sm:inline-block">
              Định hướng đạt chuẩn năng lực Chuyên viên Phân tích An ninh mạng.
            </span>

            <Link to={activePath.ctaPath || "/learning-paths"} className="ml-auto">
              <Button
                variant="primary"
                size="sm"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              >
                {activePath.ctaLabel || "Tiếp tục lộ trình"}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </Card>
  )
}

export default LearningPathCard
