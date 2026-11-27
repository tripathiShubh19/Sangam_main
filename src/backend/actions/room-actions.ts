'use server'

import fs from 'fs'
import path from 'path'
import { getAdminUser } from '@/admin-panel/auth/admin-auth'
import { quizQuestions, curriculumCases } from '@/frontend/data/curriculum'
import type { QuizQuestionItem, CaseItem } from '@/frontend/types'

const DEV_ROOMS_FILE = path.resolve(process.cwd(), 'scratch/dev-rooms.json')
const DEV_ROOM_SUBMISSIONS_FILE = path.resolve(process.cwd(), 'scratch/dev-room-submissions.json')
const DEV_QUIZZES_FILE = path.resolve(process.cwd(), 'scratch/dev-quizzes.json')
const DEV_CASES_FILE = path.resolve(process.cwd(), 'scratch/dev-case-studies.json')

export interface ConferenceRoom {
  id: string
  code: string
  name: string
  location: string
  active: boolean
  allowQuizzes: boolean
  allowCaseStudies: boolean
  allowDesignReview: boolean
  createdAt: string
}

export interface RoomWithStats extends ConferenceRoom {
  participantCount: number
  quizCount: number
  designReviewCount: number
}

export interface RoomSubmissionRecord {
  id: string
  roomCode: string
  studentName: string
  studentEmail?: string
  type: 'joined' | 'quiz' | 'design_review'
  quizScore?: number
  correctCount?: number
  totalQuestions?: number
  passed?: boolean
  selectedPatterns?: string[]
  designNotes?: string
  designScore?: number
  createdAt: string
}

function readJson<T>(filePath: string): T[] {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'))
    }
  } catch {}
  return []
}

function writeJson<T>(filePath: string, data: T[]): void {
  try {
    const dir = path.dirname(filePath)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2))
  } catch (err) {
    console.error(`[room-actions] Failed to write ${filePath}:`, err)
  }
}

function normalizeCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let suffix = ''
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)]
  }
  return `LAB-${suffix}`
}

// --- ADMIN ACTIONS ---

export async function getAdminRoomsAction(): Promise<RoomWithStats[]> {
  const rooms = readJson<ConferenceRoom>(DEV_ROOMS_FILE)
  const submissions = readJson<RoomSubmissionRecord>(DEV_ROOM_SUBMISSIONS_FILE)

  return rooms.map((room) => {
    const roomSubs = submissions.filter((s) => s.roomCode === room.code)
    const uniqueStudents = new Set(roomSubs.map((s) => s.studentName.toLowerCase()))
    const quizCount = roomSubs.filter((s) => s.type === 'quiz').length
    const designReviewCount = roomSubs.filter((s) => s.type === 'design_review').length

    return {
      ...room,
      participantCount: uniqueStudents.size,
      quizCount,
      designReviewCount,
    }
  })
}

export async function createAdminRoomAction(formData: FormData): Promise<{
  ok: boolean
  message: string
  room?: RoomWithStats
}> {
  const admin = await getAdminUser()
  if (!admin) {
    return { ok: false, message: 'Unauthorized. Administrator authentication required.' }
  }

  const name = String(formData.get('name') || '').trim()
  const location = String(formData.get('location') || 'On-Site Conference Lab').trim()
  const rawCode = String(formData.get('code') || '').trim()
  const allowQuizzes = formData.get('allowQuizzes') === 'on' || formData.get('allowQuizzes') === 'true'
  const allowCaseStudies =
    formData.get('allowCaseStudies') === 'on' || formData.get('allowCaseStudies') === 'true'
  const allowDesignReview =
    formData.get('allowDesignReview') === 'on' || formData.get('allowDesignReview') === 'true'

  if (!name) {
    return { ok: false, message: 'Room / Event name is required.' }
  }

  const rooms = readJson<ConferenceRoom>(DEV_ROOMS_FILE)
  let code = rawCode ? normalizeCode(rawCode) : generateRoomCode()
  if (!code) code = generateRoomCode()

  if (rooms.some((r) => r.code === code)) {
    return { ok: false, message: `Room code "${code}" already exists. Choose another code.` }
  }

  const newRoom: ConferenceRoom = {
    id: `room_${Date.now()}`,
    code,
    name,
    location,
    active: true,
    allowQuizzes: allowQuizzes || (!allowCaseStudies && !allowDesignReview),
    allowCaseStudies,
    allowDesignReview,
    createdAt: new Date().toISOString(),
  }

  rooms.unshift(newRoom)
  writeJson(DEV_ROOMS_FILE, rooms)

  return {
    ok: true,
    message: `Conference room "${name}" (${code}) created!`,
    room: {
      ...newRoom,
      participantCount: 0,
      quizCount: 0,
      designReviewCount: 0,
    },
  }
}

