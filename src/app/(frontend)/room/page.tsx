'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  getActivePublicRoomsListAction,
  type ConferenceRoom,
} from '@/backend/actions/room-actions'

export default function JoinRoomPage() {
  const router = useRouter()
  const [code, setCode] = useState('')
  const [activeRooms, setActiveRooms] = useState<ConferenceRoom[]>([])

  useEffect(() => {
    getActivePublicRoomsListAction()
      .then((rooms) => setActiveRooms(rooms))
      .catch(() => {})
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = code.trim().toUpperCase()
    if (!clean) return
    router.push(`/room/${encodeURIComponent(clean)}`)
  }

  return (
    <div className="min-h-screen bg-[#040c17] text-slate-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#071322] p-8 shadow-2xl">
        <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-bold text-emerald-300">
          SANGAM CONFERENCE LABS
        </span>
        <h1 className="mt-4 text-2xl font-bold text-white">Join a Local Workshop / Room</h1>
        <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
          Enter the room code shared by your instructor or speaker to access quizzes, case studies,
          and architecture design labs — no account registration required.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300">Room Code</label>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g. LAB-4821 or BSIDES26"
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base font-mono uppercase tracking-wider text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-400 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-300"
          >
            Join Room →
          </button>
        </form>

        {activeRooms.length > 0 && (
          <div className="mt-7 border-t border-white/10 pt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              Active Rooms Available Now ({activeRooms.length})
            </p>
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {activeRooms.map((room) => (
                <Link
                  key={room.code}
                  href={`/room/${room.code}`}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3.5 transition hover:border-emerald-400/40 hover:bg-emerald-400/5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-emerald-400/15 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                        {room.code}
                      </span>
                      <span className="text-sm font-semibold text-white">{room.name}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {room.location} •{' '}
                      {[
                        room.allowQuizzes && 'Quizzes',
                        room.allowCaseStudies && 'Case Studies',
                        room.allowDesignReview && 'Design Review',
                      ]
                        .filter(Boolean)
                        .join(' + ')}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-emerald-300">Join →</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 border-t border-white/10 pt-4 text-center">
          <Link href="/" className="text-xs text-slate-400 hover:text-white">
            ← Back to SANGAM Home
          </Link>
        </div>
      </div>
    </div>
  )
}
