import { useEffect, useState } from "react"
import aiService from "../services/aiService"
import { parseApiError } from "../services/api"

export default function useWorkbenchSettings() {
  const [settings, setSettings] = useState(null)
  const [error, setError] = useState("")
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    aiService.getWorkbenchSettings().then((value) => {
      if (!cancelled) setSettings(value)
    }).catch((err) => {
      if (!cancelled) setError(parseApiError(err, "Không tải được cấu hình AI."))
    })
    return () => { cancelled = true }
  }, [attempt])

  function retry() {
    setSettings(null)
    setError("")
    setAttempt((n) => n + 1)
  }
  return { settings, setSettings, error, retry }
}