export async function toggleRoomFieldAction(
  roomCode: string,
  field: 'active' | 'allowQuizzes' | 'allowCaseStudies' | 'allowDesignReview',
  value: boolean,
): Promise<{ ok: boolean; message: string; room?: ConferenceRoom }> {
  const admin = await getAdminUser()
  if (!admin) {
    return { ok: false, message: 'Unauthorized.' }
  }

  const rooms = readJson<ConferenceRoom>(DEV_ROOMS_FILE)
  const idx = rooms.findIndex((r) => r.code === roomCode)
  if (idx === -1) {
    return { ok: false, message: 'Room not found.' }
  }

  rooms[idx] = { ...rooms[idx], [field]: value }
  writeJson(DEV_ROOMS_FILE, rooms)

  return { ok: true, message: 'Room permissions updated.', room: rooms[idx] }
}

export async function getRoomSubmissionsAction(roomCode: string): Promise<RoomSubmissionRecord[]> {
  const admin = await getAdminUser()
  if (!admin) return []
  const submissions = readJson<RoomSubmissionRecord>(DEV_ROOM_SUBMISSIONS_FILE)
  return submissions.filter((s) => s.roomCode === roomCode)
}

export async function clearRoomDataAction(roomCode: string): Promise<{
  ok: boolean
  message: string
  deletedCount: number
}> {
  const admin = await getAdminUser()
  if (!admin) {
    return { ok: false, message: 'Unauthorized.', deletedCount: 0 }
  }

  const submissions = readJson<RoomSubmissionRecord>(DEV_ROOM_SUBMISSIONS_FILE)
  const remaining = submissions.filter((s) => s.roomCode !== roomCode)
  const deletedCount = submissions.length - remaining.length
  writeJson(DEV_ROOM_SUBMISSIONS_FILE, remaining)

  return {
    ok: true,
    message: `Cleared ${deletedCount} local student records for room ${roomCode}.`,
    deletedCount,
  }
}

export async function deleteRoomAction(roomCode: string): Promise<{
  ok: boolean
  message: string
}> {
  const admin = await getAdminUser()
  if (!admin) {
    return { ok: false, message: 'Unauthorized.' }
  }

  const rooms = readJson<ConferenceRoom>(DEV_ROOMS_FILE)
  const remainingRooms = rooms.filter((r) => r.code !== roomCode)
  writeJson(DEV_ROOMS_FILE, remainingRooms)

  const submissions = readJson<RoomSubmissionRecord>(DEV_ROOM_SUBMISSIONS_FILE)
  const remainingSubs = submissions.filter((s) => s.roomCode !== roomCode)
  writeJson(DEV_ROOM_SUBMISSIONS_FILE, remainingSubs)

  return {
    ok: true,
    message: `Deleted room ${roomCode} and all associated local student data.`,
  }
}

// --- PUBLIC / LOCAL STUDENT ACTIONS ---

export async function getActivePublicRoomsListAction(): Promise<ConferenceRoom[]> {
  const rooms = readJson<ConferenceRoom>(DEV_ROOMS_FILE)
  return rooms.filter((r) => r.active)
}

export async function getPublicRoomAction(code: string): Promise<{
  ok: boolean
  room?: ConferenceRoom
  quizzes?: QuizQuestionItem[]
  cases?: CaseItem[]
  error?: string
}> {
  const normalized = normalizeCode(code)
  if (!normalized) {
    return { ok: false, error: 'Please enter a valid room code.' }
  }

  const rooms = readJson<ConferenceRoom>(DEV_ROOMS_FILE)
  const room = rooms.find((r) => r.code === normalized)
  if (!room) {
    return { ok: false, error: `No conference room found with code "${normalized}".` }
  }

  if (!room.active) {
    return { ok: false, error: `Room "${room.name}" (${room.code}) is currently closed by the instructor.` }
  }

  const customQuizzes = readJson<QuizQuestionItem>(DEV_QUIZZES_FILE)
  const allQuizzes = [...customQuizzes, ...quizQuestions]

  const customCases = readJson<CaseItem>(DEV_CASES_FILE)
  const allCases = [...customCases, ...curriculumCases]

  return {
    ok: true,
    room,
    quizzes: room.allowQuizzes ? allQuizzes : [],
    cases: room.allowCaseStudies ? allCases : [],
  }
}

