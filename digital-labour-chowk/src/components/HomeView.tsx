import { Building2, HardHat, ArrowRight, Wrench, CheckCircle2 } from 'lucide-react'
import { SKILLS } from '../data/mockData'
import type { LabourSubView, Language, SkillId } from '../types'
import { SkillIcon } from './SkillIcon'
import { VoiceButton } from './VoiceButton'

export function HomeView({
  lang,
  onNavigate,
  onSelectSkill,
}: {
  lang: Language
  onNavigate: (view: LabourSubView | 'admin') => void
  onSelectSkill: (skill: SkillId) => void
}) {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:py-8">
      {/* Hero Banner */}
      <section className="rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-1 text-xs font-extrabold text-[#059669]">
              <CheckCircle2 className="size-4" strokeWidth={2.5} />
              {lang === 'hi' ? '0% कमीशन • सीधा संपर्क' : '0% Commission • Direct Contact'}
            </span>
            <h1 className="text-3xl font-black tracking-tight text-[#111827] sm:text-4xl">
              {lang === 'hi'
                ? 'सीधा काम, सीधी हायरिंग — बिना कमीशन'
                : 'Seedha Kaam, Seedhi Hiring — Zero Commission'}
            </h1>
            <p className="text-sm font-semibold text-[#4B5563] sm:text-base">
              {lang === 'hi'
                ? 'अपने पास के मिस्त्री, मज़दूर, पेंटर और प्लंबर से सीधे बात करें।'
                : 'Connect directly with verified local masons, helpers, painters & plumbers.'}
            </p>
          </div>
          <VoiceButton
            lang={lang}
            variant="dark"
            textHi="डिजिटल लेबर चौक कामसेतु में आपका स्वागत है। यहाँ बिना किसी कमीशन के सीधा काम मिलता है और आप सीधे लेबर बुला सकते हैं।"
            textEn="Welcome to Digital Labour Chowk KaamSetu. Hire workers directly or find daily jobs near you with zero commission."
            className="self-start sm:self-center shrink-0"
          />
        </div>
      </section>

      {/* Two Massive Split Visual Doorways */}
      <section className="grid gap-5 md:grid-cols-2">
        {/* Card 1: Hirer Mode (Cream #FFF7ED + #FED7AA border + Terracotta Saffron #EA580C CTA) */}
        <div
          onClick={() => onNavigate('hirer')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('hirer')}
          className="group flex cursor-pointer flex-col justify-between rounded-3xl border-2 border-[#FED7AA] bg-[#FFF7ED] p-6 shadow-sm transition hover:border-[#EA580C] hover:shadow-md active:scale-[0.99] sm:p-8"
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex size-20 items-center justify-center rounded-3xl bg-[#EA580C] text-white shadow-md">
                <Building2 className="size-11" strokeWidth={2.2} />
              </div>
              <VoiceButton
                lang={lang}
                variant="orange"
                textHi="अगर आपको घर या साइट के लिए मिस्त्री, मज़दूर या प्लंबर चाहिए, तो इस नारंगी बटन को दबाएँ।"
                textEn="Tap this orange card if you want to hire masons, helpers, or plumbers."
              />
            </div>

            <div className="mt-6">
              <span className="inline-block rounded-full border border-[#FED7AA] bg-white px-3.5 py-1 text-xs font-extrabold tracking-wide text-[#EA580C]">
                {lang === 'hi'
                  ? 'मिस्त्री, हेल्पर, प्लंबर तुरंत बुलाएँ'
                  : 'Hire Mistri, Helper, Plumber Fast'}
              </span>
              <h2 className="mt-3 text-3xl font-black leading-tight text-[#111827] sm:text-4xl">
                {lang === 'hi' ? 'मुझे लेबर चाहिए' : 'Hire Labour'}
              </h2>
              <p className="mt-1 text-base font-bold text-[#4B5563]">
                {lang === 'hi' ? '(Hire Labour • लेबर ढूँढें)' : '(मुझे लेबर चाहिए)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onNavigate('hirer')
            }}
            className="mt-7 flex min-h-[64px] w-full items-center justify-between rounded-2xl bg-[#EA580C] px-6 text-lg font-black text-white shadow-md transition group-hover:bg-orange-700"
          >
            <span>{lang === 'hi' ? 'लेबर देखें और कॉल करें' : 'Find & Call Workers'}</span>
            <ArrowRight className="size-7" strokeWidth={3} />
          </button>
        </div>

        {/* Card 2: Worker Mode (Mint #ECFDF5 + #A7F3D0 border + Fresh Emerald #059669 CTA) */}
        <div
          onClick={() => onNavigate('worker')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onNavigate('worker')}
          className="group flex cursor-pointer flex-col justify-between rounded-3xl border-2 border-[#A7F3D0] bg-[#ECFDF5] p-6 shadow-sm transition hover:border-[#059669] hover:shadow-md active:scale-[0.99] sm:p-8"
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="relative flex size-20 items-center justify-center rounded-3xl bg-[#059669] text-white shadow-md">
                <HardHat className="size-11 text-white" strokeWidth={2.2} />
                <Wrench className="absolute bottom-2 right-2 size-5 text-emerald-100" strokeWidth={2.5} />
              </div>
              <VoiceButton
                lang={lang}
                variant="green"
                textHi="अगर आप काम ढूँढ रहे हैं और आज काम के लिए तैयार हैं, तो इस हरे बटन को दबाएँ।"
                textEn="Tap this green card if you are looking for work today in your area."
              />
            </div>

            <div className="mt-6">
              <span className="inline-block rounded-full border border-[#A7F3D0] bg-white px-3.5 py-1 text-xs font-extrabold tracking-wide text-[#059669]">
                {lang === 'hi'
                  ? 'अपने एरिया में आज ही काम पाएँ'
                  : 'Get Daily Jobs in Your Area Today'}
              </span>
              <h2 className="mt-3 text-3xl font-black leading-tight text-[#111827] sm:text-4xl">
                {lang === 'hi' ? 'मुझे काम चाहिए' : 'Find Job'}
              </h2>
              <p className="mt-1 text-base font-bold text-[#4B5563]">
                {lang === 'hi' ? '(Find Job • काम ढूँढें)' : '(मुझे काम चाहिए)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onNavigate('worker')
            }}
            className="mt-7 flex min-h-[64px] w-full items-center justify-between rounded-2xl bg-[#059669] px-6 text-lg font-black text-white shadow-md transition group-hover:bg-emerald-700"
          >
            <span>{lang === 'hi' ? 'काम देखें और हाज़िरी लगाएँ' : 'Set Available & View Jobs'}</span>
            <ArrowRight className="size-7" strokeWidth={3} />
          </button>
        </div>
      </section>

      {/* Visual Skill Grid (6 Big Picture Tiles) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black text-[#111827]">
              {lang === 'hi' ? 'काम के हिसाब से चुनें' : 'Choose by Skill / Trade'}
            </h2>
            <p className="text-sm font-semibold text-[#4B5563]">
              {lang === 'hi'
                ? 'किसी भी फोटो पर टैप करें और तुरंत वर्कर देखें'
                : 'Tap any tile to see available workers immediately'}
            </p>
          </div>
          <VoiceButton
            lang={lang}
            variant="light"
            textHi="राजमिस्त्री, मज़दूर, पेंटर, प्लंबर, इलेक्ट्रीशियन या कारपेंटर चुनने के लिए नीचे दिए गए बड़े कार्ड दबाएँ।"
            textEn="Tap any skill tile below to filter workers by trade."
          />
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {SKILLS.map((skill) => (
            <button
              key={skill.id}
              type="button"
              onClick={() => onSelectSkill(skill.id)}
              className="flex min-h-[156px] flex-col items-center justify-between rounded-2xl border border-[#E5E7EB] bg-white p-4 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-[#EA580C] hover:shadow-md active:scale-95"
            >
              <span
                className={`grid size-16 place-items-center rounded-2xl ${skill.colorBg} ${skill.colorText}`}
              >
                <SkillIcon skill={skill.id} className="size-9" />
              </span>

              <div className="mt-3">
                <div className="text-base font-black text-[#111827]">{skill.nameHi}</div>
                <div className="text-xs font-bold text-[#4B5563]">{skill.nameEn}</div>
              </div>

              <span className="mt-2 inline-block rounded-xl bg-[#111827] px-3 py-1 text-xs font-extrabold text-white">
                ₹{skill.startingRate}/{lang === 'hi' ? 'दिन' : 'day'}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
