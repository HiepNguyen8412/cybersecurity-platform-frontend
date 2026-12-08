import { Link } from "react-router-dom"
import { Layers, ArrowRight, AlertCircle, RefreshCw, BookOpen } from "lucide-react"
import { Card, Button } from "../../../components/common"
import SkillProgressItem from "./SkillProgressItem"

/**
 * SkillOverview
 * Tổng hợp tiến độ năng lực chuyên môn theo từng lĩnh vực an ninh mạng.
 */
export function SkillOverview({
  skills = [],
  loading = false,
  error = "",
  onRetry,
  className = "",
}) {
  return (
    <Card
      variant="default"
      className={`bg-t-surface border border-t-border ${className}`.trim()}
    >
      <div className="space-y-4">
        {/* Tiêu đề */}
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-t-border">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-t-surface-2 text-t-accent border border-t-border shrink-0">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-serif-editorial text-lg font-medium text-t-text tracking-tight leading-tight truncate">
                Hồ sơ năng lực cốt lõi
              </h2>
              <p className="text-[11px] text-t-text-3 truncate">
                Mức độ thành thạo qua các chuyên đề phòng thủ an ninh mạng
              </p>
            </div>
          </div>

          <Link
            to="/progress"
            className="text-xs font-medium text-t-accent hover:underline inline-flex items-center gap-0.5 transition-colors shrink-0"
          >
            <span>Chi tiết</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>

        {/* Trạng thái Loading / Error / Empty / Loaded */}
        {loading ? (
          <div aria-busy="true" aria-label="Đang tải hồ sơ năng lực" className="space-y-3.5 animate-pulse">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex justify-between gap-3">
                  <div className="h-3.5 w-44 rounded bg-t-surface-2" />
                  <div className="h-3.5 w-10 rounded bg-t-surface-2" />
                </div>
                <div className="h-2 w-full rounded-full bg-t-surface-2" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-xl bg-t-crit-bg border border-t-crit/25 p-3.5 space-y-2.5"
          >
            <div className="flex items-start gap-2 text-xs text-t-crit">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
            {typeof onRetry === "function" && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRetry}
                leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              >
                Thử lại
              </Button>
            )}
          </div>
        ) : skills.length === 0 ? (
          <div className="rounded-xl bg-t-bg dark:bg-t-surface-2 border border-t-border p-4 text-center space-y-2.5">
            <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg bg-t-surface border border-t-border text-t-accent">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-t-text">
                Chưa có dữ liệu năng lực theo học phần
              </p>
              <p className="text-[11px] text-t-text-3 leading-relaxed">
                Hãy ghi danh khóa học đầu tiên để bắt đầu theo dõi mức độ thành thạo từng chuyên đề.
              </p>
            </div>
            <Link to="/learning" className="inline-block">
              <Button variant="primary" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                Khám phá khóa học
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3.5">
            {skills.map((skill) => (
              <SkillProgressItem
                key={skill.id || skill.name}
                name={skill.name}
                progress={skill.progress}
                level={skill.level}
                variant={skill.variant}
                category={skill.category}
              />
            ))}
          </div>
        )}

        {/* Chú thích phương pháp đo */}
        <div className="pt-2 border-t border-t-border text-[11px] text-t-text-3">
          Tổng hợp từ kết quả hoàn thành học phần, bài kiểm tra kiến thức và phòng Lab thực nghiệm.
        </div>
      </div>
    </Card>
  )
}

export default SkillOverview