export async function joinLocalRoomAction(
  roomCode: string,
  studentName: string,
  studentEmail?: string,
): Promise<{ ok: boolean; message: string }> {
  const normalized = normalizeCode(roomCode)
  const cleanName = studentName.trim()
  if (!cleanName) {
    return { ok: false, message: 'Please enter your name to join the room.' }
  }

  const rooms = readJson<ConferenceRoom>(DEV_ROOMS_FILE)
  const room = rooms.find((r) => r.code === normalized && r.active)
  if (!room) {
    return { ok: false, message: 'Room is not active or does not exist.' }
  }

  const submissions = readJson<RoomSubmissionRecord>(DEV_ROOM_SUBMISSIONS_FILE)
  submissions.unshift({
    id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    roomCode: normalized,
    studentName: cleanName,
    studentEmail: studentEmail?.trim() || undefined,
    type: 'joined',
    createdAt: new Date().toISOString(),
  })
  writeJson(DEV_ROOM_SUBMISSIONS_FILE, submissions)

  return { ok: true, message: `Joined ${room.name}` }
}

export async function submitRoomQuizAction(
  roomCode: string,
  studentName: string,
  studentEmail: string | undefined,
  answers: number[],
): Promise<{
  ok: boolean
  score: number
  correctCount: number
  totalQuestions: number
  passed: boolean
  error?: string
}> {
  const normalized = normalizeCode(roomCode)
  const rooms = readJson<ConferenceRoom>(DEV_ROOMS_FILE)
  const room = rooms.find((r) => r.code === normalized && r.active)
  if (!room || !room.allowQuizzes) {
    return {
      ok: false,
      score: 0,
      correctCount: 0,
      totalQuestions: 0,
      passed: false,
      error: 'Quizzes are not enabled or room is closed.',
    }
  }

  const customQuizzes = readJson<QuizQuestionItem>(DEV_QUIZZES_FILE)
  const activeQuestions = [...customQuizzes, ...quizQuestions]

  let correctCount = 0
  activeQuestions.forEach((q, idx) => {
    if (answers[idx] === q.correct) correctCount++
  })

  const totalQuestions = activeQuestions.length || 1
  const score = Math.round((correctCount / totalQuestions) * 100)
  const passed = score >= 75

  const submissions = readJson<RoomSubmissionRecord>(DEV_ROOM_SUBMISSIONS_FILE)
  submissions.unshift({
    id: `quiz_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    roomCode: normalized,
    studentName: studentName.trim() || 'Guest Learner',
    studentEmail: studentEmail?.trim() || undefined,
    type: 'quiz',
    quizScore: score,
    correctCount,
    totalQuestions,
    passed,
    createdAt: new Date().toISOString(),
  })
  writeJson(DEV_ROOM_SUBMISSIONS_FILE, submissions)

  return { ok: true, score, correctCount, totalQuestions, passed }
}

export async function submitRoomDesignReviewAction(
  roomCode: string,
  studentName: string,
  studentEmail: string | undefined,
  selectedPatterns: string[],
  designNotes: string,
): Promise<{ ok: boolean; score: number; message: string }> {
  const normalized = normalizeCode(roomCode)
  const rooms = readJson<ConferenceRoom>(DEV_ROOMS_FILE)
  const room = rooms.find((r) => r.code === normalized && r.active)
  if (!room || !room.allowDesignReview) {
    return { ok: false, score: 0, message: 'Design Review is not enabled or room is closed.' }
  }

  const patternPoints = Math.min(60, selectedPatterns.length * 12)
  const notesPoints = designNotes.trim().length >= 40 ? 35 : designNotes.trim().length >= 10 ? 20 : 10
  const score = Math.min(100, patternPoints + notesPoints + 5)

  const submissions = readJson<RoomSubmissionRecord>(DEV_ROOM_SUBMISSIONS_FILE)
  submissions.unshift({
    id: `dr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    roomCode: normalized,
    studentName: studentName.trim() || 'Guest Learner',
    studentEmail: studentEmail?.trim() || undefined,
    type: 'design_review',
    selectedPatterns,
    designNotes: designNotes.trim(),
    designScore: score,
    createdAt: new Date().toISOString(),
  })
  writeJson(DEV_ROOM_SUBMISSIONS_FILE, submissions)

  return {
    ok: true,
    score,
    message: 'Architecture design review submitted to instructor room telemetry!',
  }
}
