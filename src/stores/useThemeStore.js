import { create } from "zustand"

const storageKey = "cyber_theme"
const systemDark = window.matchMedia("(prefers-color-scheme: dark)")

function storedMode() {
  try {
    const value = localStorage.getItem(storageKey)
    if (value === "system" || value === "light") return value
  } catch { /* Storage can be unavailable in private browsing. */ }
  return "dark"
}

function resolve(mode) {
  return mode === "system" ? (systemDark.matches ? "dark" : "light") : mode
}

let switchFrame = 0

function apply(mode, { instant = false } = {}) {
  const theme = resolve(mode)
  const root = document.documentElement
  if (instant && typeof window !== "undefined") {
    if (switchFrame) window.cancelAnimationFrame(switchFrame)
    root.classList.add("theme-switching")
  }
  root.classList.toggle("dark", theme === "dark")
  root.classList.toggle("light", theme === "light")
  root.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#1a1c23" : "#ffffff")
  if (instant && typeof window !== "undefined") {
    void root.offsetHeight
    switchFrame = window.requestAnimationFrame(() => {
      root.classList.remove("theme-switching")
      switchFrame = 0
    })
  }
  return { mode, theme }
}

const initialMode = storedMode()

export const useThemeStore = create((set, get) => ({
  mode: initialMode,
  theme: resolve(initialMode),

  initTheme() {
    set(apply(storedMode()))
    const onSystemChange = () => {
      if (get().mode === "system") set(apply("system", { instant: true }))
    }
    systemDark.addEventListener("change", onSystemChange)
    return () => systemDark.removeEventListener("change", onSystemChange)
  },

  setTheme(mode) {
    const choice = mode === "light" || mode === "system" ? mode : "dark"
    try { localStorage.setItem(storageKey, choice) } catch { /* Keep the in-memory choice. */ }
    set(apply(choice, { instant: true }))
  },

  toggleTheme() {
    get().setTheme(get().theme === "dark" ? "light" : "dark")
  },
}))

export default useThemeStore
