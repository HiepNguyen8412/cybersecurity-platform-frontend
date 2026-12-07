import { Monitor, Moon, Sun } from "lucide-react"
import useThemeStore from "../../stores/useThemeStore"

const modes = [
  { value: "dark", label: "Tối", Icon: Moon },
  { value: "light", label: "Sáng", Icon: Sun },
  { value: "system", label: "Hệ thống", Icon: Monitor },
]

export function ThemeToggle() {
  const { mode, setTheme } = useThemeStore()

  return (
    <div role="group" aria-label="Giao diện" className="switcher flex shrink-0 items-center rounded-lg border border-t-border bg-t-surface-2 p-0.5 text-xs">
      {modes.map(({ value, label, Icon }) => (
        <button key={value} type="button" title={label} aria-label={label} aria-pressed={mode === value} onClick={() => setTheme(value)}>
          <Icon size={14} aria-hidden="true" /><span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  )
}

export default ThemeToggle
