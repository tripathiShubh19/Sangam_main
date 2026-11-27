'use server'

import fs from 'fs'
import path from 'path'
import { revalidatePath } from 'next/cache'
import { getAdminUser } from '../auth/admin-auth'
import { getDevUsers } from '@/backend/auth/dev-auth'
import { getDevWatchProgress, type WatchProgressItem } from '@/backend/actions/video-actions'
import { getDevQuizAttempts, type DevQuizAttemptRecord } from '@/backend/actions/quiz-actions'
import { curriculumClasses, quizQuestions, curriculumCases } from '@/frontend/data/curriculum'
import type { ClassItem, QuizQuestionItem, CaseItem } from '@/frontend/types'

const DEV_CLASSES_FILE = path.resolve(process.cwd(), 'scratch/dev-classes.json')
const DEV_QUIZZES_FILE = path.resolve(process.cwd(), 'scratch/dev-quizzes.json')
const DEV_CASES_FILE = path.resolve(process.cwd(), 'scratch/dev-case-studies.json')

// --- Helper Functions for File Persistence ---
function readJsonFile<T>(filePath: string): T[] {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'))
    }
  } catch {}
  return []
}

function writeJsonFile<T>(filePath: string, data: T[]): void {
  try {
    const dir = path.dirname(filePath)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2))
  } catch (err) {
    console.error(`[admin-management] Failed to write ${filePath}:`, err)
  }
}

// --- CLASSES / VIDEOS ---
export async function getAdminClassesAction(): Promise<ClassItem[]> {
  const customClasses = readJsonFile<ClassItem>(DEV_CLASSES_FILE)
  return [...customClasses, ...curriculumClasses]
}

export async function createAdminClassAction(formData: FormData): Promise<{ ok: boolean; message: string; classItem?: ClassItem }> {
  const admin = await getAdminUser()
  if (!admin) {
    return { ok: false, message: 'Unauthorized. Administrator authentication required.' }
  }

  const title = String(formData.get('title') || '').trim()
  const instructor = String(formData.get('instructor') || 'Security Staff').trim()
  const duration = String(formData.get('duration') || '45 min').trim()
  const image = String(formData.get('image') || '').trim() ||
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=82'
  const description = String(formData.get('description') || '').trim()

  if (!title) {
    return { ok: false, message: 'Class title is required.' }
  }

  const newClass: ClassItem = {
    title,
    instructor,
    duration,
    date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    watched: false,
    image,
    description: description || 'New recorded architectural lecture published by administrator.',
  }

  const customClasses = readJsonFile<ClassItem>(DEV_CLASSES_FILE)
  customClasses.unshift(newClass)
  writeJsonFile(DEV_CLASSES_FILE, customClasses)

  return { ok: true, message: 'New lecture video published successfully!', classItem: newClass }
}

// --- CASE STUDIES ---
export async function getAdminCaseStudiesAction(): Promise<CaseItem[]> {
  const customCases = readJsonFile<CaseItem>(DEV_CASES_FILE)
  return [...customCases, ...curriculumCases]
}

export async function createAdminCaseStudyAction(formData: FormData): Promise<{ ok: boolean; message: string; caseItem?: CaseItem }> {
  const admin = await getAdminUser()
  if (!admin) {
    return { ok: false, message: 'Unauthorized. Administrator authentication required.' }
  }

  const title = String(formData.get('title') || '').trim()
  const category = String(formData.get('category') || 'Solution Architecture').trim()
  const difficulty = (formData.get('difficulty') || 'Intermediate') as 'Intermediate' | 'Advanced'
  const mode = String(formData.get('mode') || 'Design from scratch').trim()
  const description = String(formData.get('description') || '').trim()

  if (!title) {
    return { ok: false, message: 'Case study title is required.' }
  }

  const newCase: CaseItem = {
    title,
    category,
    difficulty,
    mode,
    href: '/case-studies/secure-customer-portal',
    description: description || 'New enterprise architecture scenario added by administrator.',
  }

  const customCases = readJsonFile<CaseItem>(DEV_CASES_FILE)
  customCases.unshift(newCase)
  writeJsonFile(DEV_CASES_FILE, customCases)

  return { ok: true, message: 'New Case Study scenario created successfully!', caseItem: newCase }
}

