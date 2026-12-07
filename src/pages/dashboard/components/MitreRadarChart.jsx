import { useMemo } from "react"
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts"
import { Shield, Award } from "lucide-react"
import { CountUp } from "../../../components/common"
import useThemeStore from "../../../stores/useThemeStore"

const EMPTY_MITRE_DATA = [
  { domain: "Web & App", fullLabel: "Bảo mật Ứng dụng Web", score: 0 },
  { domain: "SOC & SIEM", fullLabel: "Phòng thủ SOC & SIEM", score: 0 },
  { domain: "Mạng & PCAP", fullLabel: "Pháp chứng Mạng", score: 0 },
  { domain: "Cloud IAM", fullLabel: "Bảo mật Đám mây", score: 0 },
  { domain: "Reverse/Pwn", fullLabel: "Dịch ngược & Khai thác", score: 0 },
]

function renderMitreTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null
  const item = payload[0].payload
  return (
    <div
      className="rounded-xl border border-t-border bg-t-surface p-3 text-xs font-mono-tech text-t-text shadow-lg"
    >
      <p className="font-semibold text-t-accent">
        {item.fullLabel || item.domain}
      </p>
      <p className="mt-1 text-t-text-3">
        Mức thành thạo:{" "}
        <span className="font-bold text-t-text">
          {item.score}%
        </span>
      </p>
    </div>
  )
}

/**
 * MitreRadarChart
 * Biểu đồ radar đánh giá năng lực phòng thủ theo khung phân loại MITRE ATT&CK.
 * Hiệu chỉnh tương phản cho cả Editorial Light và Deep Obsidian Dark.
 */
export function MitreRadarChart({ data = [], className = "" }) {
  const theme = useThemeStore((state) => state.theme)
  const isDark = theme === "dark"

  const chartData = Array.isArray(data) && data.length > 0 ? data : EMPTY_MITRE_DATA

  const summary = useMemo(() => {
    const highest = chartData.reduce((best, cur) => (cur.score > best.score ? cur : best), chartData[0])
    const lowest = chartData.reduce((min, cur) => (cur.score < min.score ? cur : min), chartData[0])
    const average =
      chartData.reduce((sum, cur) => sum + (Number(cur.score) || 0), 0) / chartData.length

    const tierLabel =
      average >= 80 ? "Chuyên sâu" : average >= 60 ? "Trung cao cấp" : "Nền tảng"

    return { highest, lowest, average: Number(average.toFixed(1)), tierLabel }
  }, [chartData])

  const gridColor = "var(--t-border)"
  const angleTickFill = "var(--t-text-3)"
  const radiusTickFill = "var(--t-text-3)"
  const radarStroke = "var(--t-accent)"
  const radarFill = "var(--t-accent)"

  return (
    <div
      className={`p-5 rounded-xl bg-t-surface border border-t-border shadow-xs flex flex-col justify-between ${className}`.trim()}
    >
      {/* Tiêu đề khối biểu đồ */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-start gap-2.5">
          <div className="p-2 rounded-lg bg-t-accent-bg text-t-accent border border-t-accent/25 shrink-0">
            <Shield className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-serif-editorial text-lg font-medium text-t-text leading-tight">
              Phân bổ năng lực MITRE ATT&amp;CK
            </h3>
            <p className="text-[11px] text-t-text-3 font-mono-tech mt-0.5">
              Đánh giá năng lực phát hiện và phòng thủ theo chiến thuật
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-t-surface-2 text-t-text border border-t-border font-mono-tech shrink-0">
          <Award className="w-3 h-3 text-t-accent" aria-hidden="true" />
          <span>{summary.tierLabel}</span>
        </span>
      </div>

      {/* Vùng đồ thị Recharts */}
      <div className="w-full h-64 mt-1" aria-label="Biểu đồ radar năng lực theo khung MITRE ATT&CK">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={220}>
          <RadarChart cx="50%" cy="50%" outerRadius="72%" data={chartData}>
            <PolarGrid stroke={gridColor} strokeDasharray="3 3" />
            <PolarAngleAxis
              dataKey="domain"
              tick={{
                fill: angleTickFill,
                fontSize: 11,
                fontFamily: "var(--font-sans)",
                fontWeight: 500,
              }}
            />
            <PolarRadiusAxis
              angle={30}
              domain={[0, 100]}
              tick={{
                fill: radiusTickFill,
                fontSize: 9,
                fontFamily: "var(--font-mono)",
              }}
              stroke={gridColor}
            />
            <Tooltip content={renderMitreTooltip} />
            <Radar
              name="Chỉ số MITRE ATT&CK"
              dataKey="score"
              stroke={radarStroke}
              strokeWidth={2}
              fill={radarFill}
              fillOpacity={isDark ? 0.24 : 0.16}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Chân trang tổng kết chỉ số */}
      <div className="grid grid-cols-3 gap-2 mt-2 pt-3 border-t border-t-border text-center font-mono-tech text-[11px]">
        <div>
          <span className="text-t-text-3 block">Điểm mạnh</span>
          <span className="text-t-ok font-semibold inline-flex items-center gap-0.5 justify-center">
            {summary.highest.domain} (<CountUp key={`hi-${summary.highest.score}`} end={summary.highest.score} suffix="%" duration={900} />)
          </span>
        </div>
        <div>
          <span className="text-t-text-3 block">Trung bình</span>
          <span className="text-t-accent font-semibold inline-flex items-center justify-center">
            <CountUp key={`avg-${summary.average}`} end={summary.average} decimals={1} suffix="%" duration={900} />
          </span>
        </div>
        <div>
          <span className="text-t-text-3 block">Cần củng cố</span>
          <span className="text-t-warn font-semibold inline-flex items-center gap-0.5 justify-center">
            {summary.lowest.domain} (<CountUp key={`lo-${summary.lowest.score}`} end={summary.lowest.score} suffix="%" duration={900} />)
          </span>
        </div>
      </div>
    </div>
  )
}

export default MitreRadarChart
