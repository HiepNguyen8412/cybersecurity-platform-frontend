import { useState, useEffect, useMemo } from "react"
import { Loader2 } from "lucide-react"
import useAuth from "../../hooks/useAuth"
import progressService from "../../services/progressService"
import courseService from "../../services/courseService"
import challengeService from "../../services/challengeService"
import {
  DashboardHeader,
  NextStepCard,
  LearningOverview,
  LearningPathCard,
  RecommendedSection,
  SkillOverview,
  RecentActivity,
  AIMentorCard,
  MitreRadarChart,
  ActivityHeatmapChart,
} from "./components"

function unwrapList(res) {
  if (!res?.success || !res.data) return []
  if (Array.isArray(res.data)) return res.data
  if (Array.isArray(res.data.content)) return res.data.content
  return []
}

function normalizeCourseDifficulty(raw) {
  const upper = String(raw || "").toUpperCase()
  if (upper === "BEGINNER" || upper === "EASY" || upper === "NOVICE") {
    return { label: "Cơ bản", key: "beginner", hours: "14 giờ thực hành" }
  }
  if (upper === "HARD" || upper === "ADVANCED") {
    return { label: "Nâng cao", key: "advanced", hours: "24 giờ thực hành" }
  }
  return { label: "Trung cấp", key: "intermediate", hours: "18 giờ thực hành" }
}

function buildStagesFromProgress(progress) {
  const pct = Number(progress) || 0
  const templates = [
    "Nền tảng kiến trúc & nguyên lý cốt lõi",
    "Phân tích vector tấn công & CWE",
    "Thực nghiệm phòng thủ & vá lỗi mã nguồn",
    "Đánh giá tổng hợp & đồ án Capstone",
  ]
  const thresholds = [25, 50, 75, 100]

  return templates.map((name, index) => {
    const prevThreshold = index === 0 ? 0 : thresholds[index - 1]
    let status = "upcoming"
    if (pct >= thresholds[index]) {
      status = "completed"
    } else if (pct > prevThreshold) {
      status = "in-progress"
    }
    return { id: index + 1, name, status }
  })
}

function formatActivityTimestamp(raw) {
  if (!raw) return "Vừa xong"
  const date = new Date(raw)
  if (Number.isNaN(date.getTime())) return String(raw)
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)
}

