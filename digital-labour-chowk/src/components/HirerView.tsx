import { useState } from 'react'
import {
  PhoneCall,
  MessageCircle,
  MapPin,
  BadgeCheck,
  Plus,
  Minus,
  X,
  CheckCircle2,
  Briefcase,
} from 'lucide-react'
import { LOCALITIES, SKILLS, getSkillMeta } from '../data/mockData'
import type { JobPost, Language, SkillId, Worker } from '../types'
import { SkillIcon } from './SkillIcon'
import { VoiceButton } from './VoiceButton'

export function HirerView({
  lang,
  workers,
  selectedSkill,
  setSelectedSkill,
  onPostJob,
}: {
  lang: Language
  workers: Worker[]
  selectedSkill: SkillId | 'all'
  setSelectedSkill: (s: SkillId | 'all') => void
  onPostJob: (job: Omit<JobPost, 'id' | 'postedAgoHi' | 'postedAgoEn' | 'status'>) => void
}) {
  const [locality, setLocality] = useState<string>('all')
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(true)
  const [showPostModal, setShowPostModal] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const [jobSkill, setJobSkill] = useState<SkillId>('rajmistri')
  const [workerCount, setWorkerCount] = useState(2)
  const [dailyWage, setDailyWage] = useState(850)
  const [durationDays, setDurationDays] = useState(3)
  const [jobLocality, setJobLocality] = useState<string>(LOCALITIES[0])
  const [hirerName, setHirerName] = useState('')
  const [hirerPhone, setHirerPhone] = useState('')

  const filteredWorkers = workers.filter((w) => {
    if (selectedSkill !== 'all' && w.skill !== selectedSkill) return false
    if (locality !== 'all' && w.locality !== locality) return false
    if (onlyAvailable && !w.availableToday) return false
    return true
  })

  const handleJobSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (hirerPhone.trim().length < 10) return

    const skillMeta = getSkillMeta(jobSkill)
    onPostJob({
      titleHi: `${jobLocality} में ${workerCount} ${skillMeta.nameHi} चाहिए`,
      titleEn: `Need ${workerCount} ${skillMeta.nameEn} in ${jobLocality}`,
      skill: jobSkill,
      workersNeeded: workerCount,
      dailyWage,
      locality: jobLocality,
      durationDays,
      hirerName: hirerName.trim() || (lang === 'hi' ? 'साइट ठेकेदार' : 'Site Hirer'),
      hirerPhone: hirerPhone.trim(),
    })

    setShowPostModal(false)
    setHirerName('')
    setHirerPhone('')
    setToast(
      lang === 'hi'
        ? '✅ आपका काम डाल दिया गया है! वर्कर अब कॉल कर सकते हैं।'
        : '✅ Job Posted! Workers can now see it in their Job Feed.',
    )
    setTimeout(() => setToast(null), 4000)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6">
      {/* Top Cream Hirer Banner (#FFF7ED + #FED7AA border + #EA580C CTA) */}
      <section className="rounded-3xl border-2 border-[#FED7AA] bg-[#FFF7ED] p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-block rounded-full border border-[#FED7AA] bg-white px-3 py-1 text-xs font-extrabold text-[#EA580C]">
              {lang === 'hi' ? 'हायरर मोड • लेबर ढूँढें' : 'HIRER MODE • FIND LABOUR'}
            </span>
            <h1 className="mt-2 text-2xl font-black text-[#111827] sm:text-3xl">
              {lang === 'hi' ? 'अपने पास के वर्कर को सीधे कॉल करें' : 'Call Verified Workers Nearby'}
            </h1>
            <p className="mt-1 text-sm font-semibold text-[#4B5563]">
              {lang === 'hi'
                ? 'सीधे कॉल करें या नया काम डालें — 0% कमीशन'
                : 'Call directly or post a job requirement — 0% commission'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <VoiceButton
              lang={lang}
              variant="orange"
              textHi="यहाँ आप काम के हिसाब से वर्कर चुन सकते हैं और हरे बटन दबाकर सीधे कॉल या व्हाट्सएप कर सकते हैं। नया काम डालने के लिए काम डालें बटन दबाएँ।"
              textEn="Filter workers by skill and area, then tap Call or WhatsApp directly. Tap Post a Job to publish your requirement."
            />
            <button
              type="button"
              onClick={() => setShowPostModal(true)}
              className="inline-flex min-h-[56px] items-center gap-2 rounded-2xl bg-[#EA580C] px-5 py-3 text-base font-black text-white shadow-md transition hover:bg-orange-700 active:scale-95"
            >
              <Plus className="size-6" strokeWidth={3} />
              <span>{lang === 'hi' ? 'काम डालें (Post Job)' : 'Post a Job'}</span>
            </button>
          </div>
        </div>
      </section>

      {toast && (
        <div className="rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-base font-extrabold text-[#059669] shadow-sm">
          {toast}
        </div>
      )}

      {/* Visual Filter Bar */}
      <section className="space-y-4 rounded-3xl border border-[#E5E7EB] bg-white p-4 shadow-sm sm:p-5">
        <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedSkill('all')}
            className={`flex min-h-[56px] shrink-0 items-center gap-2 rounded-2xl border px-5 text-sm font-black transition active:scale-95 ${
              selectedSkill === 'all'
                ? 'border-[#EA580C] bg-[#EA580C] text-white shadow-sm'
                : 'border-[#E5E7EB] bg-[#FAF9F6] text-[#111827] hover:border-[#FED7AA]'
            }`}
          >
            <span>{lang === 'hi' ? 'सभी काम (All)' : 'All Skills'}</span>
          </button>

          {SKILLS.map((skill) => {
            const active = selectedSkill === skill.id
            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => setSelectedSkill(skill.id)}
                className={`flex min-h-[56px] shrink-0 items-center gap-2.5 rounded-2xl border px-4 text-sm font-black transition active:scale-95 ${
                  active
                    ? 'border-[#EA580C] bg-[#EA580C] text-white shadow-sm'
                    : 'border-[#E5E7EB] bg-[#FAF9F6] text-[#111827] hover:border-[#FED7AA]'
                }`}
              >
                <SkillIcon skill={skill.id} className="size-5" />
                <span>{lang === 'hi' ? skill.nameHi : skill.nameEn}</span>
              </button>
            )
          })}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="size-6 shrink-0 text-[#EA580C]" strokeWidth={2.5} />
            <select
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              className="min-h-[56px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-4 text-base font-bold text-[#111827] focus:border-[#EA580C] focus:outline-none sm:w-64"
            >
              <option value="all">
                {lang === 'hi' ? 'सभी इलाके (All Areas)' : 'All Localities'}
              </option>
              {LOCALITIES.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setOnlyAvailable(!onlyAvailable)}
            className={`flex min-h-[56px] items-center justify-center gap-3 rounded-2xl border px-5 text-base font-extrabold transition active:scale-95 ${
              onlyAvailable
                ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]'
                : 'border-[#E5E7EB] bg-[#FAF9F6] text-[#4B5563]'
            }`}
          >
            <span
              className={`size-4 rounded-full ${
                onlyAvailable ? 'bg-[#059669] ring-4 ring-[#A7F3D0]' : 'bg-gray-400'
              }`}
            />
            <span>
              {lang === 'hi' ? 'सिर्फ आज उपलब्ध (Available Today)' : 'Available Today Only'}
            </span>
          </button>
        </div>
      </section>

      {/* Worker Cards Grid */}
      {filteredWorkers.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#E5E7EB] bg-white p-10 text-center">
          <p className="text-xl font-black text-[#111827]">
            {lang === 'hi'
              ? 'इस फ़िल्टर में अभी कोई वर्कर नहीं मिला'
              : 'No workers match this filter'}
          </p>
          <p className="mt-1 text-sm font-semibold text-[#4B5563]">
            {lang === 'hi'
              ? 'कृपया "सभी काम" या "सभी इलाके" चुनें, या अपना काम पोस्ट करें।'
              : 'Try selecting All Skills / All Areas or post a job directly.'}
          </p>
        </div>
      ) : (
        <section className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredWorkers.map((worker) => {
            const skillMeta = getSkillMeta(worker.skill)
            return (
              <article
                key={worker.id}
                className="flex flex-col justify-between rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-sm transition hover:border-[#FED7AA] hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="relative shrink-0">
                        <img
                          src={worker.photo}
                          alt={worker.name}
                          className="size-20 rounded-full border-2 border-[#E5E7EB] object-cover shadow-sm"
                        />
                        <span
                          title={worker.availableToday ? 'Available Today' : 'Offline'}
                          className={`absolute bottom-0 right-0 size-5 rounded-full border-2 border-white ${
                            worker.availableToday ? 'bg-[#059669]' : 'bg-[#DC2626]'
                          }`}
                        />
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {worker.availableToday ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-extrabold text-[#059669]">
                              <span className="size-2 rounded-full bg-[#059669]" />
                              {lang === 'hi' ? 'आज तैयार' : 'Available'}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-[#FEF2F2] px-2.5 py-0.5 text-xs font-extrabold text-[#DC2626]">
                              {lang === 'hi' ? 'आज व्यस्त / छुट्टी' : 'Offline / Busy'}
                            </span>
                          )}

                          {worker.kycVerified && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-extrabold text-[#2563EB]">
                              <BadgeCheck className="size-3.5" strokeWidth={2.5} />
                              {lang === 'hi' ? 'वेरीफाइड ID' : 'Verified'}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-1.5 text-lg font-black leading-snug text-[#111827]">
                          {worker.name}
                        </h3>
                      </div>
                    </div>

                    <VoiceButton
                      lang={lang}
                      variant="light"
                      textHi={`${worker.name}, ${skillMeta.nameHi}, अनुभव ${worker.experienceYears} साल, इलाका ${worker.locality}, रेट ${worker.dailyRate} रुपये प्रति दिन।`}
                      textEn={`${worker.name}, ${skillMeta.nameEn}, ${worker.experienceYears} years experience, in ${worker.locality}, rate ${worker.dailyRate} rupees per day.`}
                      className="px-2.5 py-1.5 text-xs"
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] p-3.5">
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 font-extrabold text-[#111827]">
                        <SkillIcon skill={worker.skill} className="size-5 text-[#EA580C]" />
                        <span>{lang === 'hi' ? skillMeta.nameHi : skillMeta.nameEn}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#4B5563]">
                        <span>
                          {worker.experienceYears} {lang === 'hi' ? 'साल अनुभव' : 'Yrs Exp'}
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3.5 text-[#4B5563]" />
                          {worker.locality}
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-2xl font-black text-[#111827]">₹{worker.dailyRate}</div>
                      <div className="text-xs font-extrabold text-[#4B5563]">
                        / {lang === 'hi' ? 'दिन' : 'day'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Two Giant Bottom Action Buttons */}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <a
                    href={`tel:${worker.phone}`}
                    className="flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-[#059669] px-3 text-base font-black text-white shadow-sm transition hover:bg-emerald-700 active:scale-95"
                  >
                    <PhoneCall className="size-5" strokeWidth={2.5} />
                    <span>{lang === 'hi' ? 'कॉल करें' : 'Call Now'}</span>
                  </a>
                  <a
                    href={`https://wa.me/91${worker.phone}?text=${encodeURIComponent(
                      `Namaste ${worker.name}, mujhe ${worker.locality} me kaam ke liye baat karni hai.`,
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-h-[56px] items-center justify-center gap-2 rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] px-3 text-base font-black text-[#059669] shadow-sm transition hover:bg-emerald-100 active:scale-95"
                  >
                    <MessageCircle className="size-5" strokeWidth={2.5} />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </article>
            )
          })}
        </section>
      )}

      {/* Floating / Top Post a Job Modal */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border-2 border-[#FED7AA] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-4">
              <div className="flex items-center gap-3">
                <span className="grid size-12 place-items-center rounded-2xl bg-[#FFF7ED] text-[#EA580C]">
                  <Briefcase className="size-6" strokeWidth={2.5} />
                </span>
                <div>
                  <h2 className="text-xl font-black text-[#111827]">
                    {lang === 'hi' ? 'नया काम डालें (Post a Job)' : 'Post a New Job'}
                  </h2>
                  <p className="text-xs font-bold text-[#4B5563]">
                    {lang === 'hi'
                      ? 'सिर्फ आइकन चुनें — वर्कर तुरंत देखेंगे'
                      : 'Tap icons to publish directly to local workers'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPostModal(false)}
                className="grid size-12 place-items-center rounded-2xl bg-gray-100 text-[#4B5563] hover:bg-gray-200"
                aria-label="Close"
              >
                <X className="size-6" strokeWidth={2.5} />
              </button>
            </div>

            <form onSubmit={handleJobSubmit} className="mt-5 space-y-5">
              <div>
                <label className="block text-sm font-black text-[#111827]">
                  1. {lang === 'hi' ? 'कौन सा कारीगर चाहिए?' : 'Which Skill Do You Need?'}
                </label>
                <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                  {SKILLS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setJobSkill(s.id)
                        setDailyWage(s.startingRate)
                      }}
                      className={`flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-2xl border p-2 text-xs font-black transition ${
                        jobSkill === s.id
                          ? 'border-[#EA580C] bg-[#FFF7ED] text-[#EA580C]'
                          : 'border-[#E5E7EB] bg-[#FAF9F6] text-[#4B5563]'
                      }`}
                    >
                      <SkillIcon skill={s.id} className="size-6" />
                      <span>{lang === 'hi' ? s.nameHi : s.nameEn}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] p-3.5">
                  <label className="block text-xs font-black text-[#4B5563]">
                    2. {lang === 'hi' ? 'कितने वर्कर चाहिए?' : 'Workers Needed'}
                  </label>
                  <div className="mt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setWorkerCount((c) => Math.max(1, c - 1))}
                      className="grid size-14 place-items-center rounded-2xl border border-[#E5E7EB] bg-white text-[#111827] active:scale-95"
                    >
                      <Minus className="size-6" strokeWidth={3} />
                    </button>
                    <span className="text-3xl font-black text-[#111827]">{workerCount}</span>
                    <button
                      type="button"
                      onClick={() => setWorkerCount((c) => Math.min(25, c + 1))}
                      className="grid size-14 place-items-center rounded-2xl bg-[#EA580C] text-white active:scale-95"
                    >
                      <Plus className="size-6" strokeWidth={3} />
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] p-3.5">
                  <label className="block text-xs font-black text-[#4B5563]">
                    3. {lang === 'hi' ? 'रोज़ का रेट (₹/दिन)' : 'Daily Wage (₹/day)'}
                  </label>
                  <div className="mt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setDailyWage((w) => Math.max(400, w - 50))}
                      className="grid size-14 place-items-center rounded-2xl border border-[#E5E7EB] bg-white text-[#111827] active:scale-95"
                    >
                      <Minus className="size-6" strokeWidth={3} />
                    </button>
                    <span className="text-2xl font-black text-[#059669]">₹{dailyWage}</span>
                    <button
                      type="button"
                      onClick={() => setDailyWage((w) => Math.min(2000, w + 50))}
                      className="grid size-14 place-items-center rounded-2xl bg-[#059669] text-white active:scale-95"
                    >
                      <Plus className="size-6" strokeWidth={3} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-black text-[#111827]">
                    4. {lang === 'hi' ? 'एरिया / चौक चुनें' : 'Locality'}
                  </label>
                  <select
                    value={jobLocality}
                    onChange={(e) => setJobLocality(e.target.value)}
                    className="mt-1.5 min-h-[56px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3 text-base font-bold text-[#111827]"
                  >
                    {LOCALITIES.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-black text-[#111827]">
                    {lang === 'hi' ? 'कितने दिन का काम?' : 'Duration (Days)'}
                  </label>
                  <div className="mt-1.5 flex items-center justify-between rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] p-1">
                    <button
                      type="button"
                      onClick={() => setDurationDays((d) => Math.max(1, d - 1))}
                      className="grid size-12 place-items-center rounded-xl border border-[#E5E7EB] bg-white"
                    >
                      <Minus className="size-5" />
                    </button>
                    <span className="text-lg font-black text-[#111827]">
                      {durationDays} {lang === 'hi' ? 'दिन' : 'Days'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDurationDays((d) => Math.min(60, d + 1))}
                      className="grid size-12 place-items-center rounded-xl bg-[#1E293B] text-white"
                    >
                      <Plus className="size-5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-black text-[#111827]">
                    {lang === 'hi' ? 'आपका नाम' : 'Your Name'}
                  </label>
                  <input
                    type="text"
                    value={hirerName}
                    onChange={(e) => setHirerName(e.target.value)}
                    placeholder={lang === 'hi' ? 'जैसे: राजेश जी' : 'e.g. Rajesh Gupta'}
                    className="mt-1.5 min-h-[56px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-4 text-base font-bold text-[#111827] focus:border-[#EA580C] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-black text-[#111827]">
                    {lang === 'hi' ? 'मोबाइल नंबर (10 अंक) *' : '10-Digit Mobile *'}
                  </label>
                  <input
                    type="tel"
                    required
                    minLength={10}
                    maxLength={10}
                    value={hirerPhone}
                    onChange={(e) => setHirerPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="98XXXXXXXX"
                    className="mt-1.5 min-h-[56px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-4 text-lg font-black tracking-wider text-[#111827] focus:border-[#EA580C] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="flex min-h-[60px] w-full items-center justify-center gap-2 rounded-2xl bg-[#EA580C] text-lg font-black text-white shadow-md transition hover:bg-orange-700 active:scale-95"
              >
                <CheckCircle2 className="size-6" strokeWidth={2.5} />
                <span>{lang === 'hi' ? 'काम पक्का करें (Publish Job)' : 'Publish Job Now'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
