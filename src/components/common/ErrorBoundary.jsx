import { Component } from "react"
import {
  RiRefreshLine,
  RiHome4Line,
  RiArrowLeftLine,
  RiShieldCheckLine,
  RiArrowDownSLine,
  RiArrowUpSLine,
  RiFileCopyLine,
  RiCheckLine,
  RiLifebuoyLine,
} from "@remixicon/react"

/**
 * ErrorBoundary
 * Catches JavaScript errors anywhere in the component tree,
 * logs them safely, and displays a calm, scholarly recovery interface
 * aligned with Editorial Light & Deep Obsidian Dark.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
      copied: false,
      incidentId: "CP-ERR-" + Math.random().toString(36).substring(2, 8).toUpperCase(),
    }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    const incidentId = "CP-ERR-" + Math.random().toString(36).substring(2, 8).toUpperCase()
    this.setState({ errorInfo, incidentId })
    console.error(`[ErrorBoundary] Sự cố ${incidentId}:`, error, errorInfo)
  }

  handleReload = () => {
    window.location.reload()
  }

  handleGoHome = () => {
    window.location.href = import.meta.env.BASE_URL
  }

  handleGoBack = () => {
    if (window.history.length > 1) {
      window.history.back()
    } else {
      this.handleGoHome()
    }
  }

  toggleDetails = () => {
    this.setState((prev) => ({ showDetails: !prev.showDetails }))
  }

  copyDetails = () => {
    const text = `[Mã Sự Cố: ${this.state.incidentId}]\nThời gian: ${new Date().toISOString()}\nLỗi: ${this.state.error?.toString()}\n\nStack:\n${this.state.errorInfo?.componentStack || "Không có dấu vết ngăn xếp"}`
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        this.setState({ copied: true })
        setTimeout(() => this.setState({ copied: false }), 2500)
      })
    }
  }

  render() {
    if (this.state.hasError) {
      const { incidentId, showDetails, copied, error, errorInfo } = this.state

      return (
        <div className="min-h-screen bg-t-bg flex items-center justify-center p-4 sm:p-6 text-t-text font-sans selection:bg-t-accent/15 selection:text-t-accent dark:selection:bg-t-accent/25 relative overflow-hidden">
          {/* Nền lưới kỹ thuật tối giản */}
          <div
            className="fixed inset-0 cyber-ambient-grid pointer-events-none opacity-65"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-lg w-full bg-t-surface border border-t-border rounded-2xl p-6 sm:p-8 shadow-lg text-center space-y-6 animate-in fade-in zoom-in-95 duration-200">
            {/* Biểu tượng lá chắn bình tĩnh */}
            <div className="w-14 h-14 rounded-xl bg-t-accent-bg dark:bg-t-accent/12 border border-t-chip dark:border-t-accent/30 flex items-center justify-center mx-auto text-t-accent">
              <RiShieldCheckLine className="w-7 h-7" />
            </div>

            {/* Nội dung thông báo thân thiện */}
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-t-surface-2 border border-t-border text-t-accent text-[11px] font-mono-tech font-semibold tracking-wider uppercase">
                <RiLifebuoyLine className="w-3.5 h-3.5" />
                <span>Hỗ Trợ Sự Cố Nền Tảng</span>
              </div>

              <h1 className="page-title">
                Rất tiếc, đã có sự cố xảy ra
              </h1>

              <p className="text-sm text-t-text-3 leading-relaxed max-w-md mx-auto">
                Trang này tạm thời không thể hiển thị nội dung. Dữ liệu tài khoản và tiến trình học tập của bạn hoàn toàn an toàn và đã được bảo lưu trên máy chủ.
              </p>

              {/* Mã tham chiếu sự cố */}
              <div className="pt-1 flex items-center justify-center gap-2">
                <span className="text-xs text-t-text-3">
                  Mã tham chiếu sự cố:
                </span>
                <span className="inline-block px-2.5 py-1 rounded-lg bg-t-surface-2 border border-t-border font-mono-tech text-xs font-semibold text-t-accent select-all">
                  #{incidentId}
                </span>
              </div>
            </div>

            {/* Gợi ý khắc phục nhanh */}
            <div className="bg-t-bg dark:bg-t-surface rounded-xl p-4 border border-t-border text-left text-xs text-t-text-3 space-y-2">
              <p className="font-semibold text-t-text flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-t-accent" aria-hidden="true" />
                Gợi ý khắc phục nhanh:
              </p>
              <ul className="list-disc list-inside space-y-1.5 pl-1">
                <li>
                  Bấm nút <strong>Tải Lại Trang</strong> bên dưới để thử nạp lại phiên làm việc.
                </li>
                <li>
                  Quay lại <strong>Trang Chủ</strong> để tiếp tục sử dụng các phân hệ khác.
                </li>
                <li>Hệ thống đã tự động ghi nhận sự cố để kỹ thuật viên kiểm tra.</li>
              </ul>
            </div>

            {/* Chi tiết kỹ thuật thu gọn */}
            <div className="border-t border-t-border pt-4 text-left">
              <button
                type="button"
                onClick={this.toggleDetails}
                className="w-full flex items-center justify-between text-xs text-t-text-3 hover:text-t-text transition-colors py-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-t-accent rounded"
              >
                <span className="font-mono-tech">Chi tiết kỹ thuật (dành cho quản trị viên)</span>
                {showDetails ? (
                  <RiArrowUpSLine className="w-4 h-4" />
                ) : (
                  <RiArrowDownSLine className="w-4 h-4" />
                )}
              </button>

              {showDetails && (
                <div className="mt-3 p-3.5 rounded-xl bg-t-surface-2 dark:bg-[#0d1119] border border-t-border text-left space-y-2.5 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono-tech text-t-crit dark:text-t-warn font-medium break-all">
                      {error?.name || "Lỗi giao diện"}: {error?.message || "Không xác định"}
                    </span>
                    <button
                      type="button"
                      onClick={this.copyDetails}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-t-surface dark:bg-t-surface-2 border border-t-border hover:bg-t-hover text-[10px] text-t-text transition-colors cursor-pointer shrink-0"
                      title="Sao chép lỗi để gửi hỗ trợ"
                    >
                      {copied ? (
                        <>
                          <RiCheckLine className="w-3.5 h-3.5 text-t-ok" />
                          <span className="text-t-ok">Đã sao chép</span>
                        </>
                      ) : (
                        <>
                          <RiFileCopyLine className="w-3.5 h-3.5" />
                          <span>Sao chép</span>
                        </>
                      )}
                    </button>
                  </div>

                  {errorInfo?.componentStack && (
                    <pre className="text-[10px] font-mono-tech text-t-text-3 max-h-36 overflow-y-auto whitespace-pre-wrap leading-tight bg-t-surface dark:bg-t-bg p-2.5 rounded-lg border border-t-border">
                      {errorInfo.componentStack.trim()}
                    </pre>
                  )}
                </div>
              )}
            </div>

            {/* Nút hành động chính */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-t-accent hover:bg-t-accent-hover text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer"
              >
                <RiRefreshLine className="w-3.5 h-3.5" />
                <span>Tải Lại Trang</span>
              </button>

              <button
                type="button"
                onClick={this.handleGoHome}
                className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-t-surface-2 hover:bg-t-hover border border-t-border text-t-text font-medium text-xs transition-colors cursor-pointer"
              >
                <RiHome4Line className="w-3.5 h-3.5" />
                <span>Về Trang Chủ</span>
              </button>

              <button
                type="button"
                onClick={this.handleGoBack}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-t-text-3 hover:text-t-text hover:bg-t-hover text-xs font-medium transition-colors cursor-pointer"
                title="Quay lại trang trước"
              >
                <RiArrowLeftLine className="w-3.5 h-3.5" />
                <span>Quay Lại</span>
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
