import Link from 'next/link'
import { getPublicRoomAction } from '@/backend/actions/room-actions'
import { LocalRoomView } from '@/frontend/components/LocalRoomView'

export const dynamic = 'force-dynamic'

export default async function RoomDetailPage({
  params,
}: {
  params: Promise<{ code: string }>
}) {
  const { code } = await params
  const data = await getPublicRoomAction(code)

  if (!data.ok || !data.room) {
    return (
      <div className="min-h-screen bg-[#040c17] text-slate-100 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-rose-500/20 bg-[#071322] p-8 text-center shadow-2xl">
          <span className="inline-block rounded-full bg-rose-500/10 border border-rose-400/20 px-3 py-1 text-xs font-bold text-rose-300">
            ROOM UNAVAILABLE
          </span>
          <h1 className="mt-4 text-xl font-bold text-white">Cannot Enter Room</h1>
          <p className="mt-2 text-xs text-slate-400 leading-relaxed">
            {data.error || 'This conference lab room is closed or does not exist.'}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/room"
              className="rounded-xl bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              Try Another Code
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
            >
              Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <LocalRoomView
      room={data.room}
      quizzes={data.quizzes || []}
      cases={data.cases || []}
    />
  )
}
