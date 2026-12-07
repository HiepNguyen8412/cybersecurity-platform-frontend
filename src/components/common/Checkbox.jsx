import { forwardRef, useEffect, useId, useRef } from "react"
import { Check, Minus } from "lucide-react"

/**
 * Reusable Checkbox component with Editorial Light & Deep Obsidian Dark theming.
 */
const Checkbox = forwardRef(function Checkbox(
  {
    id,
    name,
    label,
    description,
    checked = false,
    indeterminate = false,
    onChange,
    disabled = false,
    required = false,
    errorMessage,
    className = "",
    wrapperClassName = "",
    ...props
  },
  ref
) {
  const generatedId = useId()
  const innerRef = useRef(null)
  const resolvedRef = ref || innerRef
  const checkboxId =
    id || (typeof label === "string" ? label.toLowerCase().replace(/\s+/g, "-") : generatedId)
  const checkboxName = name || checkboxId

  useEffect(() => {
    if (resolvedRef && typeof resolvedRef !== "function" && resolvedRef.current) {
      resolvedRef.current.indeterminate = indeterminate
    }
  }, [indeterminate, resolvedRef])

  return (
    <div className={`flex flex-col space-y-1 ${wrapperClassName}`.trim()}>
      <label
        htmlFor={checkboxId}
        className={`inline-flex items-start gap-2.5 cursor-pointer select-none ${
          disabled ? "cursor-not-allowed opacity-60" : ""
        }`}
      >
        <div className="relative flex items-center justify-center mt-0.5">
          <input
            ref={resolvedRef}
            id={checkboxId}
            name={checkboxName}
            type="checkbox"
            checked={checked}
            onChange={onChange}
            disabled={disabled}
            required={required}
            className="peer sr-only"
            {...props}
          />

          <div
            className={`
              h-4.5 w-4.5 rounded border transition-all duration-150 flex items-center justify-center
              peer-focus-visible:ring-2 peer-focus-visible:ring-t-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-t-bg
              ${
                checked || indeterminate
                  ? "bg-t-accent border-t-accent text-white"
                  : "bg-t-surface border-t-border-strong dark:border-t-border hover:border-t-text-3 dark:hover:border-t-border-strong"
              }
              ${errorMessage ? "border-t-crit" : ""}
              ${className}
            `.trim()}
          >
            {checked && !indeterminate && <Check className="h-3 w-3 stroke-[3]" />}
            {indeterminate && <Minus className="h-3 w-3 stroke-[3]" />}
          </div>
        </div>

        {(label || description) && (
          <div className="flex flex-col text-sm">
            {label && (
              <span className="font-medium text-t-text leading-tight">
                {label}
                {required && <span className="text-t-crit ml-0.5">*</span>}
              </span>
            )}
            {description && (
              <span className="text-xs text-t-text-3 leading-normal mt-0.5">
                {description}
              </span>
            )}
          </div>
        )}
      </label>

      {errorMessage && (
        <p className="text-xs text-t-crit mt-1 pl-7">{errorMessage}</p>
      )}
    </div>
  )
})

Checkbox.displayName = "Checkbox"

export default Checkbox
