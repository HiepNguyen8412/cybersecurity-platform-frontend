import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import useAuth from "../../hooks/useAuth"
import api, { parseApiError } from "../../services/api"

export default function LearningWorkspace() {
  const { courseId } = useParams()
  const { user } = useAuth()
  return <Workspace key={`${user?.id || "guest"}:${courseId || "all"}`} user={user} courseId={courseId} />
}

function Workspace({ user, courseId }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const get = path => api.get(path, { signal: controller.signal }).then(r => r.data)
    async function load() {
      const enrollments = user ? await get("/progress/my-courses") : []
      if (!courseId) return { courses: await get("/courses"), enrollments }

      const enrolled = enrollments.some(e => String(e.courseId) === courseId)
      const [course, lessons, progress] = await Promise.all([
        get(`/courses/${courseId}`),
        get(`/courses/${courseId}/lessons`),
        enrolled ? get(`/progress/courses/${courseId}`) : null,
      ])
      return { course, lessons, progress, enrolled }
    }
    load().then(result => {
      if (!controller.signal.aborted) {
        setError("")
        setData(result)
      }
    }).catch(err => {
      if (!controller.signal.aborted) setError(parseApiError(err))
    }).finally(() => {
      if (!controller.signal.aborted) setSaving(false)
    })
    return () => controller.abort()
  }, [courseId, user, revision])

  async function update(path) {
    setSaving(true)
    setError("")
    try {
      await api.post(path)
      setRevision(value => value + 1)
    } catch (err) {
      setError(parseApiError(err))
      setSaving(false)
    }
  }

  const action = "rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
  return (
    <section className="mx-auto max-w-4xl space-y-5 px-4 py-8">
      <h1 className="text-3xl font-bold">{courseId ? (data?.course.title || "Khóa học") : "Khóa học CyberPath"}</h1>
      {error && <div role="alert">{error} <button className="text-blue-700 underline dark:text-blue-300" onClick={() => setRevision(v => v + 1)}>Thử lại</button></div>}
      {!data && !error && <p role="status">Đang tải khóa học…</p>}
      {data?.courses && data.courses.map(course => {
        const enrollment = data.enrollments.find(item => item.courseId === course.id)
        return <article key={course.id} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#121722]">
          <Link className="text-xl font-semibold text-blue-700 dark:text-blue-300" to={`/learning/${course.id}`}>{course.title}</Link>
          <p className="my-2 text-slate-600 dark:text-slate-300">{course.description}</p>
          {enrollment && <p>Đã hoàn thành {enrollment.completedLessons}/{enrollment.totalLessons} bài</p>}
        </article>
      })}
      {data?.courses?.length === 0 && <p>Chưa có khóa học được xuất bản.</p>}
      {data?.course && <>
        <p>{data.course.description}</p>
        {data.lessons.length === 0 ? <p>Khóa học đang cập nhật bài học.</p> :
          !user ? <Link className="text-blue-700 underline dark:text-blue-300" to="/login" state={{ from: `/learning/${courseId}` }}>Đăng nhập để lưu tiến độ</Link> :
          !data.enrolled ? <button className={action} disabled={saving} onClick={() => update(`/progress/courses/${courseId}/enroll`)}>Ghi danh</button> :
          <p aria-live="polite">Đã hoàn thành {data.progress.completedLessons}/{data.progress.totalLessons} bài</p>}
        {data.lessons.map(lesson => {
          const done = data.progress?.lessonProgressList.some(p => p.lessonId === lesson.id && p.completed)
          return <article className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#121722]" key={lesson.id}>
            <h2 className="text-lg font-semibold">{lesson.title}</h2>
            <p className="whitespace-pre-line">{lesson.content}</p>
            {data.enrolled && <button disabled={saving} className={action}
              onClick={() => update(`/progress/lessons/${lesson.id}/${done ? "reset" : "complete"}`)}>
              {done ? "Bỏ đánh dấu hoàn thành" : "Đánh dấu hoàn thành"}
            </button>}
          </article>
        })}
      </>}
    </section>
  )
}