// --- QUIZZES ---
export async function getAdminQuizzesAction(): Promise<QuizQuestionItem[]> {
  const customQuizzes = readJsonFile<QuizQuestionItem>(DEV_QUIZZES_FILE)
  return [...customQuizzes, ...quizQuestions]
}

export async function createAdminQuizQuestionAction(formData: FormData): Promise<{ ok: boolean; message: string; question?: QuizQuestionItem }> {
  const admin = await getAdminUser()
  if (!admin) {
    return { ok: false, message: 'Unauthorized. Administrator authentication required.' }
  }

  const q = String(formData.get('question') || '').trim()
  const optA = String(formData.get('optionA') || '').trim()
  const optB = String(formData.get('optionB') || '').trim()
  const optC = String(formData.get('optionC') || '').trim()
  const optD = String(formData.get('optionD') || '').trim()
  const correct = parseInt(String(formData.get('correct') || '0'), 10)

  if (!q) return { ok: false, message: 'Question prompt is required.' }
  if (!optA || !optB) return { ok: false, message: 'At least Option A and Option B are required.' }

  const options = [optA, optB, optC, optD].filter(Boolean)
  const validCorrect = Math.max(0, Math.min(options.length - 1, isNaN(correct) ? 0 : correct))

  const newQuestion: QuizQuestionItem = {
    q,
    options,
    correct: validCorrect,
  }

  const customQuizzes = readJsonFile<QuizQuestionItem>(DEV_QUIZZES_FILE)
  customQuizzes.unshift(newQuestion)
  writeJsonFile(DEV_QUIZZES_FILE, customQuizzes)

  return { ok: true, message: 'New quiz question added successfully!', question: newQuestion }
}

export async function bulkCreateAdminQuizQuestionsAction(
  questions: QuizQuestionItem[]
): Promise<{ ok: boolean; message: string; count: number; addedQuestions: QuizQuestionItem[] }> {
  const admin = await getAdminUser()
  if (!admin) {
    return { ok: false, message: 'Unauthorized. Administrator authentication required.', count: 0, addedQuestions: [] }
  }

  if (!Array.isArray(questions) || questions.length === 0) {
    return { ok: false, message: 'No valid questions provided.', count: 0, addedQuestions: [] }
  }

  const validQuestions: QuizQuestionItem[] = questions
    .filter((item) => item && typeof item.q === 'string' && item.q.trim() && Array.isArray(item.options) && item.options.length >= 2)
    .map((item) => {
      const options = item.options.map(String).map((s) => s.trim()).filter(Boolean)
      const correct = typeof item.correct === 'number' ? Math.max(0, Math.min(options.length - 1, item.correct)) : 0
      return {
        q: item.q.trim(),
        options,
        correct,
      }
    })

  if (validQuestions.length === 0) {
    return {
      ok: false,
      message: 'None of the submitted items were valid questions (must have question text and at least 2 options).',
      count: 0,
      addedQuestions: [],
    }
  }

  const customQuizzes = readJsonFile<QuizQuestionItem>(DEV_QUIZZES_FILE)
  customQuizzes.unshift(...validQuestions)
  writeJsonFile(DEV_QUIZZES_FILE, customQuizzes)

  return {
    ok: true,
    message: `Successfully imported ${validQuestions.length} quiz questions!`,
    count: validQuestions.length,
    addedQuestions: validQuestions,
  }
}

// --- TELEMETRY READERS FOR ADMIN ---
export async function getAdminLearnersListAction() {
  const devUsers = getDevUsers()
  return devUsers.map((u) => ({
    id: u.id,
    name: u.name || 'Learner',
    email: u.email,
    role: u.role,
    createdAt: u.createdAt,
    termsAcceptedAt: u.termsAcceptedAt,
  }))
}

export async function getAdminWatchProgressListAction(): Promise<WatchProgressItem[]> {
  return await getDevWatchProgress()
}

export async function getAdminQuizAttemptsListAction(): Promise<DevQuizAttemptRecord[]> {
  return await getDevQuizAttempts()
}
