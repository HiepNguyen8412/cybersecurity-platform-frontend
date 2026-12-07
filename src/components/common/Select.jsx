import { forwardRef, useId } from "react"
import { ChevronDown, AlertCircle } from "lucide-react"

/**
 * Reusable Select component with Editorial Light & Deep Obsidian Dark theming.
 */
const Select = forwardRef(function Select(
  {
    id,
    name,
    label,
    options = [],
    value,
    defaultValue,
    onChange,
    placeholder = "Chọn một tùy chọn",
    helperText,
    errorMessage,
    disabled = false,
    required = false,
    size = "md",
    className = "",
    wrapperClassName = "",
    children,
    ...props
  },
  ref
) {
  const generatedId = useId()
  const selectId =
    id || (typeof label === "string" ? label.toLowerCase().replace(/\s+/g, "-") : generatedId)
  const selectName = name || selectId
  const isError = Boolean(errorMessage)

  const sizeStyles = {
    sm: "text-xs pl-2.5 pr-8 py-1.5 h-8",
    md: "text-sm pl-3 pr-9 py-2",
    lg: "text-base pl-4 pr-10 py-2.5 h-11",
  }

  let stateStyles =
    "border-t-border focus:border-t-accent focus:ring-2 focus:ring-t-accent/15 dark:focus:ring-t-accent/20"
  if (isError) {
    stateStyles =
      "border-t-crit dark:border-t-crit/80 text-t-crit focus:border-t-crit focus:ring-2 focus:ring-t-crit/15"
  }

  return (
    <div className={`w-full flex flex-col space-y-1.5 ${wrapperClassName}`.trim()}>
      {label && (
        <label
          htmlFor={selectId}
          className="text-xs font-semibold text-t-text tracking-wide flex items-center justify-between"
        >
          <span>
            {label}
            {required && (
              <span className="text-t-crit ml-1" aria-hidden="true">
                *
              </span>
            )}
          </span>
        </label>
      )}

      <div className="relative flex items-center">
        <select
          ref={ref}
          id={selectId}
          name={selectName}
          value={value}
          defaultValue={defaultValue}
          onChange={onChange}
          disabled={disabled}
          required={required}
          aria-invalid={isError}
          className={`
            w-full appearance-none rounded-lg border bg-t-surface-2 text-t-text transition-all duration-150
            outline-none cursor-pointer
            disabled:bg-t-surface-2 disabled:text-t-text-3 disabled:cursor-not-allowed
            ${sizeStyles[size] || sizeStyles.md}
            ${stateStyles}
            ${className}
          `.trim()}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}

          {options.length > 0
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>

        <div className="pointer-events-none absolute right-3 flex items-center text-t-text-3">
          {isError ? (
            <AlertCircle className="h-4 w-4 text-t-crit shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </div>
      </div>

      {isError && (
        <p className="text-xs text-t-crit mt-1">{errorMessage}</p>
      )}

      {!isError && helperText && (
        <p className="text-xs text-t-text-3 mt-1">{helperText}</p>
      )}
    </div>
  )
})

Select.displayName = "Select"

export default Select
