import api, { parseApiError } from "./api"

function normalizeAiResponse(data) {
  if (!data || typeof data !== "object") return data
  const source =
    data.source === "LIVE_AI" || data.source === "LOCAL_RULES"
      ? data.source
      : "LOCAL_RULES"
  const provider =
    source === "LOCAL_RULES"
      ? "Backend Local Rules"
      : data.provider || "AI_ROUTER"
  const modelName =
    source === "LOCAL_RULES"
      ? "local-rules-engine"
      : data.modelName || "Standard Model"
  return {
    ...data,
    source,
    provider,
    modelName,
  }
}

export const aiService = {
  async suggestDemo(module, text) {
    const { data } = await api.post("/public/ai-workbench/suggest", { module, text })
    if (!Array.isArray(data?.examples) || !Array.isArray(data?.lessons)) {
      throw new Error("Không đọc được gợi ý.")
    }
    return data
  },

  async getWorkbenchSettings() {
    const { data } = await api.get("/public/ai-workbench")
    if (!Array.isArray(data?.modules) || !Array.isArray(data?.models)) {
      throw new Error("Cấu hình AI không hợp lệ.")
    }
    return data
  },

  /**
   * Get exploit hints for lab challenge
   */
  async getExploitHint(prompt, contextCode = "") {
    try {
      const response = await api.post("/ai/exploit-hint", { prompt, contextCode })
      return { success: true, data: normalizeAiResponse(response.data) }
    } catch (err) {
      return { success: false, error: parseApiError(err) }
    }
  },

  /**
   * Run automated security source code audit
   */
  async auditCode(sourceCode, language = "java") {
    try {
      const response = await api.post("/ai/audit-code", { sourceCode, language })
      return { success: true, data: normalizeAiResponse(response.data) }
    } catch (err) {
      return { success: false, error: parseApiError(err) }
    }
  },

  /**
   * Analyze raw security logs
   */
  async analyzeLogs(logContent) {
    try {
      const response = await api.post("/ai/analyze-logs", { logContent })
      return { success: true, data: normalizeAiResponse(response.data) }
    } catch (err) {
      return { success: false, error: parseApiError(err) }
    }
  },

  /**
   * Generate dynamic threat modeling scenario
   */
  async generateThreatScenario(topic) {
    try {
      const response = await api.post("/ai/threat-scenario", { topic })
      return { success: true, data: normalizeAiResponse(response.data) }
    } catch (err) {
      return { success: false, error: parseApiError(err) }
    }
  },

  /**
   * Query CVE intelligence details
   */
  async analyzeCve(cveId) {
    try {
      const response = await api.post("/ai/cve-intel", { cveId })
      return { success: true, data: normalizeAiResponse(response.data) }
    } catch (err) {
      return { success: false, error: parseApiError(err) }
    }
  },

  /**
   * Conversational security chat
   */
  async chat(message, provider = "GEMINI_3_8_HIGH") {
    try {
      const response = await api.post("/ai/chat", { message, provider })
      return { success: true, data: normalizeAiResponse(response.data) }
    } catch (err) {
      return { success: false, error: parseApiError(err) }
    }
  },
}

export default aiService
