import { Flame, Compass, Award } from "lucide-react"
import { CountUp } from "../../../components/common"

function getGreetingByHour() {
  const hour = new Date().getHours()
  if (hour < 12) return "Chào buổi sáng"
  if (hour < 18) return "Chào buổi chiều"
  return "Chào buổi tối"
}

/**
 * DashboardHeader
 * Tiêu đề chào mừng theo chuẩn Academic Research Atelier (Editorial Light & Deep Obsidian Dark).
 */
export function DashboardHeader({
  userName = "Nghiên cứu viên CyberPath",
  streakDays = 0,
  activePathTitle = "Chưa ghi danh học phần",
  userPoints = 0,
  isLiveSynced = false,
  className = "",
}) {
  const displayName = (userName && userName.trim()) || "Nghiên cứu viên CyberPath"
  const greeting = getGreetingByHour()

  return (
    <header
      className={`flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 pb-2 border-b border-t-border ${className}`.trim()}
      aria-label="Tổng quan không gian học tập"
    >
      {/* Trái: Lời chào học thuật & bối cảnh chương trình */}
      <div className="space-y-2">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-t-surface-2 text-t-text-3 border border-t-border">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isLiveSynced
                  ? "bg-t-ok"
                  : "bg-t-accent"
              }`}
              aria-hidden="true"
            />
            <span>{isLiveSynced ? "ĐỒNG BỘ HỒ SƠ TRỰC TUYẾN" : "HỒ SƠ NGHIÊN CỨU HỌC THUẬT"}</span>
          </span>
          <span className="font-mono-tech text-[11px] text-t-text-3">
            Chuẩn năng lực NIST NICE &amp; MITRE ATT&amp;CK
          </span>
        </div>

        <h1 className="page-title">
          {greeting}, {displayName}
        </h1>

        <p className="text-xs sm:text-sm text-t-text-3 font-normal leading-relaxed max-w-2xl">
          Không gian tổng hợp tiến độ nghiên cứu, bài thực nghiệm phòng thủ chủ động và hồ sơ năng lực an ninh mạng.
        </p>
      </div>

      {/* Phải: Chỉ số ngữ cảnh nhanh */}
      <div className="flex items-center gap-2.5 shrink-0 self-start lg:self-auto flex-wrap">
        {typeof userPoints === "number" && (
          <div
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-t-surface border border-t-border text-t-text text-xs font-medium select-none shadow-2xs font-mono-tech"
            title={`${userPoints.toLocaleString("vi-VN")} điểm kinh nghiệm thực nghiệm`}
            aria-label={`Tổng điểm tích lũy: ${userPoints} XP`}
          >
            <Award className="h-3.5 w-3.5 text-t-accent" aria-hidden="true" />
            <span>
              <CountUp key={`xp-${userPoints}`} end={userPoints} duration={900} /> XP
            </span>
          </div>
        )}

        <div
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-t-warn-bg border border-t-warn/25 text-t-warn text-xs font-medium select-none font-mono-tech"
          title={`${streakDays} ngày nghiên cứu liên tục`}
          aria-label={`Chuỗi ${streakDays} ngày nghiên cứu liên tục`}
        >
          <Flame className="h-3.5 w-3.5 text-t-warn" aria-hidden="true" />
          <span>
            <CountUp key={`streak-${streakDays}`} end={streakDays} duration={900} /> ngày liên tục
          </span>
        </div>

        <div
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-t-accent-bg border border-t-accent/25 text-t-accent text-xs font-medium select-none font-mono-tech"
          title={`Lộ trình hiện tại: ${activePathTitle}`}
          aria-label={`Lộ trình hiện tại: ${activePathTitle}`}
        >
          <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="font-semibold truncate max-w-[210px]">{activePathTitle}</span>
        </div>
      </div>
    </header>
  )
}

export default DashboardHeader
