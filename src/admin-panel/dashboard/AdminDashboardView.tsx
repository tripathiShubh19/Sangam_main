'use client'

import { useState, useEffect, useTransition, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { AdminDashboardLayout } from './AdminDashboardLayout'
import { Icon } from '@/app/(frontend)/components/icons'
import type { AdminUser } from '@admin-panel/auth/admin-auth'
import {
  curriculumClasses as defaultCurriculumClasses,
  curriculumCases,
  quizQuestions as defaultQuizQuestions,
  securityPatterns,
  pricingTiers,
} from '@frontend/data/curriculum'
import type { ClassItem, QuizQuestionItem, CaseItem } from '@frontend/types'
import type { WatchProgressItem } from '@/backend/actions/video-actions'
import type { DevQuizAttemptRecord } from '@/backend/actions/quiz-actions'
import {
  createAdminClassAction,
  createAdminQuizQuestionAction,
  bulkCreateAdminQuizQuestionsAction,
  createAdminCaseStudyAction,
} from '@/admin-panel/actions/admin-management-actions'
import {
  createAdminRoomAction,
  toggleRoomFieldAction,
  getRoomSubmissionsAction,
  clearRoomDataAction,
  deleteRoomAction,
  type RoomWithStats,
  type RoomSubmissionRecord,
} from '@/backend/actions/room-actions'

export interface RecentReview {
  id: string | number
  title: string
  status: string
  createdAt: string
  score?: number | null
}

export interface RecentLearner {
  id: string | number
  name: string
  email: string
  createdAt?: string
  role?: string
}

export interface DashboardCounts {
  learners: number
  activeLearners: number
  classes: number
  caseStudies: number
  quizzes: number
  patterns: number
  pendingReviews: number
  orders: number
}

export interface AdminDashboardViewProps {
  admin: AdminUser
  telemetryAvailable: boolean
  counts: DashboardCounts
  recentReviews: RecentReview[]
  recentLearners: RecentLearner[]
  learnersList?: RecentLearner[]
  watchProgressList?: WatchProgressItem[]
  quizAttemptsList?: DevQuizAttemptRecord[]
  classesList?: ClassItem[]
  quizzesList?: QuizQuestionItem[]
  casesList?: CaseItem[]
  roomsList?: RoomWithStats[]
}

function DashboardContent({
  admin,
  telemetryAvailable,
  counts,
  recentReviews,
  recentLearners,
  learnersList = [],
  watchProgressList = [],
  quizAttemptsList = [],
  classesList = [],
  quizzesList = [],
  casesList = [],
  roomsList = [],
}: AdminDashboardViewProps) {
  const searchParams = useSearchParams()
  const [hashTab, setHashTab] = useState('')

  // Modals & Forms State
  const [showClassModal, setShowClassModal] = useState(false)
  const [showQuizModal, setShowQuizModal] = useState(false)
  const [showBulkQuizModal, setShowBulkQuizModal] = useState(false)
  const [showCaseModal, setShowCaseModal] = useState(false)
  const [showRoomModal, setShowRoomModal] = useState(false)
  const [inspectRoom, setInspectRoom] = useState<RoomWithStats | null>(null)
  const [roomSubmissions, setRoomSubmissions] = useState<RoomSubmissionRecord[]>([])
  const [loadingSubmissions, setLoadingSubmissions] = useState(false)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [bulkInputText, setBulkInputText] = useState('')
  const [parsedBulkQuestions, setParsedBulkQuestions] = useState<QuizQuestionItem[]>([])
  const [bulkError, setBulkError] = useState<string | null>(null)
  const [isSubmitting, startTransition] = useTransition()
  const [actionMessage, setActionMessage] = useState<{ ok: boolean; text: string } | null>(null)

  // Parse questions from raw string (JSON or CSV)
  const parseQuestionsInput = (rawText: string): QuizQuestionItem[] => {
    const trimmed = rawText.trim()
    if (!trimmed) return []

    // 1. Try parsing JSON
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        const data = JSON.parse(trimmed)
        const list = Array.isArray(data) ? data : (data.questions || [data])
        return list
          .filter((item: any) => item && (item.q || item.question) && Array.isArray(item.options))
          .map((item: any) => ({
            q: String(item.q || item.question).trim(),
            options: item.options.map((o: any) => typeof o === 'string' ? o : o.text || String(o)).filter(Boolean),
            correct: typeof item.correct === 'number' ? item.correct : (typeof item.correctAnswer === 'number' ? item.correctAnswer : 0),
          }))
      } catch {}
    }

    // 2. Try parsing CSV line by line
    const lines = trimmed.split('\n').map((l) => l.trim()).filter(Boolean)
    const results: QuizQuestionItem[] = []
    for (const line of lines) {
      if (line.toLowerCase().startsWith('question,') || line.toLowerCase().startsWith('"question"')) {
        continue // Skip header
      }
      const cols = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map((c) => c.replace(/^["']|["']$/g, '').trim())
      if (cols.length >= 3) {
        const q = cols[0]
        const options = cols.slice(1, -1).filter(Boolean)
        const last = cols[cols.length - 1]
        let correct = 0
        if (/^[0-9]+$/.test(last)) {
          correct = parseInt(last, 10)
        } else if (/^[A-Da-d]$/.test(last)) {
          correct = last.toUpperCase().charCodeAt(0) - 65
        }
        if (q && options.length >= 2) {
          results.push({ q, options, correct })
        }
      }
    }
    return results
  }

  // Handle File or Folder of Files Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    let accumulatedQuestions: QuizQuestionItem[] = []
    let filesRead = 0

    Array.from(files).forEach((file) => {
      const reader = new FileReader()
      reader.onload = (event) => {
        const content = event.target?.result as string
        if (content) {
          const found = parseQuestionsInput(content)
          accumulatedQuestions = [...accumulatedQuestions, ...found]
        }
        filesRead++
        if (filesRead === files.length) {
          if (accumulatedQuestions.length > 0) {
            setParsedBulkQuestions(accumulatedQuestions)
            setBulkInputText(JSON.stringify(accumulatedQuestions, null, 2))
            setBulkError(null)
          } else {
            setBulkError('Could not find any valid questions in the uploaded file(s). Please check the file format.')
          }
        }
      }
      reader.readAsText(file)
    })
  }

  // Load Sample Template into Editor
  const loadSampleJson = () => {
    const sample = JSON.stringify([
      {
        q: "Which cryptographic algorithm is recommended for asymmetric key exchange in Post-Quantum environments?",
        options: ["RSA-2048", "ECC-P256", "ML-KEM (Kyber)", "Diffie-Hellman 1024"],
        correct: 2
      },
      {
        q: "In Microsegmentation, what is the primary architectural benefit of host-based firewall policies?",
        options: ["Decreased CPU load", "Lateral movement containment", "Faster DNS queries", "Public IP conservation"],
        correct: 1
      },
      {
        q: "What does MTLS enforce between microservices?",
        options: ["Mutual cryptographic verification of both client and server identities", "Load balancing only", "Message compression", "Database connection pooling"],
        correct: 0
      }
    ], null, 2)
    setBulkInputText(sample)
    setParsedBulkQuestions(parseQuestionsInput(sample))
    setBulkError(null)
  }

  // Handle Bulk Import Action
  const handleBulkImport = () => {
    const questionsToImport = parsedBulkQuestions.length > 0 ? parsedBulkQuestions : parseQuestionsInput(bulkInputText)
    if (questionsToImport.length === 0) {
      setBulkError('Please upload a file or paste valid questions in JSON or CSV format.')
      return
    }

    startTransition(async () => {
      const res = await bulkCreateAdminQuizQuestionsAction(questionsToImport)
      if (res.ok) {
        setAllQuizzes((prev) => [...res.addedQuestions, ...prev])
        setActionMessage({ ok: true, text: res.message })
        setShowBulkQuizModal(false)
        setBulkInputText('')
        setParsedBulkQuestions([])
        setBulkError(null)
      } else {
        setBulkError(res.message || 'Import failed.')
      }
    })
  }

  // Local state for classes, quizzes, and cases (for instant UI updates)
  const [allClasses, setAllClasses] = useState<ClassItem[]>(
    classesList.length > 0 ? classesList : defaultCurriculumClasses
  )
  const [allQuizzes, setAllQuizzes] = useState<QuizQuestionItem[]>(
    quizzesList.length > 0 ? quizzesList : defaultQuizQuestions
  )
  const [allCases, setAllCases] = useState<CaseItem[]>(
    casesList.length > 0 ? casesList : curriculumCases
  )
  const [allRooms, setAllRooms] = useState<RoomWithStats[]>(roomsList)

  useEffect(() => {
    const handleHash = () => {
      const h = window.location.hash.replace('#', '')
      if (h) setHashTab(h)
    }
    handleHash()
    window.addEventListener('hashchange', handleHash)
    return () => window.removeEventListener('hashchange', handleHash)
  }, [])

  const queryTab = searchParams ? searchParams.get('tab') : null
  const currentTab = queryTab || hashTab || 'overview'

  const effectiveLearners = learnersList.length > 0 ? learnersList : recentLearners

  // Handle New Class Upload
  const handleCreateClass = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)

    startTransition(async () => {
      const res = await createAdminClassAction(formData)
      if (res.ok && res.classItem) {
        setAllClasses((prev) => [res.classItem!, ...prev])
        setActionMessage({ ok: true, text: res.message })
        setShowClassModal(false)
        form.reset()
      } else {
        setActionMessage({ ok: false, text: res.message || 'Failed to upload class' })
      }
    })
  }

  // Handle New Quiz Upload
  const handleCreateQuiz = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)

    startTransition(async () => {
      const res = await createAdminQuizQuestionAction(formData)
      if (res.ok && res.question) {
        setAllQuizzes((prev) => [res.question!, ...prev])
        setActionMessage({ ok: true, text: res.message })
        setShowQuizModal(false)
        form.reset()
      } else {
        setActionMessage({ ok: false, text: res.message || 'Failed to add question' })
      }
    })
  }

  // Handle New Case Study Creation
  const handleCreateCase = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)

    startTransition(async () => {
      const res = await createAdminCaseStudyAction(formData)
      if (res.ok && res.caseItem) {
        setAllCases((prev) => [res.caseItem!, ...prev])
        setActionMessage({ ok: true, text: res.message })
        setShowCaseModal(false)
        form.reset()
      } else {
        setActionMessage({ ok: false, text: res.message || 'Failed to create case study' })
      }
    })
  }

  // Handle Conference Room Creation
  const handleCreateRoom = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)

    startTransition(async () => {
      const res = await createAdminRoomAction(formData)
      if (res.ok && res.room) {
        setAllRooms((prev) => [res.room!, ...prev])
        setActionMessage({ ok: true, text: res.message })
        setShowRoomModal(false)
        form.reset()
      } else {
        setActionMessage({ ok: false, text: res.message || 'Failed to create room' })
      }
    })
  }

  // Handle Toggle Room Permission / Status
  const handleToggleRoomField = (
    roomCode: string,
    field: 'active' | 'allowQuizzes' | 'allowCaseStudies' | 'allowDesignReview',
    nextValue: boolean,
  ) => {
    startTransition(async () => {
      const res = await toggleRoomFieldAction(roomCode, field, nextValue)
      if (res.ok && res.room) {
        setAllRooms((prev) =>
          prev.map((r) => (r.code === roomCode ? { ...r, ...res.room! } : r)),
        )
        setActionMessage({ ok: true, text: `Updated ${roomCode} settings.` })
      } else {
        setActionMessage({ ok: false, text: res.message })
      }
    })
  }

  // Handle Inspect Room Local Student Data
  const handleInspectRoom = async (room: RoomWithStats) => {
    setInspectRoom(room)
    setLoadingSubmissions(true)
    const subs = await getRoomSubmissionsAction(room.code)
    setRoomSubmissions(subs)
    setLoadingSubmissions(false)
  }

  // Handle Wipe Only Student Data in a Room
  const handleClearRoomData = (roomCode: string) => {
    if (!window.confirm(`Clear all student participants, quiz scores, and design reviews in room ${roomCode}?`)) {
      return
    }
    startTransition(async () => {
      const res = await clearRoomDataAction(roomCode)
      if (res.ok) {
        setAllRooms((prev) =>
          prev.map((r) =>
            r.code === roomCode
              ? { ...r, participantCount: 0, quizCount: 0, designReviewCount: 0 }
              : r,
          ),
        )
        if (inspectRoom?.code === roomCode) {
          setRoomSubmissions([])
        }
        setActionMessage({ ok: true, text: res.message })
      } else {
        setActionMessage({ ok: false, text: res.message })
      }
    })
  }

  // Handle Delete Entire Room & Data
  const handleDeleteRoom = (roomCode: string) => {
    if (!window.confirm(`Permanently delete room ${roomCode} and all its local student data?`)) {
      return
    }
    startTransition(async () => {
      const res = await deleteRoomAction(roomCode)
      if (res.ok) {
        setAllRooms((prev) => prev.filter((r) => r.code !== roomCode))
        if (inspectRoom?.code === roomCode) setInspectRoom(null)
        setActionMessage({ ok: true, text: res.message })
      } else {
        setActionMessage({ ok: false, text: res.message })
      }
    })
  }

  const copyRoomLink = (code: string) => {
    const url = `${window.location.origin}/room/${code}`
    navigator.clipboard?.writeText(url)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  const kpis = [
    {
      title: 'Total Learners',
      value: effectiveLearners.length || counts.learners || 1,
      secondary: `${effectiveLearners.length} active registered users`,
      icon: 'user' as const,
      color: 'emerald',
      tab: 'learners',
    },
    {
      title: 'Pending Reviews',
      value: counts.pendingReviews,
      secondary: 'Requires instructor evaluation',
      icon: 'spark' as const,
      color: 'amber',
      highlight: counts.pendingReviews > 0,
      href: '/admin-dashboard/reviews',
    },
    {
      title: 'Recorded Classes',
      value: allClasses.length,
      secondary: 'Published lectures & lab modules',
      icon: 'video' as const,
      color: 'sky',
      tab: 'curriculum',
    },
    {
      title: 'Case Studies',
      value: counts.caseStudies || curriculumCases.length,
      secondary: 'Enterprise architecture scenarios',
      icon: 'layers' as const,
      color: 'purple',
      tab: 'cases',
    },
    {
      title: 'Assessment Quizzes',
      value: allQuizzes.length,
      secondary: 'Domain certification quizzes',
      icon: 'book' as const,
      color: 'indigo',
      tab: 'quizzes',
    },
    {
      title: 'Security Patterns',
      value: counts.patterns || securityPatterns.length,
      secondary: 'Zero Trust & Cloud controls',
      icon: 'shield' as const,
      color: 'teal',
      tab: 'patterns',
    },
  ]

  return (
    <AdminDashboardLayout
      admin={admin}
      telemetryAvailable={telemetryAvailable}
      counts={{
        ...counts,
        learners: effectiveLearners.length,
        classes: allClasses.length,
        quizzes: allQuizzes.length,
      }}
    >
      {/* Toast Notification */}
      {actionMessage && (
        <div
          className={`mb-6 flex items-center justify-between rounded-2xl border p-4 text-xs font-semibold shadow-lg ${
            actionMessage.ok
              ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-200'
              : 'border-rose-500/30 bg-rose-500/15 text-rose-200'
          }`}
        >
          <span>{actionMessage.text}</span>
          <button
            onClick={() => setActionMessage(null)}
            className="text-white/60 hover:text-white"
          >
            ✕
          </button>
        </div>
      )}

      {/* 1. OVERVIEW TAB */}
      {(currentTab === 'overview' || !currentTab) && (
        <div className="space-y-8">
          {/* Welcome Banner */}
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-[#0a1b2d] via-[#091522] to-[#06101c] p-7 md:p-9 shadow-xl">
            <div className="absolute right-0 top-0 -mr-16 -mt-16 size-80 rounded-full bg-amber-400/5 blur-3xl" />
            <div className="relative z-10 max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
                <span className="size-1.5 rounded-full bg-amber-400" />
                SANGAM Command Center
              </span>
              <h1 className="mt-3 text-2xl font-bold tracking-tight text-white md:text-3xl">
                Security Operations Console
              </h1>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Welcome back, <strong className="text-white">{admin.email}</strong>. Manage curriculum
                assets, track learner enrollments, and evaluate architecture design reviews across the
                organization.
              </p>
            </div>
          </div>

          {/* Quick Actions & Live Telemetry Summary */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-sky-500/20 bg-sky-500/5 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                  Video Telemetry
                </span>
                <span className="rounded bg-sky-400/10 px-2 py-0.5 text-[10px] font-bold text-sky-300">
                  {watchProgressList.length} Watch Events
                </span>
              </div>
              <p className="mt-2 text-lg font-bold text-white">Learner Video Playback Tracking</p>
              <p className="mt-1 text-xs text-slate-400">
                Real-time tracking of watch progress, timestamps, and video completion percentages.
              </p>
              <Link
                href="/admin-dashboard?tab=curriculum"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 hover:underline"
              >
                Inspect Video Progress <Icon name="arrow" className="size-3" />
              </Link>
            </div>

            <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                  Quiz Telemetry
                </span>
                <span className="rounded bg-indigo-400/10 px-2 py-0.5 text-[10px] font-bold text-indigo-300">
                  {quizAttemptsList.length} Attempts
                </span>
              </div>
              <p className="mt-2 text-lg font-bold text-white">Learner Assessment Scoring</p>
              <p className="mt-1 text-xs text-slate-400">
                Calculates percentage scores, correct answers, and pass/fail certification status.
              </p>
              <Link
                href="/admin-dashboard?tab=quizzes"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300 hover:underline"
              >
                Inspect Quiz Results <Icon name="arrow" className="size-3" />
              </Link>
            </div>
          </div>

          {/* KPI Metrics Grid */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                Platform Metrics & Collections
              </h2>
              <span className="text-xs text-slate-500">Click any card to inspect or manage</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {kpis.map((kpi) => (
                <Link
                  key={kpi.title}
                  href={kpi.href || `/admin-dashboard?tab=${kpi.tab}`}
                  className={`card relative overflow-hidden p-6 transition hover:border-amber-400/40 hover:bg-white/[0.03] ${
                    kpi.highlight ? 'border-amber-400/40 bg-amber-400/[0.04]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400">{kpi.title}</span>
                    <span className="grid size-9 place-items-center rounded-xl border border-white/5 bg-white/[0.04] text-slate-300">
                      <Icon name={kpi.icon} className="size-4" />
                    </span>
                  </div>
                  <div className="mt-4">
                    <p className="text-3xl font-bold tracking-tight text-white">{kpi.value}</p>
                    <p className="mt-1 text-xs text-slate-400">{kpi.secondary}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Content Modules & Recent Activity Grid */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Recent Architecture Submissions */}
            <div className="card p-6">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                <div>
                  <h3 className="font-semibold text-white">Student Review Submissions</h3>
                  <p className="text-xs text-slate-400">
                    Architecture diagrams submitted by learners
                  </p>
                </div>
                <Link
                  href="/admin-dashboard/reviews"
                  className="rounded bg-amber-400/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300 hover:bg-amber-400/20"
                >
                  View All ↗
                </Link>
              </div>

              <div className="mt-4">
                {recentReviews.length > 0 ? (
                  <div className="divide-y divide-white/5">
                    {recentReviews.map((rev) => (
                      <div key={rev.id} className="flex items-center justify-between py-3">
                        <div>
                          <p className="text-xs font-medium text-white">{rev.title}</p>
                          <p className="text-[11px] text-slate-400">
                            {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : 'Recent'}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                            rev.status === 'submitted'
                              ? 'bg-amber-400/10 text-amber-300 border border-amber-400/20'
                              : 'bg-emerald-400/10 text-emerald-300 border border-emerald-400/20'
                          }`}
                        >
                          {rev.status}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-white/10 p-8 text-center">
                    <div className="mx-auto grid size-10 place-items-center rounded-xl bg-white/5 text-slate-400">
                      <Icon name="spark" className="size-5" />
                    </div>
                    <h4 className="mt-3 text-xs font-semibold text-white">No Review Submissions Yet</h4>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-400 max-w-xs mx-auto">
                      When learners submit architecture designs for instructor grading, they will appear
                      here for evaluation.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Registered Learner Directory */}
            <div className="card p-6">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                <div>
                  <h3 className="font-semibold text-white">Registered Learners</h3>
                  <p className="text-xs text-slate-400">Platform accounts created via public signup</p>
                </div>
                <Link
                  href="/admin-dashboard?tab=learners"
                  className="rounded bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-400 hover:bg-white/10"
                >
                  View All ({effectiveLearners.length}) ↗
                </Link>
              </div>

              <div className="mt-4 space-y-3">
                {effectiveLearners.map((lrn, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid size-8 place-items-center rounded-lg bg-sky-400/10 text-sky-300 text-xs font-bold uppercase">
                        {(lrn.name || lrn.email).slice(0, 2)}
                      </span>
                      <div>
                        <p className="text-xs font-medium text-white">{lrn.name || 'Learner'}</p>
                        <p className="text-[11px] text-slate-400">{lrn.email}</p>
                      </div>
                    </div>
                    <span className="rounded bg-emerald-400/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 border border-emerald-400/20">
                      Active
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. CLASSES & CURRICULUM TAB */}
      {currentTab === 'curriculum' && (
        <div className="space-y-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 text-xs font-semibold text-sky-300">
                <Icon name="video" className="size-3.5" />
                Classes & Curriculum Management
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
                Recorded Lectures & Lab Modules
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Publish new lectures, upload curriculum files, and monitor learner video watch percentages.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowClassModal(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-400 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-sky-300 shadow-lg shadow-sky-400/20"
              >
                + Upload New Video / Class
              </button>
              <Link
                href="/recorded-classes"
                target="_blank"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
              >
                <Icon name="play" className="size-3.5" />
                Learner Player ↗
              </Link>
            </div>
          </div>

          {/* Classes Cards Grid */}
          <div className="grid gap-5 md:grid-cols-2">
            {allClasses.map((item, idx) => (
              <div
                key={idx}
                className="card group relative flex flex-col justify-between overflow-hidden p-5 transition hover:border-sky-400/40"
              >
                <div>
                  <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-slate-900">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="size-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <span className="absolute bottom-3 left-3 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur">
                      {item.duration}
                    </span>
                    <span className="absolute bottom-3 right-3 rounded-md bg-emerald-500/20 border border-emerald-400/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 backdrop-blur">
                      Published
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-bold text-white group-hover:text-sky-300 transition">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed">{item.description}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-3 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-white">{item.instructor}</span>
                    <span>•</span>
                    <span>{item.date}</span>
                  </div>
                  <Link
                    href="/recorded-classes"
                    className="inline-flex items-center gap-1 font-semibold text-sky-400 hover:underline"
                  >
                    Watch Lesson <Icon name="arrow" className="size-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Learner Video Watch Progress & Percentage Table */}
          <div className="card overflow-hidden p-6">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span className="grid size-6 place-items-center rounded-lg bg-sky-400/10 text-sky-300 text-xs">
                    📹
                  </span>
                  Learner Video Watch Progress & Percentage Telemetry
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Track how much of each lecture or lab module has been completed by each learner.
                </p>
              </div>
              <span className="rounded bg-sky-400/10 px-2.5 py-1 text-[11px] font-semibold text-sky-300">
                Live Telemetry
              </span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/[0.08] bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="p-3">Learner Account</th>
                    <th className="p-3">Lecture / Class</th>
                    <th className="p-3">Time Watched</th>
                    <th className="p-3">Completion Percentage</th>
                    <th className="p-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300">
                  {watchProgressList.length > 0 ? (
                    watchProgressList.map((prog, idx) => {
                      const pct = prog.percentage ?? Math.min(100, Math.round((prog.secondsWatched / (prog.totalSeconds || 3120)) * 100))
                      return (
                        <tr key={idx} className="hover:bg-white/[0.02]">
                          <td className="p-3">
                            <p className="font-semibold text-white">{prog.learnerName || prog.learnerEmail}</p>
                            <p className="text-[10px] text-slate-400">{prog.learnerEmail}</p>
                          </td>
                          <td className="p-3 text-slate-200">
                            {prog.classTitle || prog.classSlug}
                          </td>
                          <td className="p-3 font-mono">
                            {Math.floor(prog.secondsWatched / 60)}m {prog.secondsWatched % 60}s
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-3">
                              <div className="h-2 w-28 overflow-hidden rounded-full bg-white/10">
                                <div
                                  className={`h-full transition-all ${
                                    pct >= 80 ? 'bg-emerald-400' : pct >= 40 ? 'bg-sky-400' : 'bg-amber-400'
                                  }`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="font-bold text-white">{pct}%</span>
                            </div>
                          </td>
                          <td className="p-3 text-right">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                                prog.completed || pct >= 90
                                  ? 'bg-emerald-400/10 text-emerald-300 border-emerald-400/20'
                                  : 'bg-amber-400/10 text-amber-300 border-amber-400/20'
                              }`}
                            >
                              {prog.completed || pct >= 90 ? 'Completed' : 'In Progress'}
                            </span>
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500">
                        No watch activity recorded yet. When learners play lectures on the learner player,
                        their exact watch duration and percentage completion will appear here.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. CASE STUDIES TAB */}
      {currentTab === 'cases' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-400/10 px-3 py-1 text-xs font-semibold text-purple-300">
                <Icon name="layers" className="size-3.5" />
                Case Studies & Architecture Challenges
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
                Enterprise Architecture Scenarios ({allCases.length})
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Manage scenario briefs, security constraints, and evaluate learner architecture submissions.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowCaseModal(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-purple-500 shadow-lg shadow-purple-600/20"
              >
                + Add New Case Study
              </button>
              <Link
                href="/case-studies"
                target="_blank"
                className="inline-flex items-center gap-2 rounded-xl border border-purple-400/30 bg-purple-400/10 px-4 py-2.5 text-xs font-semibold text-purple-200 transition hover:bg-purple-400/20"
              >
                Open in Learner Portal ↗
              </Link>
            </div>
          </div>

          {/* Architecture Reviews Quick Action */}
          <div className="card flex items-center justify-between border-purple-500/20 bg-purple-500/5 p-4">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-xl bg-purple-500/20 text-purple-300">
                🛡️
              </span>
              <div>
                <h4 className="text-sm font-bold text-white">Learner Design Review Submissions</h4>
                <p className="text-xs text-slate-400">
                  Learners solve these case studies in the interactive Architecture Studio and submit designs for review.
                </p>
              </div>
            </div>
            <Link
              href="/admin-dashboard/reviews"
              className="rounded-xl border border-purple-400/30 bg-purple-400/10 px-3.5 py-2 text-xs font-semibold text-purple-200 hover:bg-purple-400/20 transition"
            >
              Inspect Design Reviews ({counts.pendingReviews || 0} Pending) →
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {allCases.map((item, idx) => (
              <div
                key={idx}
                className="card flex flex-col justify-between p-6 transition hover:border-purple-400/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md border border-purple-400/30 bg-purple-400/10 px-2 py-0.5 text-[10px] font-semibold text-purple-300">
                      {item.category}
                    </span>
                    <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                      {item.difficulty}
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-bold text-white">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">{item.description}</p>
                </div>

                <div className="mt-6 border-t border-white/[0.08] pt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-500">{item.mode}</span>
                    <Link
                      href={item.href || '/case-studies'}
                      className="font-semibold text-purple-400 hover:underline inline-flex items-center gap-1"
                    >
                      Inspect Scenario <Icon name="arrow" className="size-3" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. QUIZZES TAB */}
      {currentTab === 'quizzes' && (
        <div className="space-y-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-400/10 px-3 py-1 text-xs font-semibold text-indigo-300">
                <Icon name="book" className="size-3.5" />
                Assessment Quizzes Management
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
                Certification Questions & Scoring
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Add assessment questions, view answer keys, and evaluate learner score percentages.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  setShowBulkQuizModal(true)
                  setBulkError(null)
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-purple-500 shadow-lg shadow-purple-600/20"
              >
                📁 Upload Folder
              </button>
              <button
                onClick={() => setShowQuizModal(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-400 shadow-lg shadow-indigo-500/20"
              >
                + Add Single Question
              </button>
              <Link
                href="/quiz"
                target="_blank"
                className="inline-flex items-center gap-2 rounded-xl border border-indigo-400/30 bg-indigo-400/10 px-4 py-2.5 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-400/20"
              >
                Interactive Quiz Portal ↗
              </Link>
            </div>
          </div>

          {/* Learner Quiz Performance & Percentage Table */}
          <div className="card overflow-hidden p-6">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span className="grid size-6 place-items-center rounded-lg bg-indigo-400/10 text-indigo-300 text-xs">
                    📊
                  </span>
                  Learner Quiz Results & Percentage Scores
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Real-time exam results, correct answer counts, and percentage scores achieved by learners.
                </p>
              </div>
              <span className="rounded bg-indigo-400/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-300">
                Real-Time Scoring
              </span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/[0.08] bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="p-3">Learner Account</th>
                    <th className="p-3">Quiz Title</th>
                    <th className="p-3">Correct Answers</th>
                    <th className="p-3">Score Percentage (%)</th>
                    <th className="p-3">Result</th>
                    <th className="p-3 text-right">Date & Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300">
                  {quizAttemptsList.length > 0 ? (
                    quizAttemptsList.map((att, idx) => (
                      <tr key={idx} className="hover:bg-white/[0.02]">
                        <td className="p-3">
                          <p className="font-semibold text-white">{att.learnerName || att.learnerEmail}</p>
                          <p className="text-[10px] text-slate-400">{att.learnerEmail}</p>
                        </td>
                        <td className="p-3 font-medium text-slate-200">{att.quizTitle}</td>
                        <td className="p-3 font-mono">
                          <span className="font-bold text-emerald-400">{att.correctCount}</span> /{' '}
                          {att.totalQuestions}
                        </td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-bold border ${
                                att.score >= 75
                                  ? 'bg-emerald-400/15 text-emerald-300 border-emerald-400/30'
                                  : 'bg-rose-400/15 text-rose-300 border-rose-400/30'
                              }`}
                            >
                              {att.score}%
                            </span>
                          </div>
                        </td>
                        <td className="p-3">
                          <span
                            className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                              att.passed
                                ? 'bg-emerald-400/10 text-emerald-300'
                                : 'bg-rose-400/10 text-rose-300'
                            }`}
                          >
                            {att.passed ? 'PASSED' : 'NEEDS RETAKE'}
                          </span>
                        </td>
                        <td className="p-3 text-right text-slate-400 font-mono text-[11px]">
                          {new Date(att.completedAt).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500">
                        No quiz attempts recorded yet. When a learner submits a quiz on the quiz portal,
                        their exact score and percentage will be calculated and displayed here immediately.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Active Quiz Questions List */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
              Active Question Pool ({allQuizzes.length} Questions)
            </h3>
            {allQuizzes.map((q, idx) => (
              <div key={idx} className="card p-6">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                    Question {idx + 1}
                  </span>
                  <span className="rounded bg-emerald-400/10 border border-emerald-400/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    Correct Option: Option {q.correct + 1} ({String.fromCharCode(65 + q.correct)})
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-white">{q.q}</h3>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => (
                    <div
                      key={optIdx}
                      className={`flex items-center gap-2.5 rounded-xl border p-3 text-xs ${
                        optIdx === q.correct
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200 font-semibold'
                          : 'border-white/5 bg-white/[0.02] text-slate-300'
                      }`}
                    >
                      <span
                        className={`grid size-5 place-items-center rounded-full text-[10px] ${
                          optIdx === q.correct
                            ? 'bg-emerald-400 text-slate-950 font-bold'
                            : 'bg-white/10 text-slate-400'
                        }`}
                      >
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span>{opt}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. SECURITY PATTERNS TAB */}
      {currentTab === 'patterns' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/30 bg-teal-400/10 px-3 py-1 text-xs font-semibold text-teal-300">
                <Icon name="shield" className="size-3.5" />
                Security Patterns Library
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
                Zero Trust & Enterprise Architecture Controls
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Approved architectural patterns across identity, cryptography, data protection, and resilience.
              </p>
            </div>
            <Link
              href="/patterns"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-xl border border-teal-400/30 bg-teal-400/10 px-4 py-2.5 text-xs font-semibold text-teal-200 transition hover:bg-teal-400/20"
            >
              Browse Library ↗
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {securityPatterns.map(([category, patterns], idx) => (
              <div key={idx} className="card p-6">
                <div className="flex items-center gap-2.5 border-b border-white/[0.08] pb-3">
                  <span className="grid size-7 place-items-center rounded-lg bg-teal-400/10 text-teal-300">
                    <Icon name="shield" className="size-3.5" />
                  </span>
                  <h3 className="font-bold text-white text-sm">{category}</h3>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {patterns.map((pattern, pIdx) => (
                    <span
                      key={pIdx}
                      className="rounded-lg border border-white/5 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-300"
                    >
                      {pattern}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. ORDERS & PLANS TAB */}
      {currentTab === 'orders' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
                <Icon name="lock" className="size-3.5" />
                Orders & Plans Collection
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
                Subscription Tiers & Plan Orders
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Curriculum access tiers, subscription durations, and billing entitlements.
              </p>
            </div>
            <Link
              href="/plans"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-2.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/20"
            >
              View Pricing Page ↗
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {pricingTiers.map((tier, idx) => (
              <div
                key={idx}
                className={`card relative flex flex-col justify-between p-6 ${
                  tier.popular ? 'border-amber-400/40 bg-amber-400/[0.03]' : ''
                }`}
              >
                {tier.popular && (
                  <span className="absolute -top-3 right-6 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold text-slate-950 uppercase tracking-wider">
                    Most Popular
                  </span>
                )}
                <div>
                  <h3 className="text-lg font-bold text-white">{tier.name}</h3>
                  <p className="mt-1 text-xs text-slate-400">{tier.description}</p>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-white">{tier.price}</span>
                    <span className="text-xs text-slate-400">/ {tier.validity}</span>
                  </div>
                  <ul className="mt-5 space-y-2.5 border-t border-white/[0.08] pt-4 text-xs text-slate-300">
                    {tier.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-center gap-2">
                        <span className="text-emerald-400 font-bold">✓</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-6 border-t border-white/[0.08] pt-4">
                  <span className="rounded bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-slate-400 block text-center">
                    Plan Status: Active
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6.5 CONFERENCE ROOMS / LOCAL LABS TAB */}
      {currentTab === 'rooms' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Icon name="spark" className="size-3.5" />
                Conference Rooms & On-Site Local Labs
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
                Temporary Event Labs ({allRooms.length})
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Create local rooms for conferences or workshops, control access to Quizzes, Case Studies, and Design Review, and wipe student data anytime.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowRoomModal(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-300 shadow-lg shadow-emerald-400/20"
              >
                + Create Conference Room / Lab
              </button>
              <Link
                href="/room"
                target="_blank"
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
              >
                Student Join Portal ↗
              </Link>
            </div>
          </div>

          {allRooms.length === 0 ? (
            <div className="card p-10 text-center">
              <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-emerald-400/10 text-emerald-300 text-xl">
                🏛️
              </div>
              <h3 className="mt-4 text-base font-bold text-white">No Conference Rooms Created Yet</h3>
              <p className="mt-1 text-xs text-slate-400 max-w-md mx-auto">
                Going to a conference, meetup, or college workshop? Create a local room to share a code with attendees so they can solve quizzes, case studies, or design reviews without permanent signup.
              </p>
              <button
                onClick={() => setShowRoomModal(true)}
                className="mt-5 rounded-xl bg-emerald-400 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-300"
              >
                + Create Your First Conference Room
              </button>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {allRooms.map((room) => (
                <div
                  key={room.code}
                  className={`card flex flex-col justify-between p-6 transition ${
                    room.active ? 'border-emerald-500/25' : 'border-rose-500/20 opacity-80'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-emerald-400/15 border border-emerald-400/30 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-300">
                            {room.code}
                          </span>
                          <button
                            onClick={() => handleToggleRoomField(room.code, 'active', !room.active)}
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border transition ${
                              room.active
                                ? 'bg-emerald-400/10 text-emerald-300 border-emerald-400/30 hover:bg-rose-400/10 hover:text-rose-300'
                                : 'bg-rose-400/10 text-rose-300 border-rose-400/30 hover:bg-emerald-400/10 hover:text-emerald-300'
                            }`}
                          >
                            {room.active ? '● Active (Click to Lock)' : '○ Locked (Click to Open)'}
                          </button>
                        </div>
                        <h3 className="mt-2.5 text-lg font-bold text-white">{room.name}</h3>
                        <p className="text-xs text-slate-400">{room.location}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => copyRoomLink(room.code)}
                          className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-white/10"
                        >
                          {copiedCode === room.code ? '✓ Copied!' : 'Copy Link'}
                        </button>
                        <Link
                          href={`/room/${room.code}`}
                          target="_blank"
                          className="rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-400/20"
                        >
                          Open ↗
                        </Link>
                      </div>
                    </div>

                    {/* Live Module Access Toggles */}
                    <div className="mt-5 rounded-xl border border-white/[0.08] bg-white/[0.02] p-3.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                        Student Access Permissions (Click to Toggle)
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() =>
                            handleToggleRoomField(room.code, 'allowQuizzes', !room.allowQuizzes)
                          }
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                            room.allowQuizzes
                              ? 'border-indigo-400/40 bg-indigo-400/15 text-indigo-200'
                              : 'border-white/10 bg-white/5 text-slate-500'
                          }`}
                        >
                          {room.allowQuizzes ? '✓ Quizzes Enabled' : '✕ Quizzes Off'}
                        </button>
                        <button
                          onClick={() =>
                            handleToggleRoomField(
                              room.code,
                              'allowCaseStudies',
                              !room.allowCaseStudies,
                            )
                          }
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                            room.allowCaseStudies
                              ? 'border-purple-400/40 bg-purple-400/15 text-purple-200'
                              : 'border-white/10 bg-white/5 text-slate-500'
                          }`}
                        >
                          {room.allowCaseStudies ? '✓ Case Studies Enabled' : '✕ Case Studies Off'}
                        </button>
                        <button
                          onClick={() =>
                            handleToggleRoomField(
                              room.code,
                              'allowDesignReview',
                              !room.allowDesignReview,
                            )
                          }
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                            room.allowDesignReview
                              ? 'border-sky-400/40 bg-sky-400/15 text-sky-200'
                              : 'border-white/10 bg-white/5 text-slate-500'
                          }`}
                        >
                          {room.allowDesignReview
                            ? '✓ Design Review Enabled'
                            : '✕ Design Review Off'}
                        </button>
                      </div>
                    </div>

                    {/* Live Telemetry Counts */}
                    <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
                        <p className="text-lg font-bold text-white">{room.participantCount}</p>
                        <p className="text-[10px] text-slate-400">Local Students</p>
                      </div>
                      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
                        <p className="text-lg font-bold text-indigo-300">{room.quizCount}</p>
                        <p className="text-[10px] text-slate-400">Quiz Attempts</p>
                      </div>
                      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
                        <p className="text-lg font-bold text-sky-300">{room.designReviewCount}</p>
                        <p className="text-[10px] text-slate-400">Design Reviews</p>
                      </div>
                    </div>
                  </div>

                  {/* Data Management & Wipe Actions */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-4">
                    <button
                      onClick={() => handleInspectRoom(room)}
                      className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-400/20"
                    >
                      Inspect Student Data
                    </button>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleClearRoomData(room.code)}
                        className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-400/20"
                      >
                        Clear Student Data
                      </button>
                      <button
                        onClick={() => handleDeleteRoom(room.code)}
                        className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                      >
                        Delete Room
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 7. LEARNER DIRECTORY TAB */}
      {currentTab === 'learners' && (
        <div className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Icon name="user" className="size-3.5" />
                Learner Directory Collection
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
                Registered Learners & Staff ({effectiveLearners.length + 1})
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Real accounts created through the public signup portal, authentication state, and role permissions.
              </p>
            </div>
            <Link
              href="/signup"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
            >
              Public Signup Portal ↗
            </Link>
          </div>

          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/[0.08] bg-white/[0.02] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="p-4">Account / Email</th>
                    <th className="p-4">Collection</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Registered Date</th>
                    <th className="p-4 text-right">Access Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-300">
                  {/* Primary Admin Row */}
                  <tr className="bg-amber-400/[0.03]">
                    <td className="p-4 font-semibold text-white">
                      <div className="flex items-center gap-2.5">
                        <span className="grid size-7 place-items-center rounded bg-amber-400/20 text-amber-300 font-bold text-[10px]">
                          ADM
                        </span>
                        <div>
                          <p>{admin.email}</p>
                          <p className="text-[10px] text-amber-400/80">Primary Security Administrator</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <code className="text-[11px] text-amber-300">admins</code>
                    </td>
                    <td className="p-4 font-bold text-amber-300">Administrator</td>
                    <td className="p-4">
                      <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                        Active
                      </span>
                    </td>
                    <td className="p-4 text-slate-400 font-mono text-[11px]">System Provisioned</td>
                    <td className="p-4 text-right font-medium text-amber-300">Full Operations</td>
                  </tr>

                  {/* Registered Learners from dev-users.json */}
                  {effectiveLearners.map((lrn, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.02]">
                      <td className="p-4">
                        <div className="flex items-center gap-2.5">
                          <span className="grid size-7 place-items-center rounded bg-sky-400/10 text-sky-300 font-bold text-[10px] uppercase">
                            {(lrn.name || lrn.email).slice(0, 2)}
                          </span>
                          <div>
                            <p className="font-semibold text-white">{lrn.name || 'Learner'}</p>
                            <p className="text-[10px] text-slate-400">{lrn.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <code className="text-[11px] text-sky-300">users</code>
                      </td>
                      <td className="p-4">Learner</td>
                      <td className="p-4">
                        <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                          Active Account
                        </span>
                      </td>
                      <td className="p-4 text-slate-400 font-mono text-[11px]">
                        {lrn.createdAt ? new Date(lrn.createdAt).toLocaleDateString() : 'Recent'}
                      </td>
                      <td className="p-4 text-right text-slate-400">Learner Portal</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Upload New Video / Class */}
      {showClassModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#071322] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <h3 className="text-base font-bold text-white">Upload / Add New Lecture Video</h3>
              <button
                onClick={() => setShowClassModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateClass} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-300 mb-1">Class / Lecture Title *</label>
                <input
                  name="title"
                  required
                  placeholder="e.g. Cloud Security Incident Response & Forensics"
                  className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-300 mb-1">Instructor Name</label>
                  <input
                    name="instructor"
                    defaultValue="Security Architect"
                    className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-300 mb-1">Duration</label>
                  <input
                    name="duration"
                    defaultValue="48 min"
                    className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Thumbnail Image URL</label>
                <input
                  name="image"
                  defaultValue="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=900&q=82"
                  className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Lecture Description</label>
                <textarea
                  name="description"
                  rows={3}
                  placeholder="Hands-on walkthrough of incident containment and threat analysis..."
                  className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                />
              </div>

              <div className="mt-6 flex justify-end gap-3 pt-3 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setShowClassModal(false)}
                  className="rounded-xl border border-white/10 px-4 py-2 text-slate-300 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-sky-400 px-5 py-2 font-bold text-slate-950 hover:bg-sky-300 disabled:opacity-50"
                >
                  {isSubmitting ? 'Publishing…' : 'Publish Lecture'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Add New Quiz Question */}
      {showQuizModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-[#071322] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <h3 className="text-base font-bold text-white">Add New Quiz Question</h3>
              <button
                onClick={() => setShowQuizModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleCreateQuiz} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-300 mb-1">Question Prompt *</label>
                <textarea
                  name="question"
                  required
                  rows={2}
                  placeholder="e.g. Which cryptographic protocol provides forward secrecy in TLS 1.3?"
                  className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block font-medium text-slate-300">Answer Options *</label>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-400 w-5">A:</span>
                  <input
                    name="optionA"
                    required
                    placeholder="Option A text"
                    className="w-full rounded-xl border border-white/10 bg-white/5 p-2.5 text-white focus:border-indigo-400 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-400 w-5">B:</span>
                  <input
                    name="optionB"
                    required
                    placeholder="Option B text"
                    className="w-full rounded-xl border border-white/10 bg-white/5 p-2.5 text-white focus:border-indigo-400 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-400 w-5">C:</span>
                  <input
                    name="optionC"
                    placeholder="Option C text (optional)"
                    className="w-full rounded-xl border border-white/10 bg-white/5 p-2.5 text-white focus:border-indigo-400 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-400 w-5">D:</span>
                  <input
                    name="optionD"
                    placeholder="Option D text (optional)"
                    className="w-full rounded-xl border border-white/10 bg-white/5 p-2.5 text-white focus:border-indigo-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Select Correct Answer *</label>
                <select
                  name="correct"
                  className="w-full rounded-xl border border-white/10 bg-[#0b1c2f] p-3 text-white focus:border-indigo-400 focus:outline-none"
                >
                  <option value="0">Option A is Correct</option>
                  <option value="1">Option B is Correct</option>
                  <option value="2">Option C is Correct</option>
                  <option value="3">Option D is Correct</option>
                </select>
              </div>

              <div className="mt-6 flex justify-end gap-3 pt-3 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setShowQuizModal(false)}
                  className="rounded-xl border border-white/10 px-4 py-2 text-slate-300 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-indigo-500 px-5 py-2 font-bold text-white hover:bg-indigo-400 disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving…' : 'Save Quiz Question'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Bulk Upload Quiz Questions (Files / Folder / JSON / CSV) */}
      {showBulkQuizModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="w-full max-w-2xl rounded-3xl border border-white/10 bg-[#071322] p-6 shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>📁</span> Bulk Upload & Import Quiz Questions
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  Upload multiple quiz files, a folder of questions, or paste JSON/CSV data.
                </p>
              </div>
              <button
                onClick={() => setShowBulkQuizModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 flex-1 overflow-y-auto space-y-4 text-xs pr-1">
              {/* File / Folder Upload Zone */}
              <div className="rounded-2xl border-2 border-dashed border-purple-500/30 bg-purple-500/5 p-5 text-center">
                <div className="mx-auto grid size-10 place-items-center rounded-xl bg-purple-500/20 text-purple-300">
                  📁
                </div>
                <h4 className="mt-2 text-xs font-bold text-white">Upload Files or Drag & Drop</h4>
                <p className="mt-1 text-[11px] text-slate-400">
                  Select one or multiple <code className="text-purple-300">.json</code>, <code className="text-purple-300">.csv</code>, or <code className="text-purple-300">.txt</code> files
                </p>
                <div className="mt-3 flex items-center justify-center gap-3">
                  <label className="cursor-pointer rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white hover:bg-purple-500 transition shadow">
                    Choose File(s)
                    <input
                      type="file"
                      multiple
                      accept=".json,.csv,.txt"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={loadSampleJson}
                    className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
                  >
                    📋 Load Sample JSON
                  </button>
                </div>
              </div>

              {/* Error Alert */}
              {bulkError && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                  {bulkError}
                </div>
              )}

              {/* Paste Text / Code Editor */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-semibold text-slate-300">
                    Or Paste Questions Data (JSON Array or CSV):
                  </label>
                  <span className="text-[11px] text-slate-500">Auto-detects format</span>
                </div>
                <textarea
                  rows={7}
                  value={bulkInputText}
                  onChange={(e) => {
                    const val = e.target.value
                    setBulkInputText(val)
                    const parsed = parseQuestionsInput(val)
                    setParsedBulkQuestions(parsed)
                    if (val.trim() && parsed.length === 0) {
                      setBulkError('Could not parse any valid questions. Please ensure valid JSON or CSV format.')
                    } else {
                      setBulkError(null)
                    }
                  }}
                  placeholder='[\n  {\n    "q": "What is Zero Trust?",\n    "options": ["Never trust, always verify", "Perimeter security only", "Allow all VPNs", "Static IP trust"],\n    "correct": 0\n  }\n]'
                  className="w-full font-mono rounded-xl border border-white/10 bg-[#040c17] p-3 text-[11px] text-slate-200 placeholder-slate-600 focus:border-purple-400 focus:outline-none"
                />
              </div>

              {/* Parsed Preview Section */}
              {parsedBulkQuestions.length > 0 && (
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-300">
                      ✓ Detected {parsedBulkQuestions.length} Questions Ready to Import
                    </span>
                    <span className="text-[10px] text-emerald-400">Validated</span>
                  </div>
                  <div className="mt-3 max-h-36 overflow-y-auto space-y-2 pr-1">
                    {parsedBulkQuestions.map((item, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-white/5 bg-white/[0.02] p-2.5 text-[11px]"
                      >
                        <p className="font-semibold text-white">
                          {idx + 1}. {item.q}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-1">
                          Options: {item.options.join(' • ')} | Correct: Option {item.correct + 1}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/[0.08] pt-4">
              <span className="text-xs text-slate-400">
                {parsedBulkQuestions.length > 0
                  ? `${parsedBulkQuestions.length} questions will be added to the pool`
                  : 'Upload file or paste JSON/CSV to import'}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowBulkQuizModal(false)}
                  className="rounded-xl border border-white/10 px-4 py-2 text-xs text-slate-300 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleBulkImport}
                  disabled={isSubmitting || parsedBulkQuestions.length === 0}
                  className="rounded-xl bg-purple-600 px-5 py-2 text-xs font-bold text-white hover:bg-purple-500 disabled:opacity-40 transition shadow-lg shadow-purple-600/20"
                >
                  {isSubmitting
                    ? 'Importing…'
                    : `Import All (${parsedBulkQuestions.length} Questions)`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* 5. ADD CASE STUDY MODAL */}
      {showCaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl rounded-2xl border border-purple-500/30 bg-[#06101e] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-lg bg-purple-500/10 text-purple-400">
                  📁
                </span>
                <div>
                  <h3 className="text-base font-bold text-white">Create Enterprise Case Study</h3>
                  <p className="text-xs text-slate-400">Add an architecture challenge for learners to solve and submit.</p>
                </div>
              </div>
              <button
                onClick={() => setShowCaseModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCase} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300">Case Study Title *</label>
                <input
                  type="text"
                  name="title"
                  required
                  placeholder="e.g. Fintech Real-Time Fraud & Tokenization Engine"
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 p-2.5 text-xs text-white placeholder-slate-500 focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300">Category</label>
                  <select
                    name="category"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#071322] p-2.5 text-xs text-white focus:border-purple-400 focus:outline-none"
                  >
                    <option value="Security Architecture">Security Architecture</option>
                    <option value="Solution Architecture">Solution Architecture</option>
                    <option value="Cloud Architecture">Cloud Architecture</option>
                    <option value="Zero Trust & IAM">Zero Trust & IAM</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">Difficulty</label>
                  <select
                    name="difficulty"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#071322] p-2.5 text-xs text-white focus:border-purple-400 focus:outline-none"
                  >
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">Mode</label>
                  <select
                    name="mode"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#071322] p-2.5 text-xs text-white focus:border-purple-400 focus:outline-none"
                  >
                    <option value="Design from scratch">Design from scratch</option>
                    <option value="Review existing design">Review existing design</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300">Executive Brief / Description *</label>
                <textarea
                  name="description"
                  required
                  rows={2}
                  placeholder="High-level architectural problem statement and business objective..."
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 p-2.5 text-xs text-white placeholder-slate-500 focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300">Problem Statement & Constraints</label>
                <textarea
                  name="problemStatement"
                  rows={3}
                  placeholder="Detailed constraints (e.g., Latency < 50ms, Multi-region failover, PCI-DSS compliance)..."
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 p-2.5 text-xs text-white placeholder-slate-500 focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
                <button
                  type="button"
                  onClick={() => setShowCaseModal(false)}
                  className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-purple-600 px-5 py-2 text-xs font-bold text-white hover:bg-purple-500 disabled:opacity-50 transition shadow-lg shadow-purple-600/20"
                >
                  {isSubmitting ? 'Publishing…' : 'Publish Case Study'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* 6. CREATE CONFERENCE ROOM MODAL */}
      {showRoomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl border border-emerald-500/30 bg-[#06101e] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-2">
                <span className="grid size-8 place-items-center rounded-lg bg-emerald-500/10 text-emerald-400">
                  🏛️
                </span>
                <div>
                  <h3 className="text-base font-bold text-white">Create Conference Room / Local Lab</h3>
                  <p className="text-xs text-slate-400">
                    Set up a temporary lab with selectable modules and instant data wipe control.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowRoomModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateRoom} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Conference / Lab Name *
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. BSides Delhi 2026 Security Lab"
                  className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 p-2.5 text-xs text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Location / Venue
                  </label>
                  <input
                    type="text"
                    name="location"
                    placeholder="e.g. Hall B, New Delhi"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 p-2.5 text-xs text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300">
                    Custom Room Code (Optional)
                  </label>
                  <input
                    type="text"
                    name="code"
                    placeholder="Auto-generated if blank"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 p-2.5 font-mono text-xs uppercase text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-2.5">
                <p className="text-xs font-semibold text-slate-200">
                  Enable Modules for Local Students:
                </p>
                <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    name="allowQuizzes"
                    defaultChecked
                    className="size-4 rounded border-white/20 bg-white/5 accent-emerald-400"
                  />
                  <span>Quizzes (Interactive MCQ & Instant % Scoring)</span>
                </label>
                <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    name="allowCaseStudies"
                    defaultChecked
                    className="size-4 rounded border-white/20 bg-white/5 accent-emerald-400"
                  />
                  <span>Case Studies (Enterprise Architecture Scenarios)</span>
                </label>
                <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    name="allowDesignReview"
                    defaultChecked
                    className="size-4 rounded border-white/20 bg-white/5 accent-emerald-400"
                  />
                  <span>Design Review (Architecture Controls & Justification Studio)</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
                <button
                  type="button"
                  onClick={() => setShowRoomModal(false)}
                  className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-emerald-400 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-300 disabled:opacity-50"
                >
                  {isSubmitting ? 'Creating…' : 'Launch Conference Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. INSPECT ROOM LOCAL STUDENT DATA MODAL */}
      {inspectRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl border border-emerald-500/30 bg-[#06101e] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-emerald-400/15 px-2 py-0.5 font-mono text-xs font-bold text-emerald-300">
                    {inspectRoom.code}
                  </span>
                  <h3 className="text-base font-bold text-white">{inspectRoom.name}</h3>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Live local student check-ins, quiz scores, and architecture design reviews.
                </p>
              </div>
              <button
                onClick={() => setInspectRoom(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="my-4 flex-1 overflow-y-auto space-y-3 pr-1">
              {loadingSubmissions ? (
                <div className="p-8 text-center text-xs text-slate-400">Loading room telemetry…</div>
              ) : roomSubmissions.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No local student activity recorded in this room yet. Share{' '}
                  <code className="text-emerald-300">/room/{inspectRoom.code}</code> with attendees.
                </div>
              ) : (
                roomSubmissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-white">{sub.studentName}</span>
                        {sub.studentEmail && (
                          <span className="ml-2 text-slate-400">({sub.studentEmail})</span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(sub.createdAt).toLocaleString()}
                      </span>
                    </div>

                    {sub.type === 'joined' && (
                      <p className="mt-1.5 text-slate-400">✓ Checked into local room</p>
                    )}

                    {sub.type === 'quiz' && (
                      <div className="mt-2 flex items-center gap-3">
                        <span className="rounded bg-indigo-500/20 px-2 py-0.5 font-semibold text-indigo-300">
                          Quiz Score: {sub.quizScore}% ({sub.correctCount}/{sub.totalQuestions})
                        </span>
                        <span
                          className={`font-bold ${
                            sub.passed ? 'text-emerald-300' : 'text-rose-300'
                          }`}
                        >
                          {sub.passed ? 'PASSED' : 'NEEDS REVIEW'}
                        </span>
                      </div>
                    )}

                    {sub.type === 'design_review' && (
                      <div className="mt-2 space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-sky-500/20 px-2 py-0.5 font-semibold text-sky-300">
                            Design Review Score: {sub.designScore}/100
                          </span>
                          <span className="text-slate-400">
                            Controls: {sub.selectedPatterns?.join(', ') || 'None'}
                          </span>
                        </div>
                        {sub.designNotes && (
                          <p className="rounded-lg bg-black/30 p-2.5 text-[11px] text-slate-300">
                            {sub.designNotes}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.08] pt-4">
              <button
                onClick={() => handleClearRoomData(inspectRoom.code)}
                disabled={roomSubmissions.length === 0 || isSubmitting}
                className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-xs font-bold text-amber-300 hover:bg-amber-400/20 disabled:opacity-40"
              >
                Wipe All Student Data in This Room
              </button>
              <button
                onClick={() => setInspectRoom(null)}
                className="rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminDashboardLayout>
  )
}

export function AdminDashboardView(props: AdminDashboardViewProps) {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-400">Loading console…</div>}>
      <DashboardContent {...props} />
    </Suspense>
  )
}
