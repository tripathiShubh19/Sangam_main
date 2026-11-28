import {
  HardHat,
  Handshake,
  Languages,
  Home,
  Briefcase,
  Users,
  ShieldCheck,
  Boxes,
} from 'lucide-react'
import type { LabourSubView, Language, VerticalMode } from '../types'

export function Header({
  vertical,
  setVertical,
  labourView,
  setLabourView,
  lang,
  setLang,
}: {
  vertical: VerticalMode
  setVertical: (v: VerticalMode) => void
  labourView: LabourSubView
  setLabourView: (v: LabourSubView) => void
  lang: Language
  setLang: (l: Language) => void
}) {
  const labourNavItems: Array<{
    id: LabourSubView
    labelHi: string
    labelEn: string
    icon: React.ReactNode
    activeClass: string
  }> = [
    {
      id: 'home',
      labelHi: 'मुख्य चौक',
      labelEn: 'Main Chowk',
      icon: <Home className="size-4" strokeWidth={2.5} />,
      activeClass: 'bg-white text-[#111827]',
    },
    {
      id: 'hirer',
      labelHi: 'लेबर ढूँढें (Hirer)',
      labelEn: 'Find Labour',
      icon: <Users className="size-4" strokeWidth={2.5} />,
      activeClass: 'bg-[#EA580C] text-white',
    },
    {
      id: 'worker',
      labelHi: 'काम ढूँढें (Worker)',
      labelEn: 'Worker Mode',
      icon: <Briefcase className="size-4" strokeWidth={2.5} />,
      activeClass: 'bg-[#059669] text-white',
    },
  ]

  return (
    <header className="sticky top-0 z-40 border-b-4 border-[#EA580C] bg-[#1E293B] text-white shadow-lg">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        {/* Logo */}
        <button
          type="button"
          onClick={() => {
            setVertical('labour')
            setLabourView('home')
          }}
          className="flex min-h-[56px] items-center gap-3 rounded-2xl px-1 text-left transition hover:bg-white/10"
        >
          <span className="relative grid size-12 place-items-center rounded-2xl bg-[#EA580C] text-white shadow-md">
            <HardHat className="size-7" strokeWidth={2.4} />
            <span className="absolute -bottom-1 -right-1 grid size-6 place-items-center rounded-full bg-[#059669] ring-2 ring-[#1E293B]">
              <Handshake className="size-3.5 text-white" strokeWidth={2.5} />
            </span>
          </span>
          <div>
            <div className="text-lg font-extrabold leading-tight tracking-tight text-white">
              Digital Labour Chowk
            </div>
            <div className="text-xs font-semibold text-orange-300">
              {lang === 'hi'
                ? 'कामसेतु • लेबर + खुला मटेरियल बाज़ार'
                : 'KaamSetu • Labour + P2P Material Rates'}
            </div>
          </div>
        </button>

        {/* Prominent 2-Button Dual-Vertical Pill Switcher */}
        <div className="order-3 flex w-full items-center gap-2 rounded-2xl bg-slate-900/90 p-1.5 lg:order-2 lg:w-auto">
          <button
            type="button"
            onClick={() => setVertical('labour')}
            className={`flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-black transition active:scale-95 lg:flex-initial ${
              vertical === 'labour'
                ? 'bg-[#EA580C] text-white shadow-md'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <HardHat className="size-4 shrink-0" strokeWidth={2.5} />
            <span>{lang === 'hi' ? '👷 लेबर बुलाएँ' : '👷 Hire Labour Online'}</span>
          </button>

          <button
            type="button"
            onClick={() => setVertical('material')}
            className={`flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl px-4 text-sm font-black transition active:scale-95 lg:flex-initial ${
              vertical === 'material'
                ? 'bg-[#059669] text-white shadow-md'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Boxes className="size-4 shrink-0" strokeWidth={2.5} />
            <span>
              {lang === 'hi' ? '🧱 मटेरियल रेट तुलना' : '🧱 Construction Material (Compare Rates)'}
            </span>
          </button>
        </div>

        {/* Right Controls: Admin CRM + Bilingual Toggle */}
        <div className="order-2 flex items-center gap-2 lg:order-3">
          <button
            type="button"
            onClick={() => setVertical('admin')}
            className={`inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-sm font-bold transition active:scale-95 ${
              vertical === 'admin'
                ? 'border-[#2563EB] bg-[#2563EB] text-white'
                : 'border-slate-600 bg-slate-800 text-slate-200 hover:border-white'
            }`}
          >
            <ShieldCheck className="size-4" strokeWidth={2.5} />
            <span>{lang === 'hi' ? 'CRM' : 'Admin CRM'}</span>
          </button>

          <button
            type="button"
            onClick={() => setLang(lang === 'hi' ? 'en' : 'hi')}
            className="inline-flex min-h-[48px] items-center gap-1.5 rounded-2xl border border-slate-600 bg-slate-800 px-3.5 py-2 text-sm font-bold text-white transition hover:border-white active:scale-95"
          >
            <Languages className="size-4 text-orange-400" strokeWidth={2.4} />
            <span>{lang === 'hi' ? 'हिंदी / EN' : 'EN / हिंदी'}</span>
          </button>
        </div>
      </div>

      {/* Sub-Navigation Bar for Labour Vertical */}
      {vertical === 'labour' && (
        <div className="border-t border-slate-700/70 bg-slate-900/90 px-3 py-2">
          <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto no-scrollbar">
            {labourNavItems.map((item) => {
              const isActive = labourView === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLabourView(item.id)}
                  className={`flex min-h-[44px] shrink-0 flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-1.5 text-sm font-extrabold transition active:scale-95 ${
                    isActive
                      ? `${item.activeClass} shadow-md`
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span>{lang === 'hi' ? item.labelHi : item.labelEn}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </header>
  )
}
