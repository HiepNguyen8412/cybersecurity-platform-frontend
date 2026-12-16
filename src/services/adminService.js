import api, { parseApiError } from "./api"

export const adminService = {
  async getAiSettings() {
    return (await api.get("/admin/settings/ai")).data
  },

  async createDemo(input) {
    return (await api.post("/admin/settings/ai/examples", input)).data
  },

  async updateDemo(id, input) {
    await api.put("/admin/settings/ai/examples/" + id, input)
  },

  async deleteDemo(id, revision) {
    await api.delete("/admin/settings/ai/examples/" + id, { params: { revision } })
  },

  async trainDemo() {
    return (await api.post("/admin/settings/ai/train")).data
  },

  async updateAiModule(policy) {
    return (await api.put("/admin/settings/ai", policy)).data
  },

  async getSettings() {
    return (await api.get("/admin/settings")).data
  },

  async updateSettings(settings) {
    return (await api.put("/admin/settings", settings)).data
  },

  /**
   * Get paginated admin audit logs
   */
  async getAuditLogs(params = {}) {
    try {
      const response = await api.get("/admin/audit-logs", { params })
      return { success: true, data: response.data }
    } catch (err) {
      return { success: false, error: parseApiError(err) }
    }
  },

  /**
   * Get server health status and circuit breaker states
   */
  async getServerStatus() {
    try {
      const response = await api.get("/admin/server/status")
      return { success: true, data: response.data }
    } catch (err) {
      return { success: false, error: parseApiError(err) }
    }
  },

  /**
   * Get detailed JVM, HikariCP, and system metrics
   */
  async getServerMetrics() {
    try {
      const response = await api.get("/admin/server/metrics")
      return { success: true, data: response.data }
    } catch (err) {
      return { success: false, error: parseApiError(err) }
    }
  },

  /**
   * Get paginated admin users list
   */
  async getUsers(params = {}) {
    try {
      const response = await api.get("/admin/users", { params })
      return { success: true, data: response.data }
    } catch (err) {
      return { success: false, error: parseApiError(err), statusCode: err.response?.status }
    }
  },

  /**
   * Create a new user (Admin)
   */
  async createUser(payload) {
    try {
      const response = await api.post("/admin/users", payload)
      return { success: true, data: response.data }
    } catch (err) {
      return { success: false, error: parseApiError(err), statusCode: err.response?.status }
    }
  },

  /**
   * Update an existing user (Admin)
   */
  async updateUser(id, payload) {
    try {
      const response = await api.put(`/admin/users/${id}`, payload)
      return { success: true, data: response.data }
    } catch (err) {
      return { success: false, error: parseApiError(err), statusCode: err.response?.status }
    }
  },

  /**
   * Enable or disable a user account (Admin)
   */
  async updateUserStatus(id, enabled) {
    try {
      const response = await api.patch(`/admin/users/${id}/status`, { enabled })
      return { success: true, data: response.data }
    } catch (err) {
      return { success: false, error: parseApiError(err), statusCode: err.response?.status }
    }
  },

  /**
   * Delete a user account (Admin)
   */
  async deleteUser(id) {
    try {
      const response = await api.delete(`/admin/users/${id}`)
      return { success: true, data: response.data }
    } catch (err) {
      return { success: false, error: parseApiError(err), statusCode: err.response?.status }
    }
  },

  /**
   * Get pending capstone submissions awaiting admin review
   */
  async getPendingCapstones() {
    try {
      const response = await api.get("/courses/capstone/pending")
      return { success: true, data: response.data }
    } catch (err) {
      return { success: false, error: parseApiError(err), statusCode: err.response?.status }
    }
  },

  /**
   * Get capstone submissions, optionally filtered by status
   */
  async getCapstoneSubmissions(status) {
    try {
      const params =
        status && status !== "ALL" && status !== "all" ? { status } : {}
      const response = await api.get("/courses/capstone/submissions", { params })
      return { success: true, data: response.data }
    } catch (err) {
      return { success: false, error: parseApiError(err), statusCode: err.response?.status }
    }
  },

  /**
   * Evaluate a capstone submission using the 4-criteria NIST Rubric
   */
  async evaluateCapstone(submissionId, payload) {
    try {
      const response = await api.post(`/courses/capstone/${submissionId}/evaluate`, payload)
      return { success: true, data: response.data }
    } catch (err) {
      return { success: false, error: parseApiError(err), statusCode: err.response?.status }
    }
  },
}

export default adminService
