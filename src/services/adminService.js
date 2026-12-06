import api, { parseApiError } from "./api"

export const adminService = {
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
}

export default adminService
