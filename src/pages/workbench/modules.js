import { Code2, ScrollText, Bug, Layers, MessageSquare } from "lucide-react"

export const workbenchModules = [
  { id: "audit", module: "CODE_AUDIT", icon: Code2, label: "Kiểm toán mã nguồn",
    subtitle: "Đọc kết quả kiểm tra mã và xem đề xuất khắc phục." },
  { id: "logs", module: "LOG_ANALYSIS", icon: ScrollText, label: "Phân tích nhật ký",
    subtitle: "Xem các sự kiện bất thường trong nhật ký HTTP, WAF hoặc Windows Sysmon." },
  { id: "cve", module: "CVE_ANALYSIS", icon: Bug, label: "Tra cứu CVE",
    subtitle: "Tra cứu mức độ ảnh hưởng và biện pháp khắc phục theo mã CVE." },
  { id: "threat", module: "THREAT_SCENARIO", icon: Layers, label: "Mô hình STRIDE",
    subtitle: "Xem xét rủi ro và biện pháp bảo vệ cho một kiến trúc hệ thống." },
  { id: "chat", module: "GENERAL_ASSISTANT", icon: MessageSquare, label: "Trợ lý AI",
    subtitle: "Đặt câu hỏi để ôn tập và thảo luận các khái niệm bảo mật." },
]

export const languages = { AUTO: "Mặc định của mô hình", VI: "Tiếng Việt", EN: "Tiếng Anh" }

export const providerNames = {
  CHATGPT: "OpenAI",
  CLAUDE_OPUS: "Anthropic",
  GEMINI_3_8_HIGH: "Google",
}

export function modelLabel(model) {
  return [providerNames[model.id] || model.id, model.name].filter(Boolean).join(" · ")
}

export function modulesFrom(settings) {
  return workbenchModules.flatMap((item) => {
    const policy = settings.modules.find((entry) => entry.module === item.module)
    if (!policy) return []
    const models = settings.models.filter((model) => model.modules.includes(item.module))
    const examples = (settings.examples || []).filter((example) => example.module === item.module)
    return [{ ...item, policy, models, examples }]
  })
}
