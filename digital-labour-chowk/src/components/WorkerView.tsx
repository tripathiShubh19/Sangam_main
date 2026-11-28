import { useState } from 'react'
import {
  CheckCircle2,
  XCircle,
  Plus,
  Minus,
  MapPin,
  Clock,
  PhoneCall,
  Users,
  Save,
} from 'lucide-react'
import { LOCALITIES, SKILLS, getSkillMeta } from '../data/mockData'
import type { JobPost, Language, SkillId, Worker } from '../types'
import { SkillIcon } from './SkillIcon'
import { VoiceButton } from './VoiceButton'

export function WorkerView({
  lang,
  currentWorker,
  jobs,
  onToggleAvailability,
  onSaveWorkerProfile,
}: {
  lang: Language
  currentWorker: Worker
  jobs: JobPost[]
  onToggleAvailability: (workerId: string, nextVal: boolean) => void
  onSaveWorkerProfile: (updates: Partial<Worker>) => void
}) {
  const [skill, setSkill] = useState<SkillId>(currentWorker.skill)
  const [dailyRate, setDailyRate] = useState<number>(currentWorker.dailyRate)
  const [locality, setLocality] = useState<string>(currentWorker.locality)
  const [phone, setPhone] = useState<string>(currentWorker.phone)
  const [savedMsg, setSavedMsg] = useState<string | null>(null)
  const [appliedJobs, setAppliedJobs] = useState<string[]>([])

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (phone.trim().length < 10) return
    onSaveWorkerProfile({
      skill,
      dailyRate,
      locality,
      phone: phone.trim(),
    })
    setSavedMsg(
      lang === 'hi'
        ? '✅ आपकी प्रोफ़ाइल और रेट सेव हो गए हैं!'
        : '✅ Your profile and daily rate have been saved!',
    )
    setTimeout(() => setSavedMsg(null), 3500)
  }

  const handleApply = (job: JobPost) => {
    if (!appliedJobs.includes(job.id)) {
      setAppliedJobs((prev) => [...prev, job.id])
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-6">
      {/* Giant 80px+ Availability Toggle Card */}
      <section className="rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-xs font-extrabold text-[#059669]">
              {lang === 'hi' ? 'वर्कर मोड • मेरी हाज़िरी' : 'WORKER MODE • MY STATUS'}
            </span>
            <h1 className="mt-1.5 text-xl font-black text-[#111827] sm:text-2xl">
              {lang === 'hi' ? `नमस्ते, ${currentWorker.name}` : `Welcome, ${currentWorker.name}`}
            </h1>
          </div>
          <VoiceButton
            lang={lang}
            variant="green"
            textHi={
              currentWorker.availableToday
                ? 'आपकी आज की हाज़िरी चालू है। आस-पास के ठेकेदार आपको कॉल कर सकते हैं।'
                : 'अभी आप आज छुट्टी पर हैं। काम पाने के लिए इस बड़े बटन को दबाकर चालू करें।'
            }
            textEn={
              currentWorker.availableToday
                ? 'You are marked Available Today. Hirers can call you.'
                : 'You are marked Not Available. Tap the big switch to go online.'
            }
          />
        </div>

        <button
          type="button"
          onClick={() => onToggleAvailability(currentWorker.id, !currentWorker.availableToday)}
          className={`flex min-h-[84px] w-full items-center justify-between gap-4 rounded-2xl border-2 px-6 py-4 text-left shadow-sm transition active:scale-[0.99] ${
            currentWorker.availableToday
              ? 'border-[#059669] bg-[#059669] text-white'
              : 'border-red-200 bg-[#FEF2F2] text-[#DC2626]'
          }`}
        >
          <div className="flex items-center gap-4">
            {currentWorker.availableToday ? (
              <CheckCircle2 className="size-10 shrink-0 text-white" strokeWidth={2.8} />
            ) : (
              <XCircle className="size-10 shrink-0 text-[#DC2626]" strokeWidth={2.8} />
            )}
            <div>
              <div className="text-lg font-black sm:text-2xl">
                {currentWorker.availableToday
                  ? lang === 'hi'
                    ? '✅ हाँ, मैं आज काम के लिए तैयार हूँ'
                    : '✅ Available Today (Ready for Work)'
                  : lang === 'hi'
                    ? '❌ आज छुट्टी पर हूँ (काम नहीं चाहिए)'
                    : '❌ Not Available Today (Offline)'}
              </div>
              <div
                className={`text-xs font-bold sm:text-sm ${
                  currentWorker.availableToday ? 'text-emerald-100' : 'text-[#DC2626]'
                }`}
              >
                {lang === 'hi'
                  ? 'बदलने के लिए इस बड़े बटन पर टैप करें'
                  : 'Tap this big switch to change your status'}
              </div>
            </div>
          </div>

          <span
            className={`shrink-0 rounded-2xl px-4 py-2 text-sm font-black ${
              currentWorker.availableToday
                ? 'bg-white text-[#059669]'
                : 'bg-[#DC2626] text-white'
            }`}
          >
            {currentWorker.availableToday ? 'ON' : 'OFF'}
          </span>
        </button>
      </section>

      {/* 4-Step Visual Quick Registration */}
      <section className="rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
          <div>
            <h2 className="text-xl font-black text-[#111827]">
              {lang === 'hi' ? 'अपनी जानकारी जल्दी बदलें (4 आसान कदम)' : '4-Step Quick Profile Update'}
            </h2>
            <p className="text-xs font-bold text-[#4B5563]">
              {lang === 'hi' ? 'बिना ज़्यादा टाइप किए बटन दबाकर चुनें' : 'No typing needed — tap icons and buttons'}
            </p>
          </div>
          <VoiceButton
            lang={lang}
            variant="light"
            textHi="कदम 1 अपना काम चुनें, कदम 2 अपना रोज़ का रेट सेट करें, कदम 3 अपना इलाका चुनें, और कदम 4 अपना नंबर लिखकर सेव करें।"
            textEn="Step 1 tap your skill, Step 2 set daily rate, Step 3 choose area, Step 4 enter phone and tap Save."
          />
        </div>

        {savedMsg && (
          <div className="mt-4 rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-base font-extrabold text-[#059669]">
            {savedMsg}
          </div>
        )}

        <form onSubmit={handleSave} className="mt-5 space-y-6">
          <div>
            <p className="text-sm font-black text-[#111827]">
              1. {lang === 'hi' ? 'आप क्या काम करते हैं?' : 'Tap Your Skill'}
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {SKILLS.map((s) => {
                const active = skill === s.id
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSkill(s.id)}
                    className={`flex min-h-[82px] flex-col items-center justify-center gap-1.5 rounded-2xl border p-3 text-center transition active:scale-95 ${
                      active
                        ? 'border-[#059669] bg-[#ECFDF5] text-[#059669] shadow-sm'
                        : 'border-[#E5E7EB] bg-[#FAF9F6] text-[#4B5563] hover:border-[#A7F3D0]'
                    }`}
                  >
                    <SkillIcon skill={s.id} className="size-7" />
                    <span className="text-xs font-black">
                      {lang === 'hi' ? s.nameHi : s.nameEn}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] p-4">
              <p className="text-sm font-black text-[#111827]">
                2. {lang === 'hi' ? 'आपका रोज़ का रेट (₹500 - ₹1500)' : 'Set Your Daily Rate'}
              </p>
              <div className="mt-3 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setDailyRate((r) => Math.max(400, r - 50))}
                  className="grid size-14 place-items-center rounded-2xl border border-[#E5E7EB] bg-white text-[#111827] active:scale-95"
                >
                  <Minus className="size-7" strokeWidth={3} />
                </button>
                <div className="text-center">
                  <div className="text-3xl font-black text-[#059669]">₹{dailyRate}</div>
                  <div className="text-xs font-bold text-[#4B5563]">
                    / {lang === 'hi' ? 'दिन' : 'day'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDailyRate((r) => Math.min(1800, r + 50))}
                  className="grid size-14 place-items-center rounded-2xl bg-[#059669] text-white shadow active:scale-95"
                >
                  <Plus className="size-7" strokeWidth={3} />
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] p-4">
              <p className="text-sm font-black text-[#111827]">
                3. {lang === 'hi' ? 'अपना इलाका / चौक चुनें' : 'Select Your Area / Chowk'}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {LOCALITIES.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setLocality(loc)}
                    className={`min-h-[56px] rounded-2xl border px-3 text-sm font-black transition active:scale-95 ${
                      locality === loc
                        ? 'border-[#059669] bg-[#059669] text-white shadow'
                        : 'border-[#E5E7EB] bg-white text-[#111827] hover:border-[#A7F3D0]'
                    }`}
                  >
                    {loc}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="block text-sm font-black text-[#111827]">
                4. {lang === 'hi' ? 'आपका 10 अंकों का मोबाइल नंबर' : 'Your 10-Digit Mobile Number'}
              </label>
              <input
                type="tel"
                required
                minLength={10}
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                className="mt-2 min-h-[56px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-4 text-xl font-black tracking-widest text-[#111827] focus:border-[#059669] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-[#059669] px-8 text-lg font-black text-white shadow-md transition hover:bg-emerald-700 active:scale-95"
            >
              <Save className="size-6" strokeWidth={2.5} />
              <span>{lang === 'hi' ? 'सेव करें (Save Karein)' : 'Save Profile'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Live Nearby Jobs Feed */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black text-[#111827]">
              {lang === 'hi' ? 'आस-पास के ताज़ा काम (Live Jobs)' : 'Live Nearby Jobs'}
            </h2>
            <p className="text-sm font-semibold text-[#4B5563]">
              {lang === 'hi'
                ? 'पसंद के काम पर "काम चाहिए" दबाएँ और सीधे बात करें'
                : 'Tap Apply / Call on any job below'}
            </p>
          </div>
          <span className="rounded-2xl bg-[#1E293B] px-4 py-2 text-sm font-black text-white">
            {jobs.filter((j) => j.status === 'open').length}{' '}
            {lang === 'hi' ? 'काम उपलब्ध' : 'Open Jobs'}
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {jobs
            .filter((j) => j.status === 'open')
            .map((job) => {
              const skillMeta = getSkillMeta(job.skill)
              const applied = appliedJobs.includes(job.id)
              return (
                <article
                  key={job.id}
                  className="flex flex-col justify-between rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-2 rounded-2xl border ${skillMeta.colorBorder} ${skillMeta.colorBg} px-3 py-1.5 text-xs font-black ${skillMeta.colorText}`}
                      >
                        <SkillIcon skill={job.skill} className="size-5" />
                        <span>{lang === 'hi' ? skillMeta.nameHi : skillMeta.nameEn}</span>
                      </span>

                      <VoiceButton
                        lang={lang}
                        variant="light"
                        textHi={`${job.titleHi}. इलाका ${job.locality}, रेट ${job.dailyWage} रुपये प्रति दिन, ${job.durationDays} दिन का काम।`}
                        textEn={`${job.titleEn}. Location ${job.locality}, rate ${job.dailyWage} rupees per day, for ${job.durationDays} days.`}
                        className="px-2.5 py-1.5 text-xs"
                      />
                    </div>

                    <h3 className="mt-3 text-lg font-black leading-snug text-[#111827]">
                      {lang === 'hi' ? job.titleHi : job.titleEn}
                    </h3>

                    <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-3.5">
                      <div>
                        <div className="text-2xl font-black text-[#059669]">
                          ₹{job.dailyWage}
                          <span className="text-sm font-bold text-emerald-800">
                            /{lang === 'hi' ? 'दिन' : 'day'}
                          </span>
                        </div>
                        <div className="text-xs font-bold text-[#111827]">{job.hirerName}</div>
                      </div>

                      <div className="space-y-1 text-right text-xs font-extrabold text-[#4B5563]">
                        <div className="inline-flex items-center gap-1 justify-end">
                          <MapPin className="size-3.5 text-[#EA580C]" />
                          {job.locality}
                        </div>
                        <div className="flex items-center gap-2 justify-end">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-3.5 text-[#4B5563]" />
                            {job.durationDays} {lang === 'hi' ? 'दिन' : 'Days'}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="size-3.5 text-[#4B5563]" />
                            {job.workersNeeded}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleApply(job)}
                      className={`flex min-h-[56px] flex-1 items-center justify-center gap-2 rounded-2xl px-4 text-base font-black shadow-sm transition active:scale-95 ${
                        applied
                          ? 'border border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]'
                          : 'bg-[#059669] text-white hover:bg-emerald-700'
                      }`}
                    >
                      <CheckCircle2 className="size-5" strokeWidth={2.5} />
                      <span>
                        {applied
                          ? lang === 'hi'
                            ? 'आवेदन भेजा गया ✓'
                            : 'Applied ✓'
                          : lang === 'hi'
                            ? 'काम चाहिए (Apply)'
                            : 'Apply Now'}
                      </span>
                    </button>

                    <a
                      href={`tel:${job.hirerPhone}`}
                      className="grid min-h-[56px] w-16 place-items-center rounded-2xl bg-[#1E293B] text-white shadow-sm transition hover:bg-slate-800 active:scale-95"
                      aria-label="Call Hirer"
                    >
                      <PhoneCall className="size-6" strokeWidth={2.5} />
                    </a>
                  </div>
                </article>
              )
            })}
        </div>
      </section>
    </div>
  )
}
