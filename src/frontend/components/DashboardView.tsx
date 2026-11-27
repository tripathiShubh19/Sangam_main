import Link from 'next/link'
import { PageFrame } from '@frontend/layouts/PageFrame'
import { Icon } from '@frontend/components/icons'
import { featureLinks } from '@frontend/data/curriculum'

export function DashboardView() {
  return (
    <PageFrame title="Dashboard" eyebrow="Your learning workspace">
      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href="/room"
          className="group card flex min-h-36 flex-col justify-between border-emerald-400/30 bg-emerald-400/5 p-6 md:col-span-2"
        >
          <div className="flex items-start justify-between">
            <span className="rounded-full border border-emerald-400/30 bg-emerald-400/15 px-3 py-1 text-xs font-bold text-emerald-300">
              CONFERENCE &amp; WORKSHOP LABS
            </span>
            <Icon
              name="arrow"
              className="size-5 text-emerald-400 transition group-hover:translate-x-1"
            />
          </div>
          <div className="mt-4">
            <h2 className="text-lg font-semibold text-white">Join a Local Lab / Conference Room</h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-400">
              Have a room code from an instructor or speaker? Enter the room to access live quizzes, case studies, and design review labs.
            </p>
          </div>
        </Link>
        {featureLinks.map((f, index) => (
          <Link
            href={f.href}
            key={f.title}
            className={`group card flex min-h-44 flex-col justify-between p-6 ${index === 4 ? 'md:col-span-2' : ''}`}
          >
            <div className="flex items-start justify-between">
              <span className="grid size-11 place-items-center rounded-xl border border-white/8 bg-white/[.04] text-emerald-300">
                <Icon name={f.icon} className="size-5" />
              </span>
              <Icon
                name="arrow"
                className="size-5 text-slate-600 transition group-hover:translate-x-1 group-hover:text-emerald-300"
              />
            </div>
            <div>
              <h2 className="text-lg font-semibold">{f.title}</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">{f.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </PageFrame>
  )
}
