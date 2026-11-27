'use client'

import { useState, useEffect, useTransition } from 'react'
import Link from 'next/link'
import { Icon } from '@frontend/components/icons'
import { securityPatterns } from '@frontend/data/curriculum'
import type { QuizQuestionItem, CaseItem } from '@frontend/types'
import {
  joinLocalRoomAction,
  submitRoomQuizAction,
  submitRoomDesignReviewAction,
  type ConferenceRoom,
} from '@/backend/actions/room-actions'

export interface LocalRoomViewProps {
  room: ConferenceRoom
  quizzes: QuizQuestionItem[]
  cases: CaseItem[]
}

export function LocalRoomView({ room, quizzes, cases }: LocalRoomViewProps) {
  const storageKey = `sangam_room_student_${room.code}`
  const [studentName, setStudentName] = useState('')
  const [studentEmail, setStudentEmail] = useState('')
  const [joined, setJoined] = useState(false)
  const [joinError, setJoinError] = useState('')

  const availableTabs: Array<{ id: 'quiz' | 'cases' | 'design'; label: string }> = []
  if (room.allowQuizzes) availableTabs.push({ id: 'quiz', label: `Quizzes (${quizzes.length})` })
  if (room.allowCaseStudies) availableTabs.push({ id: 'cases', label: `Case Studies (${cases.length})` })
  if (room.allowDesignReview) availableTabs.push({ id: 'design', label: 'Design Review Studio' })

  const [activeTab, setActiveTab] = useState<'quiz' | 'cases' | 'design'>(
    availableTabs[0]?.id || 'quiz',
  )

  // Quiz state
  const [quizStep, setQuizStep] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [quizResult, setQuizResult] = useState<{
    score: number
    correctCount: number
    totalQuestions: number
    passed: boolean
  } | null>(null)

  // Design Review state
  const [selectedPatterns, setSelectedPatterns] = useState<string[]>([
    'Multi-Factor Authentication',
    'AES-256',
  ])
  const [designNotes, setDesignNotes] = useState('')
  const [designResult, setDesignResult] = useState<{ score: number; message: string } | null>(null)

  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.name) {
          setStudentName(parsed.name)
          setStudentEmail(parsed.email || '')
          setJoined(true)
        }
      }
    } catch {}
  }, [storageKey])

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault()
    if (!studentName.trim()) {
      setJoinError('Please enter your name.')
      return
    }
    setJoinError('')
    startTransition(async () => {
      const res = await joinLocalRoomAction(room.code, studentName, studentEmail)
      if (res.ok) {
        try {
          localStorage.setItem(
            storageKey,
            JSON.stringify({ name: studentName.trim(), email: studentEmail.trim() }),
          )
        } catch {}
        setJoined(true)
      } else {
        setJoinError(res.message)
      }
    })
  }

  const handleSwitchStudent = () => {
    try {
      localStorage.removeItem(storageKey)
    } catch {}
    setStudentName('')
    setStudentEmail('')
    setJoined(false)
    setQuizResult(null)
    setQuizStep(0)
    setAnswers([])
    setDesignResult(null)
  }

  const handleQuizSubmit = () => {
    startTransition(async () => {
      const res = await submitRoomQuizAction(room.code, studentName, studentEmail, answers)
      if (res.ok) {
        setQuizResult({
          score: res.score,
          correctCount: res.correctCount,
          totalQuestions: res.totalQuestions,
          passed: res.passed,
        })
      }
    })
  }

  const handleDesignSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    startTransition(async () => {
      const res = await submitRoomDesignReviewAction(
        room.code,
        studentName,
        studentEmail,
        selectedPatterns,
        designNotes,
      )
      if (res.ok) {
        setDesignResult({ score: res.score, message: res.message })
      }
    })
  }

  const togglePattern = (p: string) => {
    setSelectedPatterns((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]))
  }

  // 1. Check-in screen
  if (!joined) {
    return (
      <div className="min-h-screen bg-[#040c17] text-slate-100 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-emerald-500/20 bg-[#071322] p-8 shadow-2xl">
          <div className="flex items-center justify-between">
            <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-bold text-emerald-300">
              CONFERENCE LAB • {room.code}
            </span>
            <Link href="/" className="text-xs text-slate-400 hover:text-white">
              Home
            </Link>
          </div>

          <h1 className="mt-4 text-2xl font-bold text-white">{room.name}</h1>
          <p className="mt-1 text-xs text-slate-400">{room.location}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {room.allowQuizzes && (
              <span className="rounded-md bg-indigo-500/10 border border-indigo-400/20 px-2.5 py-1 text-[11px] font-medium text-indigo-300">
                ✓ Quizzes
              </span>
            )}
            {room.allowCaseStudies && (
              <span className="rounded-md bg-purple-500/10 border border-purple-400/20 px-2.5 py-1 text-[11px] font-medium text-purple-300">
                ✓ Case Studies
              </span>
            )}
            {room.allowDesignReview && (
              <span className="rounded-md bg-sky-500/10 border border-sky-400/20 px-2.5 py-1 text-[11px] font-medium text-sky-300">
                ✓ Design Review
              </span>
            )}
          </div>

          <form onSubmit={handleJoin} className="mt-6 space-y-4">
            {joinError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-300">
                {joinError}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-300">
                Your Name *
              </label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300">
                Email or Handle (Optional)
              </label>
              <input
                type="text"
                value={studentEmail}
                onChange={(e) => setStudentEmail(e.target.value)}
                placeholder="e.g. aarav@example.com or @aarav"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full rounded-xl bg-emerald-400 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-300 disabled:opacity-50"
            >
              {isPending ? 'Joining Room…' : 'Enter Local Lab Room →'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  const currentQuestion = quizzes[quizStep]

  // 2. Active Room Workspace
  return (
    <div className="min-h-screen bg-[#040c17] text-slate-100">
      {/* Top Bar */}
      <header className="border-b border-white/[0.08] bg-[#071322]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-emerald-400/15 border border-emerald-400/30 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                {room.code}
              </span>
              <span className="text-xs text-slate-400">{room.location}</span>
            </div>
            <h1 className="mt-1 text-lg font-bold text-white">{room.name}</h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs">
              <span className="text-slate-400">Participant: </span>
              <span className="font-semibold text-white">{studentName}</span>
            </div>
            <button
              onClick={handleSwitchStudent}
              className="rounded-xl border border-white/10 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10"
            >
              Switch Student
            </button>
          </div>
        </div>

        {/* Module Navigation Tabs */}
        <div className="mx-auto flex max-w-6xl gap-2 px-4 pb-3">
          {availableTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                activeTab === tab.id
                  ? 'bg-emerald-400 text-slate-950'
                  : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-6xl p-4 sm:p-6">
        {/* QUIZZES MODULE */}
        {activeTab === 'quiz' && room.allowQuizzes && (
          <div className="mx-auto max-w-3xl">
            {quizResult ? (
              <div className="rounded-2xl border border-white/10 bg-[#071322] p-8 text-center">
                <div
                  className={`mx-auto grid size-28 place-items-center rounded-full border-8 text-3xl font-bold ${
                    quizResult.passed
                      ? 'border-emerald-400/30 text-emerald-300'
                      : 'border-rose-400/30 text-rose-300'
                  }`}
                >
                  {quizResult.score}%
                </div>
                <h2 className="mt-5 text-2xl font-bold text-white">
                  {quizResult.passed ? 'Great Job! Passed' : 'Assessment Completed'}
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  You answered <strong className="text-white">{quizResult.correctCount}</strong> out
                  of <strong className="text-white">{quizResult.totalQuestions}</strong> questions
                  correctly. Your score has been recorded for this room.
                </p>
                <button
                  onClick={() => {
                    setQuizResult(null)
                    setQuizStep(0)
                    setAnswers([])
                  }}
                  className="mt-6 rounded-xl bg-white/10 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/20"
                >
                  Retake Quiz
                </button>
              </div>
            ) : currentQuestion ? (
              <div className="rounded-2xl border border-white/10 bg-[#071322] p-6 sm:p-8">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>
                    Question {quizStep + 1} of {quizzes.length}
                  </span>
                  <span>{Math.round(((quizStep + 1) / quizzes.length) * 100)}%</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-emerald-400 transition-all"
                    style={{ width: `${((quizStep + 1) / quizzes.length) * 100}%` }}
                  />
                </div>

                <h2 className="mt-6 text-xl font-bold text-white">{currentQuestion.q}</h2>

                <div className="mt-6 space-y-3">
                  {currentQuestion.options.map((opt, idx) => {
                    const selected = answers[quizStep] === idx
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          const next = [...answers]
                          next[quizStep] = idx
                          setAnswers(next)
                        }}
                        className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left text-sm transition ${
                          selected
                            ? 'border-emerald-400 bg-emerald-400/10 text-white'
                            : 'border-white/10 bg-white/[0.02] text-slate-300 hover:bg-white/5'
                        }`}
                      >
                        <span
                          className={`grid size-7 shrink-0 place-items-center rounded-lg text-xs font-bold ${
                            selected
                              ? 'bg-emerald-400 text-slate-950'
                              : 'bg-white/10 text-slate-300'
                          }`}
                        >
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    )
                  })}
                </div>

                <div className="mt-8 flex items-center justify-between">
                  <button
                    type="button"
                    disabled={quizStep === 0}
                    onClick={() => setQuizStep((s) => Math.max(0, s - 1))}
                    className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 disabled:opacity-30"
                  >
                    ← Previous
                  </button>

                  {quizStep < quizzes.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setQuizStep((s) => s + 1)}
                      className="rounded-xl bg-emerald-400 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-300"
                    >
                      Next Question →
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={handleQuizSubmit}
                      className="rounded-xl bg-emerald-400 px-6 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-300 disabled:opacity-50"
                    >
                      {isPending ? 'Scoring…' : 'Submit Quiz & View Score'}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-[#071322] p-8 text-center text-sm text-slate-400">
                No quiz questions available right now.
              </div>
            )}
          </div>
        )}

        {/* CASE STUDIES MODULE */}
        {activeTab === 'cases' && room.allowCaseStudies && (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {cases.map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#071322] p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-purple-400/10 border border-purple-400/20 px-2 py-0.5 text-[10px] font-semibold text-purple-300">
                      {item.category}
                    </span>
                    <span className="text-[11px] text-slate-400">{item.difficulty}</span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-white">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">{item.description}</p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                  <span className="text-slate-500">{item.mode}</span>
                  {room.allowDesignReview && (
                    <button
                      onClick={() => setActiveTab('design')}
                      className="font-semibold text-emerald-400 hover:underline inline-flex items-center gap-1"
                    >
                      Solve in Design Review <Icon name="arrow" className="size-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* DESIGN REVIEW MODULE */}
        {activeTab === 'design' && room.allowDesignReview && (
          <div className="mx-auto max-w-4xl">
            {designResult ? (
              <div className="rounded-2xl border border-emerald-500/30 bg-[#071322] p-8 text-center">
                <div className="mx-auto grid size-24 place-items-center rounded-full border-4 border-emerald-400/30 text-3xl font-bold text-emerald-300">
                  {designResult.score}
                </div>
                <h2 className="mt-4 text-xl font-bold text-white">Design Review Submitted!</h2>
                <p className="mt-2 text-sm text-slate-400">{designResult.message}</p>
                <button
                  onClick={() => setDesignResult(null)}
                  className="mt-6 rounded-xl bg-white/10 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/20"
                >
                  Submit Another Design
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleDesignSubmit}
                className="rounded-2xl border border-white/10 bg-[#071322] p-6 sm:p-8 space-y-6"
              >
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Conference Architecture Design Review
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Select the security patterns you would enforce and describe your threat-model
                    mitigation approach.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-3">
                    Select Security Architecture Controls ({selectedPatterns.length} selected)
                  </label>
                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {securityPatterns
                      .flatMap(([, items]) => items)
                      .slice(0, 12)
                      .map((pattern) => {
                        const active = selectedPatterns.includes(pattern)
                        return (
                          <button
                            key={pattern}
                            type="button"
                            onClick={() => togglePattern(pattern)}
                            className={`rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition ${
                              active
                                ? 'border-sky-400 bg-sky-400/15 text-white'
                                : 'border-white/10 bg-white/[0.02] text-slate-300 hover:bg-white/5'
                            }`}
                          >
                            {active ? '✓ ' : '+ '}
                            {pattern}
                          </button>
                        )
                      })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-2">
                    Architecture Justification & Trust Boundary Notes *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={designNotes}
                    onChange={(e) => setDesignNotes(e.target.value)}
                    placeholder="Explain how your architecture handles authentication, network segmentation, secrets/tokenization, and audit logging..."
                    className="w-full rounded-xl border border-white/10 bg-white/5 p-3.5 text-xs text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded-xl bg-sky-400 px-6 py-2.5 text-xs font-bold text-slate-950 hover:bg-sky-300 disabled:opacity-50"
                  >
                    {isPending ? 'Submitting…' : 'Submit Architecture Design →'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
