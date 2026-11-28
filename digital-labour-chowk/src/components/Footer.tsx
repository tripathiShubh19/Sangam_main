import { PhoneCall, MessageCircle, HardHat } from 'lucide-react'
import type { LabourSubView, Language, VerticalMode } from '../types'

export function Footer({
  lang,
  setVertical,
  setLabourView,
}: {
  lang: Language
  setVertical: (v: VerticalMode) => void
  setLabourView: (v: LabourSubView) => void
}) {
  return (
    <footer className="mt-12 border-t-4 border-[#E5E7EB] bg-[#1E293B] px-4 py-8 text-white">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-[#EA580C]">
              <HardHat className="size-7 text-white" strokeWidth={2.3} />
            </span>
            <div>
              <h3 className="text-lg font-extrabold">Digital Labour Chowk (KaamSetu)</h3>
              <p className="text-sm text-slate-300">
                {lang === 'hi'
                  ? 'मदद के लिए सीधे कॉल या व्हाट्सएप करें'
                  : 'Need help? Call or WhatsApp our support team'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href="tel:18001234567"
              className="inline-flex min-h-[56px] items-center justify-center gap-2.5 rounded-2xl bg-[#059669] px-6 py-3 text-base font-extrabold text-white shadow-md transition hover:bg-emerald-700 active:scale-95"
            >
              <PhoneCall className="size-5" strokeWidth={2.5} />
              <span>{lang === 'hi' ? 'हेल्पलाइन: 1800-123-4567' : 'Helpline: 1800-123-4567'}</span>
            </a>
            <a
              href="https://wa.me/919811000000"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[56px] items-center justify-center gap-2.5 rounded-2xl border-2 border-emerald-400 bg-emerald-950 px-6 py-3 text-base font-extrabold text-emerald-200 transition hover:bg-emerald-900 active:scale-95"
            >
              <MessageCircle className="size-5" strokeWidth={2.5} />
              <span>{lang === 'hi' ? 'WhatsApp मदद' : 'WhatsApp Support'}</span>
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-700 pt-5 text-sm text-slate-400">
          <div className="flex flex-wrap gap-4 font-semibold">
            <button
              type="button"
              onClick={() => {
                setVertical('labour')
                setLabourView('home')
              }}
              className="hover:text-white"
            >
              {lang === 'hi' ? 'मुख्य चौक' : 'Main Chowk'}
            </button>
            <button
              type="button"
              onClick={() => {
                setVertical('labour')
                setLabourView('hirer')
              }}
              className="hover:text-orange-400"
            >
              {lang === 'hi' ? 'लेबर ढूँढें' : 'Hire Labour'}
            </button>
            <button
              type="button"
              onClick={() => setVertical('material')}
              className="hover:text-emerald-400"
            >
              {lang === 'hi' ? 'बिल्डिंग मटेरियल' : 'Material Store'}
            </button>
            <button
              type="button"
              onClick={() => setVertical('admin')}
              className="hover:text-sky-400"
            >
              {lang === 'hi' ? 'टीम CRM' : 'Admin CRM'}
            </button>
          </div>
          <span>© 2026 KaamSetu • Digital Labour Chowk</span>
        </div>
      </div>
    </footer>
  )
}
