import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import useLearningStore from "../../../stores/useLearningStore"

/**
 * Lightweight redirect fallback replacing the legacy 1,138-line lesson popup.
 * Redirects any active modal state to the dedicated /learning/workspace route.
 */
export function InteractiveLessonModal() {
  const navigate = useNavigate()
  const activeLessonModal = useLearningStore((s) => s.activeLessonModal)
  const closeLessonModal = useLearningStore((s) => s.closeLessonModal)

  useEffect(() => {
    if (!activeLessonModal?.course) return
    const { course, lesson } = activeLessonModal
    closeLessonModal()
    const params = new URLSearchParams()
    params.set("course", course.id)
    if (lesson?.id) params.set("lesson", lesson.id)
    navigate(`/learning/workspace?${params.toString()}`, { replace: true })
  }, [activeLessonModal, closeLessonModal, navigate])

  return null
}

export default InteractiveLessonModal
