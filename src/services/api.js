import axios from "axios"

/**
 * Patterns matching sensitive server errors or internal technical leaks.
 * Prevents stack traces, class names, SQL syntax errors, or DB details from leaking to the UI.
 */
const TECHNICAL_LEAK_PATTERNS = [
  /exception/i,
  /beancreation/i,
  /unsatisfieddependency/i,
  /invocation of init method failed/i,
  /jar:/i,
  /nested:/i,
  /com\.cybersecurity/i,
  /sql/i,
  /hibernate/i,
  /org\.springframework/i,
  /java\./i,
  /javax\./i,
  /jakarta\./i,
  /syntax\s*error/i,
  /stack\s*trace/i,
  /column\s+.*not\s+found/i,
  /table\s+.*doesn't\s+exist/i,
  /nullpointer/i,
  /at\s+[\w$./]+(?::\d+)?/i,
  /jdbc/i,
  /database/i,
  /datasource/i,
  /deadlock/i,
]

function containsTechnicalLeak(text) {
  if (typeof text !== "string") return false
  return TECHNICAL_LEAK_PATTERNS.some((pattern) => pattern.test(text))
}

/**
 * Axios instance configured for secure backend communication.
 * - withCredentials: true ensures HttpOnly cookies (session/refresh tokens) are sent automatically.
 * - xsrfCookieName & xsrfHeaderName align with Spring Security CSRF protection.
 * - Centralized response interceptor catches 401 session expiration without leaking technical traces.
 */
const api = axios.create({
  baseURL: (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) || "http://localhost:8080/api",
  withCredentials: true,
  timeout: 60000,
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
  headers: {
    "Content-Type": "application/json",
    "Accept": "application/json",
  },
})

// Attach Bearer token from local/session storage to all outbound API requests
api.interceptors.request.use(
  (config) => {
    try {
      const token =
        sessionStorage.getItem("cyberpath_auth_token") ||
        localStorage.getItem("cyberpath_auth_token")
      if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Global session expiration handler (registered by AuthContext)
let unauthorizedSessionHandler = null

export function setUnauthorizedSessionHandler(handler) {
  unauthorizedSessionHandler = handler
}

// Endpoints where a 401 represents invalid credentials rather than an expired session
const AUTH_CREDENTIAL_ENDPOINTS = ["/auth/login", "/auth/register"]

let refreshPromise = null

export function clearSession() {
  try {
    localStorage.removeItem("cyberpath_auth_token")
    sessionStorage.removeItem("cyberpath_auth_token")
    localStorage.removeItem("cyberpath_refresh_token")
    sessionStorage.removeItem("cyberpath_refresh_token")
    localStorage.removeItem("cyberpath_user_profile")
    sessionStorage.removeItem("cyberpath_user_profile")
  } catch {
    // Ignore storage errors
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const status = error.response?.status

    // 403 Forbidden: insufficient permissions — NEVER attempt token refresh
    if (status === 403) {
      return Promise.reject(error)
    }

    // 401 Unauthorized: expired session — single-flight refresh with _retry guard
    if (status === 401 && originalRequest) {
      const requestUrl = originalRequest.url || ""
      const isAuthAttempt = AUTH_CREDENTIAL_ENDPOINTS.some((endpoint) =>
        requestUrl.includes(endpoint)
      )

      if (isAuthAttempt) {
        return Promise.reject(error)
      }

      if (requestUrl.includes("/auth/refresh") || originalRequest._retry) {
        clearSession()
        if (typeof unauthorizedSessionHandler === "function") {
          unauthorizedSessionHandler()
        }
        return Promise.reject(error)
      }

      const refreshToken =
        sessionStorage.getItem("cyberpath_refresh_token") ||
        localStorage.getItem("cyberpath_refresh_token")

      if (!refreshToken) {
        clearSession()
        if (typeof unauthorizedSessionHandler === "function") {
          unauthorizedSessionHandler()
        }
        return Promise.reject(error)
      }

      originalRequest._retry = true

      if (!refreshPromise) {
        const baseURL = originalRequest.baseURL || api.defaults.baseURL
        refreshPromise = axios
          .post(`${baseURL}/auth/refresh`, { refreshToken }, { withCredentials: true })
          .then((refreshResponse) => {
            const newAccessToken = refreshResponse.data?.token
            const newRefreshToken = refreshResponse.data?.refreshToken

            if (!newAccessToken) {
              throw new Error("Missing token in refresh response")
            }

            const isSession = Boolean(sessionStorage.getItem("cyberpath_auth_token"))
            const targetStorage = isSession ? sessionStorage : localStorage
            targetStorage.setItem("cyberpath_auth_token", newAccessToken)
            if (newRefreshToken) {
              targetStorage.setItem("cyberpath_refresh_token", newRefreshToken)
            }

            return newAccessToken
          })
          .catch((refreshErr) => {
            clearSession()
            if (typeof unauthorizedSessionHandler === "function") {
              unauthorizedSessionHandler()
            }
            throw refreshErr
          })
          .finally(() => {
            refreshPromise = null
          })
      }

      try {
        const newAccessToken = await refreshPromise
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
        return api(originalRequest)
      } catch (refreshErr) {
        return Promise.reject(refreshErr)
      }
    }

    return Promise.reject(error)
  }
)

/**
 * Parses Axios errors into clean, security-hardened user-friendly error messages.
 * Prevents technical stack traces, database schema leaks, and user enumeration leaks from reaching the UI.
 */
export function parseApiError(error, defaultMessage = "Đã xảy ra lỗi không mong muốn. Vui lòng thử lại.") {
  if (!error) return defaultMessage

  // Server responded with an HTTP status code outside 2xx
  if (error.response) {
    const status = error.response.status
    const data = error.response.data

    if (status === 401) {
      // Standardized message to prevent account enumeration / internal message exposure
      return "Thông tin đăng nhập không hợp lệ hoặc phiên làm việc đã hết hạn."
    }

    if (status === 403) {
      return "Bạn không có quyền thực hiện hành động này."
    }

    if (status === 404) {
      return "Không tìm thấy tài nguyên yêu cầu."
    }

    if (status === 429) {
      return "Quá nhiều yêu cầu. Vui lòng giảm tần suất và thử lại sau giây lát."
    }

    if (status >= 500) {
      return "Dịch vụ tạm thời không khả dụng. Vui lòng thử lại sau."
    }

    // Client/validation errors from backend (400, 422)
    if (data?.message && typeof data.message === "string") {
      // Suppress messages containing internal technical jargon or stack traces
      if (!containsTechnicalLeak(data.message)) {
        return data.message
      }
      return "Không thể xử lý yêu cầu. Vui lòng kiểm tra lại thông tin đã nhập."
    }
  }

  // Request was made but no response was received (Network error / Backend down)
  if (error.request) {
    return "Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại đường truyền mạng."
  }

  // Never return raw error.message (which may contain internal network or runtime details)
  return defaultMessage
}

export default api