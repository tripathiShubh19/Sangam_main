import { useState } from 'react'
import {
  Users,
  CheckCircle2,
  Briefcase,
  ShieldAlert,
  Search,
  Edit3,
  BadgeCheck,
  X,
  Save,
  Boxes,
  Handshake,
  Plus,
  HardHat,
  Trash2,
} from 'lucide-react'
import { LOCALITIES, MATERIAL_CATEGORIES, SKILLS, getSkillMeta } from '../data/mockData'
import type {
  BuyerSellerDeal,
  DealStatus,
  Hirer,
  JobPost,
  Language,
  MaterialCategory,
  SellerMaterialListing,
  Worker,
} from '../types'

type AdminTab = 'workers' | 'hirers' | 'jobs' | 'listings' | 'deals'

export function AdminCrmView({
  lang,
  workers,
  hirers,
  jobs,
  listings,
  deals,
  onUpdateWorker,
  onToggleJobStatus,
  onUpdateListing,
  onDeleteListing,
  onAddListing,
  onUpdateDealStatus,
}: {
  lang: Language
  workers: Worker[]
  hirers: Hirer[]
  jobs: JobPost[]
  listings: SellerMaterialListing[]
  deals: BuyerSellerDeal[]
  onUpdateWorker: (workerId: string, updates: Partial<Worker>) => void
  onToggleJobStatus: (jobId: string) => void
  onUpdateListing: (id: string, updates: Partial<SellerMaterialListing>) => void
  onDeleteListing: (id: string) => void
  onAddListing: (listing: Omit<SellerMaterialListing, 'id'>) => void
  onUpdateDealStatus: (dealId: string, status: DealStatus) => void
}) {
  const [tab, setTab] = useState<AdminTab>('workers')
  const [search, setSearch] = useState('')
  const [skillFilter, setSkillFilter] = useState<string>('all')
  const [editingWorker, setEditingWorker] = useState<Worker | null>(null)
  const [editingListing, setEditingListing] = useState<SellerMaterialListing | null>(null)
  const [showAddListing, setShowAddListing] = useState(false)

  // Add Listing Form State
  const [newNameEn, setNewNameEn] = useState('')
  const [newBrand, setNewBrand] = useState('')
  const [newCategory, setNewCategory] = useState<Exclude<MaterialCategory, 'all'>>('cement')
  const [newUnit, setNewUnit] = useState('Per Bag')
  const [newPrice, setNewPrice] = useState(385)
  const [newSellerName, setNewSellerName] = useState('')
  const [newSellerPhone, setNewSellerPhone] = useState('')
  const [newLocality, setNewLocality] = useState<string>(LOCALITIES[0])

  const availableCount = workers.filter((w) => w.availableToday).length
  const openJobsCount = jobs.filter((j) => j.status === 'open').length
  const pendingKycCount = workers.filter((w) => !w.kycVerified).length

  const filteredWorkers = workers.filter((w) => {
    const matchesSearch =
      w.name.toLowerCase().includes(search.toLowerCase()) ||
      w.phone.includes(search) ||
      w.locality.toLowerCase().includes(search.toLowerCase())
    const matchesSkill = skillFilter === 'all' || w.skill === skillFilter
    return matchesSearch && matchesSkill
  })

  const filteredHirers = hirers.filter(
    (h) =>
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.phone.includes(search) ||
      h.locality.toLowerCase().includes(search.toLowerCase()),
  )

  const filteredJobs = jobs.filter(
    (j) =>
      j.titleHi.toLowerCase().includes(search.toLowerCase()) ||
      j.titleEn.toLowerCase().includes(search.toLowerCase()) ||
      j.locality.toLowerCase().includes(search.toLowerCase()),
  )

  const filteredListings = listings.filter(
    (l) =>
      l.nameEn.toLowerCase().includes(search.toLowerCase()) ||
      l.brand.toLowerCase().includes(search.toLowerCase()) ||
      l.sellerName.toLowerCase().includes(search.toLowerCase()) ||
      l.locality.toLowerCase().includes(search.toLowerCase()),
  )

  const filteredDeals = deals.filter(
    (d) =>
      d.id.toLowerCase().includes(search.toLowerCase()) ||
      d.buyerName.toLowerCase().includes(search.toLowerCase()) ||
      d.sellerName.toLowerCase().includes(search.toLowerCase()) ||
      d.materialName.toLowerCase().includes(search.toLowerCase()),
  )

  const handleSaveWorkerEdit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingWorker) return
    onUpdateWorker(editingWorker.id, {
      dailyRate: editingWorker.dailyRate,
      phone: editingWorker.phone,
      locality: editingWorker.locality,
      availableToday: editingWorker.availableToday,
      kycVerified: editingWorker.kycVerified,
    })
    setEditingWorker(null)
  }

  const handleSaveListingEdit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingListing) return
    onUpdateListing(editingListing.id, {
      price: editingListing.price,
      inStock: editingListing.inStock,
      verifiedDealer: editingListing.verifiedDealer,
    })
    setEditingListing(null)
  }

  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newNameEn.trim() || !newSellerName.trim()) return
    const groupSlug = newNameEn
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')

    onAddListing({
      productGroup: groupSlug,
      nameHi: newNameEn.trim(),
      nameEn: newNameEn.trim(),
      brand: newBrand.trim() || 'Local Depot',
      category: newCategory,
      unit: newUnit,
      price: newPrice,
      minOrderQty: 10,
      deliveryInfo: 'Same-day Local Delivery',
      sellerName: newSellerName.trim(),
      sellerPhone: newSellerPhone.trim() || '9811000000',
      locality: newLocality,
      distanceKm: 2.0,
      verifiedDealer: true,
      inStock: true,
    })

    setNewNameEn('')
    setNewBrand('')
    setNewSellerName('')
    setNewSellerPhone('')
    setShowAddListing(false)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6">
      {/* Clean White Admin Panel with Slate (#1E293B) Top Bar */}
      <section className="overflow-hidden rounded-3xl border border-[#E5E7EB] bg-white shadow-sm">
        <div className="bg-[#1E293B] px-6 py-5 text-white">
          <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-extrabold text-sky-200">
            {lang === 'hi'
              ? 'यूनिफाइड ऑपरेशंस CRM (लेबर + P2P मटेरियल)'
              : 'UNIFIED OPERATIONS CRM (LABOUR + P2P MATERIAL)'}
          </span>
          <h1 className="mt-2 text-2xl font-black sm:text-3xl">
            {lang === 'hi'
              ? 'डिजिटल लेबर चौक — एडमिन और टीम डैशबोर्ड'
              : 'Digital Labour Chowk — Unified Admin CRM'}
          </h1>
          <p className="mt-1 text-sm font-medium text-slate-300">
            {lang === 'hi'
              ? 'लेबर, ठेकेदार, दुकानदारों के रेट और खरीदार-विक्रेता डील — सब कुछ एक जगह से मैनेज करें।'
              : 'Manage workers, hirers, seller material listings, dealer verification, and buyer-seller deals.'}
          </p>
        </div>

        {/* 5 Top KPI Cards */}
        <div className="grid grid-cols-2 gap-4 p-6 lg:grid-cols-5">
          <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] p-4">
            <div className="flex items-center justify-between text-[#4B5563]">
              <span className="text-xs font-bold">Total Workers</span>
              <Users className="size-5 text-[#2563EB]" />
            </div>
            <div className="mt-2 text-3xl font-black text-[#111827]">{workers.length}</div>
          </div>

          <div className="rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-4">
            <div className="flex items-center justify-between text-[#059669]">
              <span className="text-xs font-bold">Available (ON)</span>
              <CheckCircle2 className="size-5 text-[#059669]" />
            </div>
            <div className="mt-2 text-3xl font-black text-[#059669]">{availableCount}</div>
          </div>

          <div className="rounded-2xl border border-[#FED7AA] bg-[#FFF7ED] p-4">
            <div className="flex items-center justify-between text-[#EA580C]">
              <span className="text-xs font-bold">Open Jobs</span>
              <Briefcase className="size-5 text-[#EA580C]" />
            </div>
            <div className="mt-2 text-3xl font-black text-[#EA580C]">{openJobsCount}</div>
          </div>

          <div className="rounded-2xl border border-red-200 bg-[#FEF2F2] p-4">
            <div className="flex items-center justify-between text-[#DC2626]">
              <span className="text-xs font-bold">Pending KYCs</span>
              <ShieldAlert className="size-5 text-[#DC2626]" />
            </div>
            <div className="mt-2 text-3xl font-black text-[#DC2626]">{pendingKycCount}</div>
          </div>

          <div className="col-span-2 lg:col-span-1 rounded-2xl border border-blue-200 bg-[#EFF6FF] p-4">
            <div className="flex items-center justify-between text-[#2563EB]">
              <span className="text-xs font-bold">Buyer-Seller Deals</span>
              <Handshake className="size-5 text-[#2563EB]" />
            </div>
            <div className="mt-2 text-3xl font-black text-[#2563EB]">{deals.length}</div>
          </div>
        </div>
      </section>

      {/* Tabs + Search + Tables */}
      <section className="rounded-3xl border border-[#E5E7EB] bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['workers', `Workers (${workers.length})`],
                ['hirers', `Hirers (${hirers.length})`],
                ['jobs', `Jobs (${jobs.length})`],
                ['listings', `Seller Material Listings (${listings.length})`],
                ['deals', `Buyer-Seller Deals (${deals.length})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`min-h-[46px] rounded-2xl px-4 text-xs sm:text-sm font-black transition ${
                  tab === id
                    ? 'bg-[#1E293B] text-white shadow'
                    : 'bg-gray-100 text-[#4B5563] hover:bg-gray-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-56">
              <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#4B5563]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={lang === 'hi' ? 'खोजें…' : 'Search…'}
                className="min-h-[46px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] pl-10 pr-4 text-sm font-bold text-[#111827] focus:border-[#1E293B] focus:outline-none"
              />
            </div>

            {tab === 'workers' && (
              <select
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                className="min-h-[46px] rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3 text-sm font-bold text-[#111827]"
              >
                <option value="all">All Skills</option>
                {SKILLS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameEn}
                  </option>
                ))}
              </select>
            )}

            {tab === 'listings' && (
              <button
                type="button"
                onClick={() => setShowAddListing(true)}
                className="inline-flex min-h-[46px] items-center gap-1.5 rounded-2xl bg-[#EA580C] px-4 text-xs font-black text-white shadow-sm hover:bg-orange-700"
              >
                <Plus className="size-4" strokeWidth={3} />
                <span>Add Shop Listing</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab 1: Workers List */}
        {tab === 'workers' && (
          <div className="overflow-x-auto rounded-2xl border border-[#E5E7EB]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E7EB] bg-gray-100 text-xs font-black uppercase text-[#4B5563]">
                <tr>
                  <th className="p-3.5">Worker</th>
                  <th className="p-3.5">Skill &amp; Area</th>
                  <th className="p-3.5">Wage / Day</th>
                  <th className="p-3.5">Availability</th>
                  <th className="p-3.5">KYC Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] bg-white">
                {filteredWorkers.map((w, idx) => {
                  const skillMeta = getSkillMeta(w.skill)
                  return (
                    <tr
                      key={w.id}
                      className={idx % 2 === 1 ? 'bg-gray-50/70 hover:bg-gray-100/70' : 'hover:bg-gray-50'}
                    >
                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={w.photo}
                            alt={w.name}
                            className="size-11 rounded-full object-cover border border-[#E5E7EB]"
                          />
                          <div>
                            <div className="font-black text-[#111827]">{w.name}</div>
                            <div className="text-xs font-bold text-[#4B5563]">{w.phone}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-[#111827]">{skillMeta.nameEn}</div>
                        <div className="text-xs font-semibold text-[#4B5563]">{w.locality}</div>
                      </td>
                      <td className="p-3.5 font-black text-[#111827]">₹{w.dailyRate}</td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => onUpdateWorker(w.id, { availableToday: !w.availableToday })}
                          className={`min-h-[38px] rounded-xl border px-3 text-xs font-black transition ${
                            w.availableToday
                              ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#059669] hover:bg-emerald-100'
                              : 'border-red-200 bg-[#FEF2F2] text-[#DC2626] hover:bg-red-100'
                          }`}
                        >
                          {w.availableToday ? 'ON (Available)' : 'OFF (Offline)'}
                        </button>
                      </td>
                      <td className="p-3.5">
                        {w.kycVerified ? (
                          <span className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-[#EFF6FF] px-3 py-1.5 text-xs font-black text-[#2563EB]">
                            <BadgeCheck className="size-4" /> Verified
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onUpdateWorker(w.id, { kycVerified: true })}
                            className="min-h-[38px] rounded-xl bg-[#EA580C] px-3 text-xs font-black text-white shadow-sm hover:bg-orange-700"
                          >
                            Approve KYC ✓
                          </button>
                        )}
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setEditingWorker({ ...w })}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#1E293B] px-3.5 text-xs font-black text-white hover:bg-slate-800"
                        >
                          <Edit3 className="size-3.5" />
                          <span>Edit</span>
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Hirers List */}
        {tab === 'hirers' && (
          <div className="overflow-x-auto rounded-2xl border border-[#E5E7EB]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E7EB] bg-gray-100 text-xs font-black uppercase text-[#4B5563]">
                <tr>
                  <th className="p-3.5">Hirer / Contractor</th>
                  <th className="p-3.5">Type</th>
                  <th className="p-3.5">Locality</th>
                  <th className="p-3.5">Phone</th>
                  <th className="p-3.5">Jobs Posted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] bg-white">
                {filteredHirers.map((h, idx) => (
                  <tr
                    key={h.id}
                    className={idx % 2 === 1 ? 'bg-gray-50/70 hover:bg-gray-100/70' : 'hover:bg-gray-50'}
                  >
                    <td className="p-3.5 font-black text-[#111827]">{h.name}</td>
                    <td className="p-3.5 font-semibold text-[#4B5563]">{h.businessOrType}</td>
                    <td className="p-3.5 font-semibold text-[#4B5563]">{h.locality}</td>
                    <td className="p-3.5 font-mono font-bold text-[#111827]">{h.phone}</td>
                    <td className="p-3.5">
                      <span className="rounded-xl border border-[#FED7AA] bg-[#FFF7ED] px-3 py-1 text-xs font-black text-[#EA580C]">
                        {h.jobsPosted} Jobs
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Active Jobs */}
        {tab === 'jobs' && (
          <div className="overflow-x-auto rounded-2xl border border-[#E5E7EB]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E7EB] bg-gray-100 text-xs font-black uppercase text-[#4B5563]">
                <tr>
                  <th className="p-3.5">Job Requirement</th>
                  <th className="p-3.5">Locality</th>
                  <th className="p-3.5">Wage / Day</th>
                  <th className="p-3.5">Hirer Phone</th>
                  <th className="p-3.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] bg-white">
                {filteredJobs.map((j, idx) => (
                  <tr
                    key={j.id}
                    className={idx % 2 === 1 ? 'bg-gray-50/70 hover:bg-gray-100/70' : 'hover:bg-gray-50'}
                  >
                    <td className="p-3.5">
                      <div className="font-black text-[#111827]">
                        {lang === 'hi' ? j.titleHi : j.titleEn}
                      </div>
                      <div className="text-xs font-semibold text-[#4B5563]">
                        {j.workersNeeded} Workers • {j.durationDays} Days
                      </div>
                    </td>
                    <td className="p-3.5 font-bold text-[#4B5563]">{j.locality}</td>
                    <td className="p-3.5 font-black text-[#059669]">₹{j.dailyWage}</td>
                    <td className="p-3.5 font-mono font-bold text-[#111827]">{j.hirerPhone}</td>
                    <td className="p-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onToggleJobStatus(j.id)}
                        className={`min-h-[38px] rounded-xl border px-3.5 text-xs font-black ${
                          j.status === 'open'
                            ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]'
                            : 'border-[#E5E7EB] bg-gray-100 text-[#4B5563]'
                        }`}
                      >
                        {j.status === 'open' ? 'OPEN' : 'FILLED'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 4: Seller Material Listings */}
        {tab === 'listings' && (
          <div className="overflow-x-auto rounded-2xl border border-[#E5E7EB]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E7EB] bg-gray-100 text-xs font-black uppercase text-[#4B5563]">
                <tr>
                  <th className="p-3.5">Material &amp; Brand</th>
                  <th className="p-3.5">Seller / Shop</th>
                  <th className="p-3.5">Rate ₹</th>
                  <th className="p-3.5">Dealer KYC</th>
                  <th className="p-3.5">Stock</th>
                  <th className="p-3.5 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] bg-white">
                {filteredListings.map((l, idx) => (
                  <tr
                    key={l.id}
                    className={idx % 2 === 1 ? 'bg-gray-50/70 hover:bg-gray-100/70' : 'hover:bg-gray-50'}
                  >
                    <td className="p-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#FFF7ED] text-[#EA580C]">
                          <Boxes className="size-4" />
                        </span>
                        <div>
                          <div className="font-black text-[#111827]">{l.nameEn}</div>
                          <div className="text-xs font-bold text-[#4B5563]">
                            {l.brand} • {l.unit}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5">
                      <div className="font-bold text-[#111827]">{l.sellerName}</div>
                      <div className="text-xs font-semibold text-[#4B5563]">
                        {l.locality} • {l.sellerPhone}
                      </div>
                    </td>
                    <td className="p-3.5 font-black text-[#111827]">
                      ₹{l.price.toLocaleString('en-IN')}
                    </td>
                    <td className="p-3.5">
                      {l.verifiedDealer ? (
                        <span className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-[#EFF6FF] px-2.5 py-1 text-xs font-black text-[#2563EB]">
                          <BadgeCheck className="size-3.5" /> Verified
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onUpdateListing(l.id, { verifiedDealer: true })}
                          className="min-h-[34px] rounded-xl bg-[#EA580C] px-2.5 text-xs font-black text-white hover:bg-orange-700"
                        >
                          Verify Dealer ✓
                        </button>
                      )}
                    </td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() => onUpdateListing(l.id, { inStock: !l.inStock })}
                        className={`min-h-[34px] rounded-xl border px-2.5 text-xs font-black ${
                          l.inStock
                            ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]'
                            : 'border-red-200 bg-[#FEF2F2] text-[#DC2626]'
                        }`}
                      >
                        {l.inStock ? 'In Stock' : 'Sold Out'}
                      </button>
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingListing({ ...l })}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[#1E293B] px-3 text-xs font-black text-white"
                        >
                          <Edit3 className="size-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteListing(l.id)}
                          className="grid size-9 place-items-center rounded-xl bg-[#FEF2F2] text-[#DC2626] hover:bg-red-100"
                          title="Remove misleading listing"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 5: Buyer-Seller Deals & Leads */}
        {tab === 'deals' && (
          <div className="overflow-x-auto rounded-2xl border border-[#E5E7EB]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E7EB] bg-gray-100 text-xs font-black uppercase text-[#4B5563]">
                <tr>
                  <th className="p-3.5">Deal ID</th>
                  <th className="p-3.5">Buyer &amp; Site</th>
                  <th className="p-3.5">Seller Shop</th>
                  <th className="p-3.5">Material &amp; Locked Price</th>
                  <th className="p-3.5">Unloading Labour</th>
                  <th className="p-3.5 text-right">Deal Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB] bg-white">
                {filteredDeals.map((d, idx) => (
                  <tr
                    key={d.id}
                    className={idx % 2 === 1 ? 'bg-gray-50/70 hover:bg-gray-100/70' : 'hover:bg-gray-50'}
                  >
                    <td className="p-3.5">
                      <div className="font-mono font-black text-[#111827]">{d.id}</div>
                      <div className="text-[11px] font-semibold text-[#4B5563]">{d.createdAt}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="font-black text-[#111827]">{d.buyerName}</div>
                      <div className="text-xs font-semibold text-[#4B5563]">
                        {d.buyerPhone} • {d.siteAddress}
                      </div>
                    </td>
                    <td className="p-3.5">
                      <div className="font-bold text-[#111827]">{d.sellerName}</div>
                      <div className="text-xs font-semibold text-[#4B5563]">{d.sellerPhone}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="font-black text-[#111827]">
                        {d.quantity} × {d.materialName}
                      </div>
                      <div className="text-xs font-bold text-[#059669]">
                        Locked @ ₹{d.lockedUnitPrice}/{d.unit} (Total: ₹
                        {d.totalEstimatedValue.toLocaleString('en-IN')})
                      </div>
                    </td>
                    <td className="p-3.5">
                      {d.unloadingLabourNeeded ? (
                        <span className="inline-flex items-center gap-1 rounded-xl border border-[#FED7AA] bg-[#FFF7ED] px-2.5 py-1 text-xs font-black text-[#EA580C]">
                          <HardHat className="size-3.5" /> Labour Needed
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-[#4B5563]">No</span>
                      )}
                    </td>
                    <td className="p-3.5 text-right">
                      <select
                        value={d.status}
                        onChange={(e) => onUpdateDealStatus(d.id, e.target.value as DealStatus)}
                        className={`min-h-[38px] rounded-xl border px-2.5 text-xs font-black ${
                          d.status === 'Delivered'
                            ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]'
                            : d.status === 'Seller Confirmed'
                              ? 'border-blue-200 bg-[#EFF6FF] text-[#2563EB]'
                              : 'border-[#FED7AA] bg-[#FFF7ED] text-[#EA580C]'
                        }`}
                      >
                        <option value="Inquiry Sent">Inquiry Sent</option>
                        <option value="Seller Confirmed">Seller Confirmed</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Edit Worker Modal */}
      {editingWorker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border-2 border-[#1E293B] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h2 className="text-lg font-black text-[#111827]">Edit Worker: {editingWorker.name}</h2>
              <button
                type="button"
                onClick={() => setEditingWorker(null)}
                className="grid size-10 place-items-center rounded-xl bg-gray-100 text-[#4B5563]"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSaveWorkerEdit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-black text-[#4B5563]">Daily Wage (₹)</label>
                <input
                  type="number"
                  min={300}
                  max={3000}
                  step={50}
                  value={editingWorker.dailyRate}
                  onChange={(e) =>
                    setEditingWorker({ ...editingWorker, dailyRate: Number(e.target.value) })
                  }
                  className="mt-1 min-h-[48px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3 text-base font-black text-[#111827]"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-[#4B5563]">Mobile Number</label>
                <input
                  type="tel"
                  maxLength={10}
                  value={editingWorker.phone}
                  onChange={(e) =>
                    setEditingWorker({
                      ...editingWorker,
                      phone: e.target.value.replace(/\D/g, ''),
                    })
                  }
                  className="mt-1 min-h-[48px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3 text-base font-black text-[#111827]"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-[#4B5563]">Locality</label>
                <select
                  value={editingWorker.locality}
                  onChange={(e) =>
                    setEditingWorker({ ...editingWorker, locality: e.target.value })
                  }
                  className="mt-1 min-h-[48px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3 text-sm font-bold text-[#111827]"
                >
                  {LOCALITIES.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] p-3">
                <span className="text-sm font-bold text-[#111827]">Available Today</span>
                <input
                  type="checkbox"
                  checked={editingWorker.availableToday}
                  onChange={(e) =>
                    setEditingWorker({ ...editingWorker, availableToday: e.target.checked })
                  }
                  className="size-5 accent-[#059669]"
                />
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] p-3">
                <span className="text-sm font-bold text-[#111827]">KYC Verified ✓</span>
                <input
                  type="checkbox"
                  checked={editingWorker.kycVerified}
                  onChange={(e) =>
                    setEditingWorker({ ...editingWorker, kycVerified: e.target.checked })
                  }
                  className="size-5 accent-[#2563EB]"
                />
              </div>

              <button
                type="submit"
                className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1E293B] text-base font-black text-white hover:bg-slate-800"
              >
                <Save className="size-5" />
                <span>Save Changes</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Seller Listing Modal */}
      {editingListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border-2 border-[#1E293B] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h2 className="text-lg font-black text-[#111827]">
                Edit Listing: {editingListing.sellerName}
              </h2>
              <button
                type="button"
                onClick={() => setEditingListing(null)}
                className="grid size-10 place-items-center rounded-xl bg-gray-100 text-[#4B5563]"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSaveListingEdit} className="mt-4 space-y-4">
              <div className="text-sm font-bold text-[#4B5563]">
                {editingListing.nameEn} ({editingListing.unit})
              </div>

              <div>
                <label className="block text-xs font-black text-[#4B5563]">Price (₹)</label>
                <input
                  type="number"
                  min={1}
                  value={editingListing.price}
                  onChange={(e) =>
                    setEditingListing({ ...editingListing, price: Number(e.target.value) })
                  }
                  className="mt-1 min-h-[48px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3 text-base font-black text-[#059669]"
                />
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] p-3">
                <span className="text-sm font-bold text-[#111827]">In Stock</span>
                <input
                  type="checkbox"
                  checked={editingListing.inStock}
                  onChange={(e) =>
                    setEditingListing({ ...editingListing, inStock: e.target.checked })
                  }
                  className="size-5 accent-[#059669]"
                />
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] p-3">
                <span className="text-sm font-bold text-[#111827]">Verified Dealer ✓</span>
                <input
                  type="checkbox"
                  checked={editingListing.verifiedDealer}
                  onChange={(e) =>
                    setEditingListing({ ...editingListing, verifiedDealer: e.target.checked })
                  }
                  className="size-5 accent-[#2563EB]"
                />
              </div>

              <button
                type="submit"
                className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1E293B] text-base font-black text-white hover:bg-slate-800"
              >
                <Save className="size-5" />
                <span>Update Listing</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Shop Listing Modal */}
      {showAddListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border-2 border-[#EA580C] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <h2 className="text-lg font-black text-[#111827]">Add Listing for Local Shop</h2>
              <button
                type="button"
                onClick={() => setShowAddListing(false)}
                className="grid size-10 place-items-center rounded-xl bg-gray-100 text-[#4B5563]"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleCreateListing} className="mt-4 space-y-3.5">
              <input
                type="text"
                required
                value={newSellerName}
                onChange={(e) => setNewSellerName(e.target.value)}
                placeholder="Shop / Dealer Name *"
                className="min-h-[48px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3.5 text-sm font-bold text-[#111827]"
              />
              <input
                type="tel"
                value={newSellerPhone}
                onChange={(e) => setNewSellerPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="Dealer Phone"
                className="min-h-[48px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3.5 text-sm font-bold text-[#111827]"
              />
              <input
                type="text"
                required
                value={newNameEn}
                onChange={(e) => setNewNameEn(e.target.value)}
                placeholder="Material Name (e.g. UltraTech PPC Cement 50kg) *"
                className="min-h-[48px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3.5 text-sm font-bold text-[#111827]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={newBrand}
                  onChange={(e) => setNewBrand(e.target.value)}
                  placeholder="Brand"
                  className="min-h-[48px] rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3.5 text-sm font-bold text-[#111827]"
                />
                <select
                  value={newCategory}
                  onChange={(e) =>
                    setNewCategory(e.target.value as Exclude<MaterialCategory, 'all'>)
                  }
                  className="min-h-[48px] rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3 text-sm font-bold text-[#111827]"
                >
                  {MATERIAL_CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={newUnit}
                  onChange={(e) => setNewUnit(e.target.value)}
                  placeholder="Unit"
                  className="min-h-[48px] rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3 text-xs font-bold text-[#111827]"
                />
                <input
                  type="number"
                  min={1}
                  value={newPrice}
                  onChange={(e) => setNewPrice(Number(e.target.value))}
                  placeholder="Price ₹"
                  className="min-h-[48px] rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3 text-sm font-black text-[#059669]"
                />
                <select
                  value={newLocality}
                  onChange={(e) => setNewLocality(e.target.value)}
                  className="min-h-[48px] rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-2 text-xs font-bold text-[#111827]"
                >
                  {LOCALITIES.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[#EA580C] text-base font-black text-white hover:bg-orange-700"
              >
                <Plus className="size-5" />
                <span>Add Shop Listing</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
