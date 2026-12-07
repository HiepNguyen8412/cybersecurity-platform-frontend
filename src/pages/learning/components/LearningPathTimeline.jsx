import { CheckCircle2, ShieldCheck, Lock, Compass } from "lucide-react"

const DEFAULT_STAGES = [
  {
    id: "s1",
    title: "Nền Tảng Mạng, TCP/IP & Hệ Thống Linux",
    status: "completed",
    labs: 4,
    desc: "Kiến trúc TCP/IP, dòng lệnh Linux, tự động hóa Bash và mật mã học cơ bản.",
  },
  {
    id: "s2",
    title: "Khai Thác & Phòng Thủ Ứng Dụng Web (OWASP Top 10)",
    status: "in-progress",
    labs: 6,
    desc: "Phân tích AST SQLi, DOM XSS, SSRF, kiểm toán API và tham số hóa truy vấn.",
  },
  {
    id: "s3",
    title: "Vận Hành SOC & Săn Lùng Mối Đe Dọa (Threat Hunting)",
    status: "locked",
    labs: 5,
    desc: "Phân tích nhật ký SIEM, luật Suricata/Sigma, pháp chứng RAM và MITRE ATT&CK.",
  },
  {
    id: "s4",
    title: "Bảo Mật Đám Mây & Kiến Trúc Zero-Trust",
    status: "locked",
    labs: 4,
    desc: "Kiểm toán IAM, gia cố cụm Kubernetes và bảo vệ pipeline DevSecOps.",
  },
]

export function LearningPathTimeline({ path, onSelectStage }) {
  const stages = path?.stages || DEFAULT_STAGES
  const activeStageIndex = stages.findIndex(
    (s) => s.status === "in-progress" || s.status === "current"
  )
  const currentStageNum = activeStageIndex >= 0 ? activeStageIndex + 1 : 1

  return (
    <div className="p-5 sm:p-6 rounded-xl border border-t-border bg-t-bg space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-t-border">
        <div>
          <span className="text-[10px] font-mono-tech font-semibold uppercase tracking-wider text-t-text-3 block mb-1">
            § TIẾN TRÌNH LỘ TRÌNH HỌC THUẬT
          </span>
          <h3 className="font-serif-editorial text-lg font-medium text-t-text flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-t-accent shrink-0" />
            <span>{path?.title || "Lộ Trình Chuyên Gia An Ninh Mạng"}</span>
          </h3>
          <p className="text-xs text-t-text-3 font-mono-tech mt-1">
            {stages.length} chặng đào tạo lũy tiến từ lý thuyết nền tảng đến bảo vệ Capstone
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono-tech font-semibold bg-t-accent-bg text-t-accent border border-t-accent/25 whitespace-nowrap">
          <Compass className="w-3.5 h-3.5" />
          <span>Chặng {String(currentStageNum).padStart(2, "0")} Đang Mở</span>
        </span>
      </div>

      <div className="relative pl-7 sm:pl-9 space-y-5 before:absolute before:left-3 sm:before:left-4 before:top-2 before:bottom-2 before:w-px before:bg-t-border-strong dark:before:bg-white/[0.12]">
        {stages.map((st, idx) => {
          const isDone = st.status === "completed"
          const isCurrent = st.status === "in-progress" || st.status === "current"
          const stageTitle = st.title || st.name
          const labsCount = st.labs || st.modulesCount || 4
          const interactiveProps = onSelectStage
            ? {
                role: "button",
                tabIndex: 0,
                onClick: () => onSelectStage(st),
                onKeyDown: (e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    onSelectStage(st)
                  }
                },
              }
            : {}

          return (
            <div
              key={st.id || st.number || idx}
              {...interactiveProps}
              className={`relative group ${onSelectStage ? "cursor-pointer" : ""}`}
            >
              {/* Node Indicator */}
              <div
                className={`absolute -left-7 sm:-left-9 top-1 w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-colors border ${
                  isDone
                    ? "bg-t-ok border-t-ok text-white"
                    : isCurrent
                    ? "bg-t-accent border-t-accent text-white ring-4 ring-t-accent/15"
                    : "bg-t-surface text-t-text-3 border-t-border-strong dark:border-t-border"
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : isCurrent ? (
                  <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                ) : (
                  <Lock className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                )}
              </div>

              {/* Stage Card */}
              <div
                className={`p-4 rounded-xl border transition-colors ${
                  isCurrent
                    ? "bg-t-surface border-t-accent shadow-xs"
                    : isDone
                    ? "bg-t-surface border-t-border"
                    : "bg-t-surface-2/70 dark:bg-t-surface-2/50 border-t-border opacity-75"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono-tech mb-1.5 gap-2 flex-wrap">
                  <span
                    className={
                      isCurrent
                        ? "text-t-accent font-semibold"
                        : isDone
                        ? "text-t-ok font-semibold"
                        : "text-t-text-3"
                    }
                  >
                    Chặng {String(idx + 1).padStart(2, "0")} · {labsCount} Bài Lab Thực Nghiệm
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono-tech font-semibold border whitespace-nowrap ${
                      isDone
                        ? "bg-t-ok-bg text-t-ok border-t-ok/25"
                        : isCurrent
                        ? "bg-t-accent-bg text-t-accent border-t-accent/25"
                        : "bg-t-surface text-t-text-3 border-t-border"
                    }`}
                  >
                    {isDone ? "ĐÃ HOÀN THÀNH" : isCurrent ? "ĐANG HỌC" : "CHƯA MỞ KHÓA"}
                  </span>
                </div>

                <h4 className="text-sm font-semibold text-t-text group-hover:text-t-accent-hover transition-colors">
                  {stageTitle}
                </h4>

                {st.desc && (
                  <p className="text-xs text-t-text-3 mt-1 font-sans leading-relaxed">
                    {st.desc}
                  </p>
                )}

                {st.skills && st.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2.5">
                    {st.skills.map((skill) => (
                      <span
                        key={skill}
                        className="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-t-surface-2 text-t-text-3 border border-t-border"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default LearningPathTimeline