export function Dashboard() {
  const { user, isAuthenticated, isInitializing } = useAuth()

  const [summary, setSummary] = useState(null)
  const [enrollments, setEnrollments] = useState([])
  const [courses, setCourses] = useState([])
  const [challenges, setChallenges] = useState([])
  const [isLiveSynced, setIsLiveSynced] = useState(false)

  const learnerName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() ||
    user?.fullName ||
    user?.name ||
    user?.username ||
    "Nghiên cứu viên CyberPath"

  useEffect(() => {
    let isMounted = true

    async function loadUserTelemetry() {
      const requests = [
        isAuthenticated ? progressService.getSummary() : Promise.resolve({ success: false }),
        isAuthenticated ? progressService.getMyEnrollments() : Promise.resolve({ success: false }),
        courseService.getCourses(),
        challengeService.getChallenges(),
      ]

      const [summaryResult, enrollResult, courseResult, challengeResult] =
        await Promise.allSettled(requests)

      if (!isMounted) return

      let anyLiveSuccess = false

      if (summaryResult.status === "fulfilled" && summaryResult.value?.success && summaryResult.value.data) {
        setSummary(summaryResult.value.data)
        anyLiveSuccess = true
      }

      if (enrollResult.status === "fulfilled" && enrollResult.value?.success) {
        setEnrollments(unwrapList(enrollResult.value))
        anyLiveSuccess = true
      }

      if (courseResult.status === "fulfilled" && courseResult.value?.success) {
        setCourses(unwrapList(courseResult.value))
        anyLiveSuccess = true
      }

      if (challengeResult.status === "fulfilled" && challengeResult.value?.success) {
        setChallenges(unwrapList(challengeResult.value))
        anyLiveSuccess = true
      }

      if (anyLiveSuccess) {
        setIsLiveSynced(true)
      }
    }

    loadUserTelemetry()

    return () => {
      isMounted = false
    }
  }, [isAuthenticated])

  const learningPaths = useMemo(() => {
    if (courses.length === 0) return []

    return courses.map((course) => {
      const matchedEnrollment = enrollments.find(
        (e) => e.courseId === course.id || (course.slug && e.courseSlug === course.slug)
      )
      const diffMeta = normalizeCourseDifficulty(course.difficulty)
      const progress = matchedEnrollment ? Number(matchedEnrollment.progressPercentage) || 0 : 0
      const stages = buildStagesFromProgress(progress)
      const completedStages = stages.filter((s) => s.status === "completed").length
      const activeStageObj =
        stages.find((s) => s.status === "in-progress") ||
        stages.find((s) => s.status === "upcoming") ||
        stages[stages.length - 1]
      const totalLessons = Number(matchedEnrollment?.totalLessons) || 0

      return {
        id: course.slug || `course-${course.id}`,
        title: course.title,
        isCurrent: Boolean(matchedEnrollment),
        description:
          course.description ||
          "Chương trình đào tạo an ninh mạng chuyên sâu kết hợp phân tích học thuật và thực nghiệm cô lập.",
        progress,
        currentStage: `Chặng ${activeStageObj.id}: ${activeStageObj.name}`,
        currentStageNumber: activeStageObj.id,
        totalStages: stages.length,
        completedStages,
        stages,
        modulesCount: totalLessons > 0 ? Math.max(1, Math.ceil(totalLessons / 3)) : 0,
        labsCount: totalLessons > 0 ? Math.max(1, Math.ceil(totalLessons / 2)) : 0,
        estimatedHours: diffMeta.hours,
        ctaLabel: matchedEnrollment ? "Tiếp tục lộ trình" : "Khám phá học phần",
        ctaPath: "/learning",
      }
    })
  }, [courses, enrollments])

  const totalXp = Number(summary?.totalXp ?? 0)
  const streakDays = Number(summary?.streakDays ?? 0)

  const overviewStats = useMemo(() => {
    const totalLessons = Number(summary?.totalLessons ?? 0)
    const doneLessons = Number(summary?.completedLessons ?? 0)
    const percentage = Number(summary?.percentage ?? 0)
    const completedCoursesCount =
      summary?.completedCoursesCount ??
      enrollments.filter((item) => Number(item.progressPercentage) >= 100 || item.status === "COMPLETED").length
    const totalCatalog = courses.length
    const solvedCount =
      summary?.solvedLabsCount ?? challenges.filter((c) => Boolean(c.solved)).length

    return [
      {
        id: "progress",
        label: "Tiến độ tổng thể",
        value: percentage,
        unit: "%",
        subtitle: `Trên ${enrollments.length} học phần đã ghi danh`,
        trend: totalLessons > 0 ? `${doneLessons}/${totalLessons} bài học` : "0/0 bài học",
        iconName: "TrendingUp",
        color: "blue",
      },
      {
        id: "courses",
        label: "Học phần hoàn thành",
        value: completedCoursesCount,
        unit: "",
        subtitle: `${completedCoursesCount} hoàn thành · ${enrollments.length}/${totalCatalog} đã ghi danh`,
        trend:
          enrollments.length > 0
            ? `${enrollments.length} học phần đang học`
            : totalCatalog > 0
            ? `${totalCatalog} học phần sẵn có`
            : "Chưa ghi danh",
        iconName: "BookOpen",
        color: "emerald",
      },
      {
        id: "labs",
        label: "Phòng Lab đã vượt qua",
        value: solvedCount,
        unit: "",
        subtitle: `${solvedCount} trên ${challenges.length} phòng thí nghiệm CTF`,
        trend: `${totalXp.toLocaleString("vi-VN")} XP tích lũy`,
        iconName: "FlaskConical",
        color: "amber",
      },
      {
        id: "streak",
        label: "Chuỗi ngày nghiên cứu",
        value: streakDays,
        unit: " ngày",
        subtitle: "Hoạt động liên tục từ cơ sở dữ liệu",
        trend: streakDays > 0 ? "Đang duy trì nhịp độ" : "Chưa có hoạt động",
        iconName: "Flame",
        color: "amber",
      },
    ]
  }, [summary, enrollments, courses.length, challenges, totalXp, streakDays])

  const nextStepData = useMemo(() => {
    if (enrollments.length > 0) {
      const activeEnrollment =
        enrollments.find((e) => e.progressPercentage > 0 && e.progressPercentage < 100) ||
        enrollments[0]
      const totalLessons = Number(activeEnrollment.totalLessons) || 0
      const completedLessons = Number(activeEnrollment.completedLessons) || 0
      const progressPct = Number(activeEnrollment.progressPercentage) || 0

      return {
        type: "Học phần đang theo học",
        mitreCode: "NIST NICE · Đã đồng bộ",
        cweCode: "COURSE",
        courseTitle: activeEnrollment.courseTitle || "Học phần của bạn",
        lessonTitle: `Tiếp tục chuyên đề: ${activeEnrollment.courseTitle || "An ninh ứng dụng"}`,
        description:
          "Tiến độ học phần của bạn được đồng bộ trực tiếp với máy chủ. Tiếp tục hoàn thành bài giảng tiếp theo và thực hành trên môi trường Lab cô lập.",
        progress: progressPct,
        currentTopic:
          totalLessons > 0
            ? `Đã hoàn thành ${completedLessons}/${totalLessons} bài học trong học phần`
            : "Sẵn sàng bắt đầu bài học đầu tiên",
        nextObjectiveLabel:
          totalLessons > 0 && completedLessons < totalLessons
            ? `Mục tiêu kế tiếp: Hoàn thành bài ${completedLessons + 1}/${totalLessons}`
            : "Mục tiêu kế tiếp: Thực hiện đồ án kiểm chứng cuối khóa",
        completedObjectives: completedLessons,
        totalObjectives: totalLessons,
        estimatedTime: "Khoảng 30 phút",
        primaryAction: { label: "Tiếp tục học phần", path: "/learning" },
        secondaryAction: { label: "Mở phòng Lab", path: "/labs" },
      }
    }

    if (challenges.length > 0) {
      const nextChallenge = challenges.find((c) => !c.solved) || challenges[0]
      const diffMeta = normalizeCourseDifficulty(nextChallenge.difficulty)

      return {
        type: "Phòng Lab CTF đề xuất",
        mitreCode: "MITRE ATT&CK · Thực chiến",
        cweCode: nextChallenge.category ? String(nextChallenge.category).toUpperCase() : "CTF",
        courseTitle: `Thử thách mức độ ${diffMeta.label}`,
        lessonTitle: nextChallenge.title,
        description:
          nextChallenge.description ||
          "Phân tích lỗ hổng và xác thực Flag trong môi trường Sandbox cô lập.",
        progress: nextChallenge.solved ? 100 : 0,
        currentTopic: `Thưởng hoàn thành: +${nextChallenge.points || 0} XP`,
        nextObjectiveLabel: "Mục tiêu kế tiếp: Phân tích lỗ hổng và xác thực Flag",
        completedObjectives: nextChallenge.solved ? 1 : 0,
        totalObjectives: 1,
        estimatedTime: "Khoảng 30 phút",
        primaryAction: { label: "Mở phòng thí nghiệm", path: "/labs" },
        secondaryAction: { label: "Xem giáo trình", path: "/learning" },
      }
    }

    return {
      type: "Khởi đầu hành trình",
      mitreCode: "NIST NICE · CyberPath",
      cweCode: "START",
      courseTitle: "Chưa ghi danh học phần nào",
      lessonTitle: "Khám phá danh mục khóa học & phòng thí nghiệm",
      description:
        "Bạn chưa ghi danh khóa học hoặc hoàn thành bài thực hành nào. Hãy chọn một lộ trình để bắt đầu tích lũy XP và theo dõi tiến độ.",
      progress: 0,
      currentTopic: "0/0 bài học đã hoàn thành",
      nextObjectiveLabel: "Mục tiêu kế tiếp: Ghi danh khóa học đầu tiên",
      completedObjectives: 0,
      totalObjectives: 0,
      estimatedTime: "Linh hoạt",
      primaryAction: { label: "Khám phá giáo trình", path: "/learning" },
      secondaryAction: { label: "Xem phòng Lab", path: "/labs" },
    }
  }, [enrollments, challenges])

  const recommendedItems = useMemo(() => {
    const liveItems = []

    courses.slice(0, 2).forEach((course) => {
      const matchedEnrollment = enrollments.find(
        (e) => e.courseId === course.id || (course.slug && e.courseSlug === course.slug)
      )
      const diffMeta = normalizeCourseDifficulty(course.difficulty)
      const pct = matchedEnrollment ? Number(matchedEnrollment.progressPercentage) || 0 : 0

      liveItems.push({
        id: `course-${course.id}`,
        title: course.title,
        description:
          course.description ||
          "Học phần lý thuyết chuyên sâu kết hợp bài tập phân tích mã nguồn và tình huống phòng thủ.",
        type: "Khóa học",
        typeKey: "course",
        difficulty: diffMeta.label,
        difficultyKey: diffMeta.key,
        duration: diffMeta.hours,
        progress: pct,
        status: pct >= 100 ? "Hoàn thành" : pct > 0 ? "Đang học" : "Chưa bắt đầu",
        ctaLabel: pct > 0 ? "Tiếp tục" : "Bắt đầu học",
        path: "/learning",
      })
    })

    challenges.slice(0, 2).forEach((ch) => {
      const diffMeta = normalizeCourseDifficulty(ch.difficulty)
      const isSolved = Boolean(ch.solved)

      liveItems.push({
        id: `challenge-${ch.id}`,
        title: ch.title,
        description:
          ch.description ||
          "Bài thực hành phân tích lỗ hổng và khai thác phòng thủ trong môi trường Sandbox cô lập.",
        type: "Phòng Lab",
        typeKey: "lab",
        difficulty: diffMeta.label,
        difficultyKey: diffMeta.key,
        duration: `${ch.points || 0} XP`,
        progress: isSolved ? 100 : 0,
        status: isSolved ? "Hoàn thành" : "Chưa bắt đầu",
        ctaLabel: isSolved ? "Xem lại Lab" : "Mở Lab",
        path: "/labs",
      })
    })

    return liveItems
  }, [courses, challenges, enrollments])

  const recentActivities = useMemo(() => {
    const items = Array.isArray(summary?.recentActivities) ? summary.recentActivities : []
    return items.map((item) => ({
      id: item.id,
      type: item.type || "course",
      iconName: item.type === "lab" ? "FlaskConical" : "CheckCircle2",
      title: item.title,
      description: item.description,
      timestamp: formatActivityTimestamp(item.occurredAt),
      badgeText: item.badgeText,
      badgeVariant: item.type === "lab" ? "primary" : "success",
    }))
  }, [summary])

  const mitreRadarData = useMemo(() => {
    const domains = [
      { key: "web", domain: "Web & App", fullLabel: "Bảo mật Ứng dụng Web" },
      { key: "soc", domain: "SOC & SIEM", fullLabel: "Phòng thủ SOC & SIEM" },
      { key: "network", domain: "Mạng & PCAP", fullLabel: "Pháp chứng Mạng" },
      { key: "cloud", domain: "Cloud IAM", fullLabel: "Bảo mật Đám mây" },
      { key: "reverse", domain: "Reverse/Pwn", fullLabel: "Dịch ngược & Khai thác" },
    ]
    return domains.map((d) => {
      const matchingChallenges = challenges.filter(
        (c) => String(c.category || "").toLowerCase() === d.key
      )
      const solvedInDomain = matchingChallenges.filter((c) => Boolean(c.solved)).length
      const score =
        matchingChallenges.length > 0
          ? Math.round((solvedInDomain / matchingChallenges.length) * 100)
          : 0
      return {
        domain: d.domain,
        fullLabel: d.fullLabel,
        score,
      }
    })
  }, [challenges])

  const weeklyActivityData = useMemo(() => {
    const dayLabels = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"]
    const orderedLabels = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]
    const buckets = new Map(orderedLabels.map((d) => [d, { day: d, hours: 0, labs: 0 }]))
    const items = Array.isArray(summary?.recentActivities) ? summary.recentActivities : []

    items.forEach((item) => {
      if (!item.occurredAt) return
      const dt = new Date(item.occurredAt)
      if (Number.isNaN(dt.getTime())) return
      const label = dayLabels[dt.getDay()]
      const entry = buckets.get(label)
      if (entry) {
        entry.hours = Number((entry.hours + 0.5).toFixed(1))
        if (item.type === "lab") {
          entry.labs += 1
        }
      }
    })

    return orderedLabels.map((d) => buckets.get(d))
  }, [summary])

  const skillOverviewData = useMemo(() => {
    return enrollments.slice(0, 5).map((e) => ({
      id: `skill-course-${e.courseId}`,
      name: e.courseTitle,
      code: e.courseSlug || `COURSE-${e.courseId}`,
      progress: Number(e.progressPercentage) || 0,
      completedItems: Number(e.completedLessons) || 0,
      totalItems: Number(e.totalLessons) || 0,
    }))
  }, [enrollments])

  const currentPath = learningPaths.find((p) => p.isCurrent)

  if (isInitializing) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center justify-center min-h-[60vh] space-y-3"
      >
        <Loader2
          className="h-7 w-7 animate-spin text-[#1D4ED8] dark:text-[#38BDF8]"
          aria-hidden="true"
        />
        <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
          Đang tải dữ liệu không gian học tập...
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-10 animate-fade-in-up">
      {/* 1. Phần đầu trang chào mừng & ngữ cảnh */}
      <DashboardHeader
        userName={learnerName}
        streakDays={streakDays}
        activePathTitle={currentPath?.title || "Chưa ghi danh học phần"}
        userPoints={totalXp}
        isLiveSynced={isLiveSynced}
      />

      {/* 2. Khối bước tiếp theo đề xuất */}
      <NextStepCard nextStep={nextStepData} />

      {/* 3. Bốn chỉ số KPI tổng quan */}
      <LearningOverview stats={overviewStats} />

      {/* 4. Biểu đồ năng lực MITRE ATT&CK & nhịp độ học tập tuần */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <MitreRadarChart data={mitreRadarData} />
        <ActivityHeatmapChart data={weeklyActivityData} streakDays={streakDays} />
      </div>

      {/* 5. Bố cục hai cột chính: Lộ trình & Đề xuất (7 cột) / Trợ lý AI, Năng lực & Nhật ký (5 cột) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <LearningPathCard paths={learningPaths} />
          <RecommendedSection items={recommendedItems} />
        </div>

        <div className="lg:col-span-5 space-y-6">
          <AIMentorCard />
          <SkillOverview skills={skillOverviewData} />
          <RecentActivity activities={recentActivities} />
        </div>
      </div>
    </div>
  )
}

export default Dashboard
