import { Volume2 } from 'lucide-react'
import type { Language } from '../types'
import { speakText } from '../utils/speech'

export function VoiceButton({
  textHi,
  textEn,
  lang,
  variant = 'light',
  className = '',
}: {
  textHi: string
  textEn?: string
  lang: Language
  variant?: 'light' | 'dark' | 'orange' | 'green'
  className?: string
}) {
  const styles = {
    light: 'bg-white text-[#111827] border-[#E5E7EB] hover:bg-gray-50',
    dark: 'bg-[#1E293B] text-white border-[#1E293B] hover:bg-slate-800',
    orange: 'bg-white text-[#EA580C] border-[#FED7AA] hover:bg-[#FFF7ED]',
    green: 'bg-white text-[#059669] border-[#A7F3D0] hover:bg-[#ECFDF5]',
  }[variant]

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    speakText(lang === 'hi' ? textHi : textEn || textHi, lang)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex min-h-[44px] items-center gap-2 rounded-2xl border px-3.5 py-2 text-sm font-bold shadow-sm transition active:scale-95 ${styles} ${className}`}
      aria-label={lang === 'hi' ? 'आवाज़ में सुनें' : 'Listen'}
    >
      <Volume2 className="size-5 shrink-0" strokeWidth={2.5} />
      <span>{lang === 'hi' ? 'सुनिए' : 'Listen'}</span>
    </button>
  )
}
