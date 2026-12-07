import { forwardRef, useState } from "react"
import { AlertCircle, CheckCircle2, X, Eye, EyeOff } from "lucide-react"

/**
 * Reusable Input component supporting states: default, hover, focus, disabled, error, success,
 * and built-in password visibility toggle across Editorial Light & Deep Obsidian Dark.
 */
const Input = forwardRef(function Input(
  {
    id,
    label,
    type = "text",
    value,
    defaultValue,
    onChange,
    onClear,
    placeholder,
    helperText,
    errorMessage,
    successMessage,
    leftIcon = null,
    rightIcon = null,
    disabled = false,
    required = false,
    size = "md",
    className = "",
    wrapperClassName = "",
    clearable = false,
    showPasswordToggle = false,
    ...props
  },
  ref
) {
  const [showPassword, setShowPassword] = useState(false)
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined)
  const isError = Boolean(errorMessage)
  const isSuccess = Boolean(successMessage) && !isError

  const isPasswordType = type === "password"
  const resolvedType = isPasswordType ? (showPassword ? "text" : "password") : type

  const sizeStyles = {
    sm: "text-xs px-2.5 py-1.5 h-8",
    md: "text-sm px-3 py-2",
    lg: "text-base px-4 py-2.5 h-11",
  }

  let stateStyles =
    "border-t-border focus:border-t-accent focus:ring-2 focus:ring-t-accent/15 dark:focus:ring-t-accent/20"
  if (isError) {
    stateStyles =
      "border-t-crit dark:border-t-crit/70 text-t-crit focus:border-t-crit focus:ring-2 focus:ring-t-crit/15"
  } else if (isSuccess) {
    stateStyles =
      "border-t-ok dark:border-t-ok/70 focus:border-t-ok focus:ring-2 focus:ring-t-ok/15"
  }

  return (
    <div className={`w-full flex flex-col space-y-1.5 ${wrapperClassName}`.trim()}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-semibold text-t-text tracking-wide flex items-center justify-between"
        >
          <span>
            {label}
            {required && <span className="text-t-crit ml-1" aria-hidden="true">*</span>}
          </span>
        </label>
      )}

      <div className="relative flex items-center">
        {leftIcon && (
          <div className="pointer-events-none absolute left-3 flex items-center text-t-text-3">
            {leftIcon}
          </div>
        )}

        <input
          ref={ref}
          id={inputId}
          type={resolvedType}
          value={value}
          defaultValue={defaultValue}
          onChange={onChange}
          disabled={disabled}
          required={required}
          placeholder={placeholder}
          aria-invalid={isError}
          aria-describedby={
            isError ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
          }
          className={`
            w-full rounded-lg border bg-t-surface-2 text-t-text transition-all duration-150
            placeholder:text-t-text-3 outline-none
            disabled:bg-t-surface-2 dark:disabled:bg-t-surface disabled:text-t-text-3 disabled:cursor-not-allowed
            ${sizeStyles[size] || sizeStyles.md}
            ${stateStyles}
            ${leftIcon ? "pl-9" : ""}
            ${rightIcon || clearable || isError || isSuccess || (isPasswordType && showPasswordToggle) ? "pr-9" : ""}
            ${className}
          `.trim()}
          {...props}
        />

        <div className="absolute right-3 flex items-center gap-1.5">
          {clearable && value && !disabled && (
            <button
              type="button"
              onClick={onClear}
              className="text-t-text-3 hover:text-t-text p-0.5 rounded cursor-pointer transition-colors"
              aria-label="Xóa nội dung"
              title="Xóa nội dung"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          {isPasswordType && showPasswordToggle && !disabled && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="text-t-text-3 hover:text-t-text p-0.5 rounded cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-t-accent"
              aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              title={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          )}

          {isError && (
            <AlertCircle className="h-4 w-4 text-t-crit shrink-0" aria-hidden="true" />
          )}

          {isSuccess && (
            <CheckCircle2 className="h-4 w-4 text-t-ok shrink-0" aria-hidden="true" />
          )}

          {rightIcon && !isError && !isSuccess && !(isPasswordType && showPasswordToggle) && (
            <span className="text-t-text-3 flex items-center">{rightIcon}</span>
          )}
        </div>
      </div>

      {isError && (
        <p id={`${inputId}-error`} className="text-xs text-t-crit flex items-center gap-1 mt-1">
          {errorMessage}
        </p>
      )}

      {isSuccess && (
        <p className="text-xs text-t-ok flex items-center gap-1 mt-1">
          {successMessage}
        </p>
      )}

      {!isError && !isSuccess && helperText && (
        <p id={`${inputId}-helper`} className="text-xs text-t-text-3 mt-1">
          {helperText}
        </p>
      )}
    </div>
  )
})

Input.displayName = "Input"

export default Input
