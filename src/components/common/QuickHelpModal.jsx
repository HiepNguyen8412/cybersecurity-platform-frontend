import { useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import {
  X,
  BookOpen,
  CreditCard,
  Mail,
  Compass,
  MessageSquare,
  FlaskConical,
  Cpu,
  BadgeCheck,
} from "lucide-react"

/**
 * QuickHelpModal
 * Interactive assistance dialog triggered by the floating '?' button on public pages.
 * Provides immediate answers, navigational shortcuts, and support channels.
 */
export function QuickHelpModal({ isOpen, onClose }) {
  const closeBtnRef = useRef(null)
  const previousFocusRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return
    previousFocusRef.current = document.activeElement
    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus()
    }, 0)

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener("keydown", handleKeyDown)
      const prev = previousFocusRef.current
      if (prev && typeof prev.focus === "function") {
        prev.focus()
      }
    }
  }, [isOpen, onClose])

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [isOpen])

  if (!isOpen) return null

  const quickFaqs = [
    {
      q: "Tôi có cần cài đặt máy ảo hay phần mềm nào không?",
      a: "Hoàn toàn không. Mọi phòng lab đều chạy trong container cô lập trên đám mây, tích hợp sẵn terminal tương tác, bộ phân tích gói tin và trình biên tập ngay trên trình duyệt.",
    },
    {
      q: "Tôi có thể bắt đầu rèn luyện miễn phí không?",
      a: "Có. Gói Cộng Đồng bao gồm các bài lab nền tảng, sơ đồ ánh xạ MITRE ATT&CK và học phần cốt lõi hoàn toàn miễn phí, không yêu cầu thẻ thanh toán.",
    },
    {
      q: "Xem chi tiết bảng giá và gói tài khoản ở đâu?",
      a: "Truy cập trang Bảng Giá để đối chiếu quyền lợi giữa các gói Miễn phí, Chuyên viên Pro và Doanh nghiệp/Đại học.",
      linkTo: "/pricing",
      linkText: "Xem bảng giá chi tiết →",
    },
  ]

  const quickLinks = [
    {
      label: "Phòng Lab Thực Chiến",
      desc: "Môi trường container cô lập trên trình duyệt",
      to: "/labs",
      icon: FlaskConical,
      color:
        "text-t-accent bg-t-accent-bg dark:bg-t-accent/12 border-t-chip dark:border-t-accent/25",
    },
    {
      label: "Bàn Nghiên Cứu AI (Workbench)",
      desc: "Phân tích AST, CWE và phản biện phòng thủ",
      to: "/workbench",
      icon: Cpu,
      color:
        "text-t-purple bg-t-purple-bg border-t-purple/25",
    },
    {
      label: "Lộ Trình Chuyên Môn",
      desc: "Chương trình đào tạo SOC & Kỹ sư Bảo mật",
      to: "/learning-paths",
      icon: Compass,
      color:
        "text-t-accent bg-t-accent-bg border-t-accent/25",
    },
    {
      label: "Giáo Trình Học Thuật",
      desc: "Khóa học lý thuyết & phòng thủ chuyên sâu",
      to: "/learning",
      icon: BookOpen,
      color:
        "text-t-text-3 bg-t-surface-2 border-t-border",
    },
    {
      label: "Xác Thực Chứng Chỉ",
      desc: "Tra cứu chữ ký số Ed25519 & mã băm SHA-256",
      to: "/verify",
      icon: BadgeCheck,
      color:
        "text-t-ok bg-t-ok-bg border-t-ok/25",
    },
    {
      label: "Bảng Giá & Gói Cước",
      desc: "Chi tiết gói thành viên & tổ chức đào tạo",
      to: "/pricing",
      icon: CreditCard,
      color:
        "text-t-warn bg-t-warn-bg border-t-warn/25",
    },
  ]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
    >
      {/* Nền mờ hộp thoại */}
      <div
        className="fixed inset-0 bg-black/55 dark:bg-black/75 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Thẻ hộp thoại chính */}
      <div className="relative w-full max-w-xl bg-t-surface rounded-2xl shadow-2xl dark:shadow-black/80 border border-t-border overflow-hidden z-10 flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        {/* Đầu hộp thoại */}
        <div className="p-5 sm:p-6 border-b border-t-border flex items-center justify-between bg-t-bg dark:bg-t-surface">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-t-accent text-white shrink-0">
              <BookOpen className="h-5 w-5" strokeWidth={1.8} />
            </div>
            <div>
              <h2
                id="help-modal-title"
                className="font-serif-editorial text-xl font-semibold text-t-text leading-tight"
              >
                Trung Tâm Hỗ Trợ &amp; Lối Tắt Nhanh
              </h2>
              <p className="text-xs text-t-text-3 mt-0.5">
                Các câu hỏi thường gặp và hướng dẫn điều hướng nền tảng
              </p>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-t-text-3 hover:text-t-text hover:bg-t-hover transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-t-accent"
            aria-label="Đóng hộp thoại trợ giúp"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nội dung cuộn */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 text-sm text-t-text-3">
          {/* Phần 1: Lối tắt điều hướng */}
          <div>
            <h3 className="text-[11px] font-mono-tech font-semibold uppercase tracking-[0.12em] text-t-text-3 mb-3">
              LỐI TẮT TRUY CẬP NHANH
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {quickLinks.map((item) => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={onClose}
                    className="p-3 rounded-xl border border-t-border bg-t-surface dark:bg-t-surface-2/60 hover:border-t-accent-hover/45 hover:bg-t-hover transition-colors flex items-start gap-3 group cursor-pointer"
                  >
                    <div className={`p-2 rounded-lg border shrink-0 ${item.color}`}>
                      <Icon className="h-4 w-4" strokeWidth={1.8} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-t-text group-hover:text-t-accent-hover transition-colors text-xs sm:text-sm truncate">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-t-text-3 truncate">
                        {item.desc}
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Phần 2: Câu hỏi thường gặp */}
          <div>
            <h3 className="text-[11px] font-mono-tech font-semibold uppercase tracking-[0.12em] text-t-text-3 mb-3">
              CÂU HỎI THƯỜNG GẶP
            </h3>
            <div className="space-y-2.5">
              {quickFaqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-t-bg dark:bg-t-surface-2/70 border border-t-border space-y-1 text-xs"
                >
                  <div className="font-semibold text-t-text flex items-start gap-1.5">
                    <span className="text-t-accent font-mono-tech shrink-0">
                      Hỏi:
                    </span>
                    <span>{faq.q}</span>
                  </div>
                  <p className="text-t-text-3 leading-relaxed pl-8">
                    {faq.a}
                  </p>
                  {faq.linkTo && (
                    <div className="pl-8 pt-1">
                      <Link
                        to={faq.linkTo}
                        onClick={onClose}
                        className="text-[11px] font-semibold text-t-accent hover:underline inline-flex items-center gap-1"
                      >
                        {faq.linkText}
                      </Link>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Phần 3: Liên hệ & Hỗ trợ */}
          <div className="p-4 rounded-xl bg-t-accent-bg dark:bg-t-accent/10 border border-t-chip dark:border-t-accent/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs font-semibold text-t-text flex items-center gap-1.5">
                <MessageSquare className="h-3.5 w-3.5 text-t-accent" />
                Bạn vẫn cần hỗ trợ kỹ thuật?
              </div>
              <div className="text-[11px] text-t-text-3">
                Đội ngũ chuyên gia an ninh mạng và kỹ sư của chúng tôi luôn sẵn sàng giải đáp.
              </div>
            </div>
            <a
              href="mailto:support@cyberpath.io"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-t-accent hover:bg-t-accent-hover text-white font-semibold text-xs transition-colors shrink-0 cursor-pointer"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Liên Hệ Hỗ Trợ</span>
            </a>
          </div>
        </div>

        {/* Chân hộp thoại */}
        <div className="py-3.5 px-6 bg-t-bg dark:bg-t-surface border-t border-t-border flex items-center justify-between text-xs text-t-text-3 font-mono-tech">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-t-ok" aria-hidden="true" />
            <span className="text-[11px] text-t-text-3">
              Hệ Thống Thao Trường: Sẵn Sàng Hoạt Động
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[11px] font-semibold text-t-text-3 hover:text-t-text cursor-pointer"
          >
            Đóng (ESC)
          </button>
        </div>
      </div>
    </div>
  )
}

export default QuickHelpModal
