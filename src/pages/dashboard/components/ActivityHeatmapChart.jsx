import { useMemo } from "react"
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { Activity, Flame } from "lucide-react"
import useThemeStore from "../../../stores/useThemeStore"

const EMPTY_WEEKLY_ACTIVITY = [
  { day: "T2", hours: 0, labs: 0 },
  { day: "T3", hours: 0, labs: 0 },
  { day: "T4", hours: 0, labs: 0 },
  { day: "T5", hours: 0, labs: 0 },
  { day: "T6", hours: 0, labs: 0 },
  { day: "T7", hours: 0, labs: 0 },
  { day: "CN", hours: 0, labs: 0 },
]

function renderWeeklyTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null
  const row = payload[0].payload
  return (
    <div
      className="rounded-xl border border-t-border bg-t-surface p-3 text-xs font-mono-tech text-t-text shadow-lg"
    >
      <p className="font-semibold mb-1">{label}</p>
      <p className="text-t-accent">
        Thời lượng: <span className="font-bold">{payload[0].value} giờ</span>
      </p>
      <p className="text-t-ok mt-0.5">
        Phòng Lab hoàn thành: <span className="font-bold">{row.labs} bài</span>
      </p>
    </div>
  )
}

/**
 * ActivityHeatmapChart
 * Biểu đồ nhịp độ thực hành và nghiên cứu trong tuần.
 * Hiệu chỉnh màu sắc chuẩn xác cho Editorial Light và Deep Obsidian Dark.
 */
export function ActivityHeatmapChart({
  data = [],
  streakDays = 0,
  weeklyGoalHours = 20,
  className = "",
}) {
  const theme = useThemeStore((state) => state.theme)
  const isDark = theme === "dark"

  const chartData = Array.isArray(data) && data.length > 0 ? data : EMPTY_WEEKLY_ACTIVITY

  const summary = useMemo(() => {
    const totalHours = chartData.reduce((sum, item) => sum + (Number(item.hours) || 0), 0)
    const totalLabs = chartData.reduce((sum, item) => sum + (Number(item.labs) || 0), 0)
    const goalPercent = weeklyGoalHours > 0 ? Math.round((totalHours / weeklyGoalHours) * 100) : 0
    return {
      totalHours: Number(totalHours.toFixed(1)),
      totalLabs,
      goalPercent,
    }
  }, [chartData, weeklyGoalHours])

  const gridColor = "var(--t-border)"
  const axisTickFill = "var(--t-text-3)"
  const yAxisTickFill = "var(--t-text-3)"
  const strokeColor = "var(--t-accent)"
  const gradientColor = "var(--t-accent)"

  return (
    <div
      className={`p-5 rounded-xl bg-t-surface border border-t-border shadow-xs flex flex-col justify-between ${className}`.trim()}
    >
      {/* Tiêu đề khối biểu đồ */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-start gap-2.5">
          <div className="p-2 rounded-lg bg-t-surface-2 text-t-accent border border-t-border shrink-0">
            <Activity className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-serif-editorial text-lg font-medium text-t-text leading-tight">
              Nhịp độ nghiên cứu trong tuần
            </h3>
            <p className="text-[11px] text-t-text-3 font-mono-tech mt-0.5">
              Tổng {summary.totalHours} giờ thực hành và {summary.totalLabs} bài Lab hoàn thành
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-t-warn-bg text-t-warn border border-t-warn/25 font-mono-tech shrink-0">
          <Flame className="w-3 h-3 text-t-warn" aria-hidden="true" />
          <span>Chuỗi {streakDays} ngày</span>
        </span>
      </div>

      {/* Biểu đồ miền Recharts */}
      <div className="w-full h-64 mt-1" aria-label="Biểu đồ thời lượng nghiên cứu theo ngày trong tuần">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={220}>
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="researchActivityGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={gradientColor} stopOpacity={isDark ? 0.3 : 0.22} />
                <stop offset="95%" stopColor={gradientColor} stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis
              dataKey="day"
              tick={{ fill: axisTickFill, fontSize: 11, fontFamily: "var(--font-mono)" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: yAxisTickFill, fontSize: 10, fontFamily: "var(--font-mono)" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={renderWeeklyTooltip} />
            <Area
              type="monotone"
              dataKey="hours"
              stroke={strokeColor}
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#researchActivityGradient)"
              activeDot={{ r: 4, fill: strokeColor, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Chân trang tóm tắt mục tiêu tuần */}
      <div className="flex items-center justify-between gap-2 mt-2 pt-3 border-t border-t-border text-[11px] font-mono-tech text-t-text-3">
        <span>
          Mục tiêu tuần: {weeklyGoalHours} giờ (Đạt {summary.goalPercent}%)
        </span>
        <span className="text-t-ok font-semibold">
          {summary.goalPercent >= 100 ? "Vượt chỉ tiêu tuần" : "Đang duy trì nhịp độ"}
        </span>
      </div>
    </div>
  )
}

export default ActivityHeatmapChart
