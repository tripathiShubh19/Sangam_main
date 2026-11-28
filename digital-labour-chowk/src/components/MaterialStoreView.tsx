import { useState } from 'react'
import {
  Search,
  PhoneCall,
  MessageCircle,
  Handshake,
  BadgeCheck,
  MapPin,
  Plus,
  Minus,
  ArrowUpDown,
  Store,
  Tag,
  X,
  CheckCircle2,
  HardHat,
  Edit3,
  TrendingDown,
} from 'lucide-react'
import { LOCALITIES, MATERIAL_CATEGORIES } from '../data/mockData'
import type {
  BuyerSellerDeal,
  Language,
  MaterialCategory,
  SellerMaterialListing,
} from '../types'
import { VoiceButton } from './VoiceButton'

export function MaterialStoreView({
  lang,
  listings,
  onAddListing,
  onUpdateListing,
  onCreateDeal,
}: {
  lang: Language
  listings: SellerMaterialListing[]
  onAddListing: (listing: Omit<SellerMaterialListing, 'id'>) => void
  onUpdateListing: (id: string, updates: Partial<SellerMaterialListing>) => void
  onCreateDeal: (deal: Omit<BuyerSellerDeal, 'id' | 'status' | 'createdAt'>) => BuyerSellerDeal
}) {
  const [subMode, setSubMode] = useState<'marketplace' | 'my_listings'>('marketplace')
  const [category, setCategory] = useState<MaterialCategory>('all')
  const [locality, setLocality] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [sortLowestFirst, setSortLowestFirst] = useState(true)

  // Modals
  const [showSellerModal, setShowSellerModal] = useState(false)
  const [dealListing, setDealListing] = useState<SellerMaterialListing | null>(null)
  const [confirmedDeal, setConfirmedDeal] = useState<BuyerSellerDeal | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  // Lock Deal Form State
  const [dealQty, setDealQty] = useState(20)
  const [buyerName, setBuyerName] = useState('')
  const [buyerPhone, setBuyerPhone] = useState('')
  const [siteAddress, setSiteAddress] = useState('')
  const [needUnloadingLabour, setNeedUnloadingLabour] = useState(false)

  // Add Seller Listing Form State
  const [sellerName, setSellerName] = useState('')
  const [sellerPhone, setSellerPhone] = useState('')
  const [sellerLocality, setSellerLocality] = useState<string>(LOCALITIES[0])
  const [matNameEn, setMatNameEn] = useState('')
  const [matNameHi, setMatNameHi] = useState('')
  const [matBrand, setMatBrand] = useState('')
  const [matCategory, setMatCategory] = useState<Exclude<MaterialCategory, 'all'>>('cement')
  const [matUnit, setMatUnit] = useState('Per Bag')
  const [matPrice, setMatPrice] = useState(385)
  const [matMinQty, setMatMinQty] = useState(10)
  const [matDelivery, setMatDelivery] = useState('Same-day Tempo Delivery')

  // Compute lowest price and market average per productGroup (in-stock items)
  const groupStats: Record<string, { minPrice: number; avgPrice: number; count: number }> = {}
  for (const item of listings) {
    if (!item.inStock) continue
    if (!groupStats[item.productGroup]) {
      groupStats[item.productGroup] = { minPrice: item.price, avgPrice: item.price, count: 1 }
    } else {
      const g = groupStats[item.productGroup]
      g.minPrice = Math.min(g.minPrice, item.price)
      g.avgPrice = (g.avgPrice * g.count + item.price) / (g.count + 1)
      g.count += 1
    }
  }

  const filteredListings = listings
    .filter((l) => {
      if (category !== 'all' && l.category !== category) return false
      if (locality !== 'all' && l.locality !== locality) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        return (
          l.nameEn.toLowerCase().includes(q) ||
          l.nameHi.toLowerCase().includes(q) ||
          l.brand.toLowerCase().includes(q) ||
          l.sellerName.toLowerCase().includes(q) ||
          l.locality.toLowerCase().includes(q)
        )
      }
      return true
    })
    .sort((a, b) => {
      if (sortLowestFirst) {
        if (a.inStock !== b.inStock) return a.inStock ? -1 : 1
        return a.price - b.price
      }
      return a.distanceKm - b.distanceKm
    })

  const mySellerListings = listings.filter((l) => l.isMySellerListing)

  const handleOpenDealModal = (listing: SellerMaterialListing) => {
    setDealListing(listing)
    setDealQty(listing.minOrderQty)
    setConfirmedDeal(null)
    setNeedUnloadingLabour(false)
  }

  const handleSubmitDeal = (e: React.FormEvent) => {
    e.preventDefault()
    if (!dealListing || buyerPhone.trim().length < 10) return

    const created = onCreateDeal({
      listingId: dealListing.id,
      buyerName: buyerName.trim() || (lang === 'hi' ? 'ग्राहक' : 'Site Buyer'),
      buyerPhone: buyerPhone.trim(),
      siteAddress: siteAddress.trim() || `${dealListing.locality}, Gurugram`,
      sellerName: dealListing.sellerName,
      sellerPhone: dealListing.sellerPhone,
      materialName: dealListing.nameEn,
      unit: dealListing.unit,
      quantity: dealQty,
      lockedUnitPrice: dealListing.price,
      totalEstimatedValue: dealQty * dealListing.price,
      unloadingLabourNeeded: needUnloadingLabour,
    })

    setConfirmedDeal(created)
    setBuyerName('')
    setBuyerPhone('')
    setSiteAddress('')
  }

  const handleSubmitSellerListing = (e: React.FormEvent) => {
    e.preventDefault()
    if (!matNameEn.trim() || sellerPhone.trim().length < 10) return

    const groupSlug = matNameEn
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')

    onAddListing({
      productGroup: groupSlug,
      nameHi: matNameHi.trim() || matNameEn.trim(),
      nameEn: matNameEn.trim(),
      brand: matBrand.trim() || 'Local Depot',
      category: matCategory,
      unit: matUnit,
      price: matPrice,
      minOrderQty: matMinQty,
      deliveryInfo: matDelivery.trim() || 'Same-day Local Delivery',
      sellerName: sellerName.trim() || 'Local Building Supplier',
      sellerPhone: sellerPhone.trim(),
      locality: sellerLocality,
      distanceKm: 1.5,
      verifiedDealer: false,
      inStock: true,
      isMySellerListing: true,
    })

    setShowSellerModal(false)
    setMatNameEn('')
    setMatNameHi('')
    setMatBrand('')
    setToast(
      lang === 'hi'
        ? '✅ आपका मटेरियल और आज का रेट लाइव हो गया है!'
        : '✅ Your material listing and today’s rate are now live!',
    )
    setTimeout(() => setToast(null), 4000)
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6">
      {/* Top Action Split Banner (Buyer Mode vs Seller Mode) */}
      <section className="grid gap-4 md:grid-cols-2">
        {/* Buyer Mode Banner */}
        <div className="flex flex-col justify-between rounded-3xl border-2 border-[#A7F3D0] bg-[#ECFDF5] p-6 shadow-sm">
          <div>
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-white px-3 py-1 text-xs font-extrabold text-[#059669]">
                <TrendingDown className="size-4" strokeWidth={2.5} />
                {lang === 'hi' ? 'खरीदार मोड • रेट तुलना' : 'BUYER MODE • COMPARE RATES'}
              </span>
              <VoiceButton
                lang={lang}
                variant="green"
                textHi="यहाँ आप कई स्थानीय दुकानदारों के सीमेंट, सरिया और ईंट के रेट एक साथ देख सकते हैं और सबसे सस्ते डीलर को सीधे कॉल या डील लॉक कर सकते हैं।"
                textEn="Compare daily prices from multiple local dealers side-by-side and buy directly from whoever offers the lowest rate."
              />
            </div>
            <h1 className="mt-3 text-2xl font-black text-[#111827]">
              {lang === 'hi'
                ? 'सस्ता मटेरियल ढूँढें और रेट की तुलना करें'
                : 'Find Lowest Material Rates & Compare Sellers'}
            </h1>
            <p className="mt-1 text-sm font-semibold text-[#4B5563]">
              {lang === 'hi'
                ? '0% बिचौलिया • हर दुकानदार का आज का ताज़ा रेट सामने देखें'
                : 'Zero middlemen • Compare live rates from verified Gurugram/NCR depots'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSubMode('marketplace')}
            className={`mt-4 flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-5 text-sm font-black shadow-sm transition active:scale-95 ${
              subMode === 'marketplace'
                ? 'bg-[#059669] text-white'
                : 'border border-[#A7F3D0] bg-white text-[#059669]'
            }`}
          >
            <Tag className="size-4" strokeWidth={2.5} />
            <span>
              {lang === 'hi'
                ? `सभी दुकानदारों के रेट देखें (${listings.length})`
                : `Compare All Seller Rates (${listings.length})`}
            </span>
          </button>
        </div>

        {/* Seller Mode Banner */}
        <div className="flex flex-col justify-between rounded-3xl border-2 border-[#FED7AA] bg-[#FFF7ED] p-6 shadow-sm">
          <div>
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FED7AA] bg-white px-3 py-1 text-xs font-extrabold text-[#EA580C]">
                <Store className="size-4" strokeWidth={2.5} />
                {lang === 'hi' ? 'दुकानदार / डिपो मोड' : 'SELLER / DEPOT MODE'}
              </span>
              <button
                type="button"
                onClick={() =>
                  setSubMode(subMode === 'my_listings' ? 'marketplace' : 'my_listings')
                }
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-[#FED7AA] bg-white px-3.5 text-xs font-black text-[#EA580C] hover:bg-orange-50"
              >
                <Edit3 className="size-3.5" />
                <span>
                  {subMode === 'my_listings'
                    ? lang === 'hi'
                      ? 'बाज़ार पर वापस जाएँ'
                      : 'Back to Marketplace'
                    : lang === 'hi'
                      ? `मेरे रेट बदलें (${mySellerListings.length})`
                      : `My Rate Updater (${mySellerListings.length})`}
                </span>
              </button>
            </div>
            <h2 className="mt-3 text-2xl font-black text-[#111827]">
              {lang === 'hi'
                ? 'अपना मटेरियल और आज का रेट डालें'
                : 'List Your Material & Daily Rate'}
            </h2>
            <p className="mt-1 text-sm font-semibold text-[#4B5563]">
              {lang === 'hi'
                ? 'कोई भी डिपो या सप्लायर यहाँ अपने आज के रेट डालकर सीधे ग्राहक पा सकता है।'
                : 'Any local supplier or depot can list daily prices and receive direct buyer calls.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowSellerModal(true)}
            className="mt-4 flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-[#EA580C] px-5 text-sm font-black text-white shadow-sm transition hover:bg-orange-700 active:scale-95"
          >
            <Plus className="size-5" strokeWidth={3} />
            <span>
              {lang === 'hi' ? '+ अपना मटेरियल व रेट डालें' : '+ Post My Material & Rate'}
            </span>
          </button>
        </div>
      </section>

      {toast && (
        <div className="rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-base font-extrabold text-[#059669] shadow-sm">
          {toast}
        </div>
      )}

      {/* VIEW A: MY SELLER LISTINGS (1-Click Daily Rate Updater) */}
      {subMode === 'my_listings' ? (
        <section className="rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
            <div>
              <h2 className="text-xl font-black text-[#111827]">
                {lang === 'hi'
                  ? 'मेरी दुकान के लिस्ट किए गए रेट (Daily Rate Updater)'
                  : 'My Seller Listings — 1-Click Daily Rate Updater'}
              </h2>
              <p className="text-xs font-bold text-[#4B5563]">
                {lang === 'hi'
                  ? 'सीमेंट या सरिया का आज का रेट बदलते ही बाज़ार में तुरंत अपडेट हो जाएगा।'
                  : 'Update today’s price or toggle stock — changes reflect immediately for buyers.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSubMode('marketplace')}
              className="min-h-[44px] rounded-2xl bg-[#1E293B] px-4 text-xs font-black text-white"
            >
              {lang === 'hi' ? '← बाज़ार देखें' : '← View Live Marketplace'}
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {mySellerListings.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded-lg bg-[#1E293B] px-2.5 py-0.5 text-[11px] font-black text-white">
                      {item.brand}
                    </span>
                    <h3 className="mt-1.5 text-base font-black text-[#111827]">
                      {lang === 'hi' ? item.nameHi : item.nameEn}
                    </h3>
                    <p className="text-xs font-bold text-[#4B5563]">
                      {item.sellerName} • {item.unit}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onUpdateListing(item.id, { inStock: !item.inStock })}
                    className={`min-h-[38px] rounded-xl border px-3 text-xs font-black ${
                      item.inStock
                        ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]'
                        : 'border-red-200 bg-[#FEF2F2] text-[#DC2626]'
                    }`}
                  >
                    {item.inStock ? 'In Stock ✓' : 'Sold Out'}
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-[#E5E7EB] bg-white p-3">
                  <span className="text-xs font-black text-[#4B5563]">
                    {lang === 'hi' ? 'आज का रेट बदलें:' : 'Today’s Rate:'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateListing(item.id, { price: Math.max(10, item.price - 10) })
                      }
                      className="grid size-10 place-items-center rounded-xl border border-[#E5E7EB] bg-[#FAF9F6]"
                    >
                      <Minus className="size-4" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      value={item.price}
                      onChange={(e) =>
                        onUpdateListing(item.id, { price: Math.max(1, Number(e.target.value) || 0) })
                      }
                      className="min-h-[40px] w-24 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] px-2 text-center text-lg font-black text-[#111827]"
                    />
                    <button
                      type="button"
                      onClick={() => onUpdateListing(item.id, { price: item.price + 10 })}
                      className="grid size-10 place-items-center rounded-xl bg-[#059669] text-white"
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <>
          {/* VIEW B: SEARCH, CATEGORY FILTER & SORT BAR */}
          <section className="space-y-4 rounded-3xl border border-[#E5E7EB] bg-white p-4 shadow-sm sm:p-5">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#4B5563]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  lang === 'hi'
                    ? 'सीमेंट, टाटा सरिया, ईंट, रेत, या दुकानदार का नाम खोजें…'
                    : 'Search UltraTech, Tata Tiscon, Bricks, Sand, or Seller name…'
                }
                className="min-h-[56px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] pl-12 pr-4 text-base font-bold text-[#111827] placeholder-[#4B5563] focus:border-[#059669] focus:outline-none"
              />
            </div>

            {/* Category Chips */}
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {MATERIAL_CATEGORIES.map((cat) => {
                const active = category === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`min-h-[48px] shrink-0 rounded-2xl border px-4 text-sm font-black transition active:scale-95 ${
                      active
                        ? 'border-[#1E293B] bg-[#1E293B] text-white shadow-sm'
                        : 'border-[#E5E7EB] bg-[#FAF9F6] text-[#111827] hover:border-[#FED7AA]'
                    }`}
                  >
                    {lang === 'hi' ? cat.nameHi : cat.nameEn}
                  </button>
                )
              })}
            </div>

            {/* Sort by Lowest Price + Locality Filter */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="size-5 shrink-0 text-[#EA580C]" strokeWidth={2.5} />
                <select
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="min-h-[48px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-4 text-sm font-bold text-[#111827] sm:w-56"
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
                onClick={() => setSortLowestFirst(!sortLowestFirst)}
                className={`flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border px-5 text-sm font-black transition active:scale-95 ${
                  sortLowestFirst
                    ? 'border-[#059669] bg-[#ECFDF5] text-[#059669]'
                    : 'border-[#E5E7EB] bg-[#FAF9F6] text-[#4B5563]'
                }`}
              >
                <ArrowUpDown className="size-4" strokeWidth={2.5} />
                <span>
                  {sortLowestFirst
                    ? lang === 'hi'
                      ? 'सबसे सस्ता रेट पहले (Lowest Price First) ✓'
                      : 'Sort: Lowest Price First ✓'
                    : lang === 'hi'
                      ? 'नज़दीकी दुकान पहले (Nearest First)'
                      : 'Sort: Nearest Distance First'}
                </span>
              </button>
            </div>
          </section>

          {/* SIDE-BY-SIDE PRICE COMPARISON CARDS */}
          <section className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredListings.map((item) => {
              const stats = groupStats[item.productGroup]
              const isLowest =
                item.inStock && stats && stats.count > 1 && item.price === stats.minPrice
              const savingsVsAvg =
                stats && stats.avgPrice > item.price
                  ? Math.round(stats.avgPrice - item.price)
                  : 0

              return (
                <article
                  key={item.id}
                  className={`flex flex-col justify-between rounded-3xl border-2 bg-white p-5 shadow-sm transition hover:shadow-md ${
                    isLowest ? 'border-[#059669] ring-2 ring-[#ECFDF5]' : 'border-[#E5E7EB]'
                  }`}
                >
                  <div>
                    {/* Top Badges: Lowest Price + Stock */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {isLowest ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#059669] px-3 py-1 text-xs font-black text-white shadow-sm">
                          🏷️ {lang === 'hi' ? 'सबसे सस्ता (Lowest Rate)' : 'Sabse Sasta (Lowest Rate)'}
                        </span>
                      ) : (
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-extrabold text-[#4B5563]">
                          {item.brand}
                        </span>
                      )}

                      {item.inStock ? (
                        <span className="rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-extrabold text-[#059669]">
                          {lang === 'hi' ? 'स्टॉक में' : 'In Stock Today'}
                        </span>
                      ) : (
                        <span className="rounded-full border border-red-200 bg-[#FEF2F2] px-2.5 py-0.5 text-xs font-extrabold text-[#DC2626]">
                          {lang === 'hi' ? 'स्टॉक खत्म' : 'Sold Out'}
                        </span>
                      )}
                    </div>

                    {/* Material Title & Big Bold Rate */}
                    <div className="mt-3 flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-black leading-snug text-[#111827]">
                          {lang === 'hi' ? item.nameHi : item.nameEn}
                        </h3>
                        <p className="text-xs font-bold text-[#4B5563]">
                          {lang === 'hi' ? item.nameEn : item.nameHi}
                        </p>
                      </div>
                      <VoiceButton
                        lang={lang}
                        variant="light"
                        textHi={`${item.nameHi}, रेट ${item.price} रुपये ${item.unit}, दुकान ${item.sellerName}, इलाका ${item.locality}`}
                        textEn={`${item.nameEn}, price ${item.price} rupees ${item.unit}, from ${item.sellerName} in ${item.locality}`}
                        className="px-2.5 py-1 text-xs shrink-0"
                      />
                    </div>

                    {/* Big Bold Price Box */}
                    <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] p-3.5">
                      <div>
                        <div className="text-3xl font-black text-[#111827]">
                          ₹{item.price.toLocaleString('en-IN')}
                        </div>
                        <div className="text-xs font-extrabold text-[#4B5563]">{item.unit}</div>
                      </div>

                      {savingsVsAvg > 0 ? (
                        <span className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1 text-xs font-black text-[#059669]">
                          {lang === 'hi'
                            ? `औसत से ₹${savingsVsAvg} बचत`
                            : `Save ₹${savingsVsAvg} vs avg`}
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-[#4B5563]">
                          Min: {item.minOrderQty} {item.unit.replace('Per ', '')}
                        </span>
                      )}
                    </div>

                    {/* Seller Info */}
                    <div className="mt-3.5 space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-1.5 font-black text-[#111827]">
                        <Store className="size-4 text-[#EA580C]" />
                        <span>{item.sellerName}</span>
                        {item.verifiedDealer && (
                          <span className="inline-flex items-center gap-0.5 rounded-full border border-blue-200 bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-extrabold text-[#2563EB]">
                            <BadgeCheck className="size-3" /> Verified
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 font-semibold text-[#4B5563]">
                        <span>
                          📍 {item.locality} ({item.distanceKm} km)
                        </span>
                        <span>•</span>
                        <span>{item.deliveryInfo}</span>
                      </div>
                    </div>
                  </div>

                  {/* 3 Direct Actions */}
                  <div className="mt-4 space-y-2 border-t border-[#E5E7EB] pt-3.5">
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={`tel:${item.sellerPhone}`}
                        className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl bg-[#059669] px-3 text-sm font-black text-white shadow-sm transition hover:bg-emerald-700 active:scale-95"
                      >
                        <PhoneCall className="size-4" strokeWidth={2.5} />
                        <span>{lang === 'hi' ? 'कॉल करें' : 'Call Seller'}</span>
                      </a>
                      <a
                        href={`https://wa.me/91${item.sellerPhone}?text=${encodeURIComponent(
                          `Namaste ${item.sellerName}, mujhe ${item.nameEn} @ ₹${item.price} (${item.unit}) ke liye order enquiry karni hai (Min Qty: ${item.minOrderQty}).`,
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] px-3 text-sm font-black text-[#059669] transition hover:bg-emerald-100 active:scale-95"
                      >
                        <MessageCircle className="size-4" strokeWidth={2.5} />
                        <span>{lang === 'hi' ? 'WhatsApp' : 'WhatsApp Rate'}</span>
                      </a>
                    </div>

                    <button
                      type="button"
                      disabled={!item.inStock}
                      onClick={() => handleOpenDealModal(item)}
                      className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#EA580C] px-4 text-sm font-black text-white shadow-sm transition hover:bg-orange-700 disabled:opacity-40 active:scale-95"
                    >
                      <Handshake className="size-5" strokeWidth={2.5} />
                      <span>
                        {lang === 'hi' ? '🤝 डील पक्की करें (Lock Deal / Book)' : '🤝 Lock Deal / Book'}
                      </span>
                    </button>
                  </div>
                </article>
              )
            })}
          </section>
        </>
      )}

      {/* MODAL 1: LOCK DEAL / BOOK WITH SELLER */}
      {dealListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border-2 border-[#059669] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <div>
                <h2 className="text-lg font-black text-[#111827]">
                  {lang === 'hi' ? 'डील पक्की करें (Lock Deal)' : 'Lock Deal with Seller'}
                </h2>
                <p className="text-xs font-bold text-[#4B5563]">{dealListing.sellerName}</p>
              </div>
              <button
                type="button"
                onClick={() => setDealListing(null)}
                className="grid size-10 place-items-center rounded-xl bg-gray-100 text-[#4B5563]"
              >
                <X className="size-5" />
              </button>
            </div>

            {confirmedDeal ? (
              <div className="mt-5 rounded-3xl border border-[#A7F3D0] bg-[#ECFDF5] p-6 text-center space-y-3">
                <CheckCircle2 className="mx-auto size-12 text-[#059669]" />
                <span className="inline-block rounded-full bg-[#059669] px-3 py-1 text-xs font-black text-white">
                  DEAL ID: {confirmedDeal.id}
                </span>
                <h3 className="text-xl font-black text-[#111827]">
                  {lang === 'hi'
                    ? 'आपकी डील दुकानदार को भेज दी गई है!'
                    : 'Purchase Inquiry Sent to Seller!'}
                </h3>
                <p className="text-sm font-bold text-[#4B5563]">
                  {confirmedDeal.quantity} × {confirmedDeal.materialName} @ ₹
                  {confirmedDeal.lockedUnitPrice} ={' '}
                  <span className="text-[#111827]">
                    ₹{confirmedDeal.totalEstimatedValue.toLocaleString('en-IN')}
                  </span>
                </p>
                {confirmedDeal.unloadingLabourNeeded && (
                  <p className="text-xs font-black text-[#EA580C]">
                    👷 Unloading Mazdoor Request Attached
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => setDealListing(null)}
                  className="mt-2 min-h-[52px] w-full rounded-2xl bg-[#1E293B] text-sm font-black text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitDeal} className="mt-4 space-y-4">
                <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] p-3.5 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-black text-[#111827]">{dealListing.nameEn}</div>
                    <div className="text-xs font-bold text-[#059669]">
                      Locked Rate: ₹{dealListing.price} / {dealListing.unit}
                    </div>
                  </div>
                  <div className="text-right font-black text-lg text-[#111827]">
                    ₹{(dealQty * dealListing.price).toLocaleString('en-IN')}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-[#4B5563]">
                    {lang === 'hi'
                      ? `मात्रा चुनें (Min: ${dealListing.minOrderQty})`
                      : `Quantity (Min: ${dealListing.minOrderQty})`}
                  </label>
                  <div className="mt-1.5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setDealQty((q) => Math.max(dealListing.minOrderQty, q - 5))
                      }
                      className="grid size-12 place-items-center rounded-xl border border-[#E5E7EB] bg-[#FAF9F6]"
                    >
                      <Minus className="size-5" />
                    </button>
                    <input
                      type="number"
                      min={dealListing.minOrderQty}
                      value={dealQty}
                      onChange={(e) =>
                        setDealQty(Math.max(1, Number(e.target.value) || dealListing.minOrderQty))
                      }
                      className="min-h-[48px] flex-1 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] text-center text-lg font-black text-[#111827]"
                    />
                    <button
                      type="button"
                      onClick={() => setDealQty((q) => q + 5)}
                      className="grid size-12 place-items-center rounded-xl bg-[#059669] text-white"
                    >
                      <Plus className="size-5" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder={lang === 'hi' ? 'आपका नाम *' : 'Your Name *'}
                    className="min-h-[48px] rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3.5 text-sm font-bold text-[#111827]"
                  />
                  <input
                    type="tel"
                    required
                    minLength={10}
                    maxLength={10}
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder={lang === 'hi' ? '10 अंकों का मोबाइल *' : '10-Digit Mobile *'}
                    className="min-h-[48px] rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3.5 text-sm font-black text-[#111827]"
                  />
                </div>

                <input
                  type="text"
                  required
                  value={siteAddress}
                  onChange={(e) => setSiteAddress(e.target.value)}
                  placeholder={lang === 'hi' ? 'साइट का पता / सेक्टर *' : 'Site Address / Sector *'}
                  className="min-h-[48px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3.5 text-sm font-bold text-[#111827]"
                />

                <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[#FED7AA] bg-[#FFF7ED] p-3.5">
                  <input
                    type="checkbox"
                    checked={needUnloadingLabour}
                    onChange={(e) => setNeedUnloadingLabour(e.target.checked)}
                    className="size-5 accent-[#EA580C]"
                  />
                  <span className="text-xs font-black text-[#111827] flex items-center gap-1.5">
                    <HardHat className="size-4 text-[#EA580C]" />
                    {lang === 'hi'
                      ? 'साथ में अनलोडिंग मज़दूर भी चाहिए?'
                      : 'Saath me Unloading Mazdoor bhi chahiye?'}
                  </span>
                </label>

                <button
                  type="submit"
                  className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[#EA580C] text-base font-black text-white shadow hover:bg-orange-700"
                >
                  <Handshake className="size-5" />
                  <span>
                    {lang === 'hi' ? 'डील पक्की करें और भेजें' : 'Send Purchase Inquiry to Seller'}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL 2: POST SELLER MATERIAL & DAILY RATE */}
      {showSellerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border-2 border-[#EA580C] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <div>
                <h2 className="text-lg font-black text-[#111827]">
                  {lang === 'hi'
                    ? 'अपना मटेरियल व आज का रेट डालें'
                    : 'Post Material & Daily Rate (Seller)'}
                </h2>
                <p className="text-xs font-bold text-[#4B5563]">
                  {lang === 'hi' ? 'सीधे खरीदारों को दिखें' : 'Go live for local buyers immediately'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSellerModal(false)}
                className="grid size-10 place-items-center rounded-xl bg-gray-100 text-[#4B5563]"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitSellerListing} className="mt-4 space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={sellerName}
                  onChange={(e) => setSellerName(e.target.value)}
                  placeholder="Shop / Depot Name *"
                  className="min-h-[48px] rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3.5 text-sm font-bold text-[#111827]"
                />
                <input
                  type="tel"
                  required
                  minLength={10}
                  maxLength={10}
                  value={sellerPhone}
                  onChange={(e) => setSellerPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="Seller Mobile (10 digits) *"
                  className="min-h-[48px] rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3.5 text-sm font-black text-[#111827]"
                />
              </div>

              <input
                type="text"
                required
                value={matNameEn}
                onChange={(e) => setMatNameEn(e.target.value)}
                placeholder="Material Name (e.g. UltraTech PPC Cement 50kg) *"
                className="min-h-[48px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3.5 text-sm font-bold text-[#111827]"
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={matBrand}
                  onChange={(e) => setMatBrand(e.target.value)}
                  placeholder="Brand (e.g. UltraTech)"
                  className="min-h-[48px] rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3.5 text-sm font-bold text-[#111827]"
                />
                <select
                  value={matCategory}
                  onChange={(e) =>
                    setMatCategory(e.target.value as Exclude<MaterialCategory, 'all'>)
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

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-[11px] font-black text-[#4B5563]">Unit</label>
                  <select
                    value={matUnit}
                    onChange={(e) => setMatUnit(e.target.value)}
                    className="mt-1 min-h-[46px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-2.5 text-xs font-bold text-[#111827]"
                  >
                    <option value="Per Bag">Per Bag</option>
                    <option value="Per Quintal">Per Quintal</option>
                    <option value="Per 1000 Bricks">Per 1000 Bricks</option>
                    <option value="Per 100 Cu.Ft">Per 100 Cu.Ft</option>
                    <option value="Per Sq.Ft">Per Sq.Ft</option>
                    <option value="Per 20L Bucket">Per 20L Bucket</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-black text-[#4B5563]">Today Rate (₹)</label>
                  <input
                    type="number"
                    min={1}
                    value={matPrice}
                    onChange={(e) => setMatPrice(Number(e.target.value))}
                    className="mt-1 min-h-[46px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3 text-sm font-black text-[#059669]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-black text-[#4B5563]">Min Qty</label>
                  <input
                    type="number"
                    min={1}
                    value={matMinQty}
                    onChange={(e) => setMatMinQty(Number(e.target.value))}
                    className="mt-1 min-h-[46px] w-full rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3 text-sm font-black text-[#111827]"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  value={sellerLocality}
                  onChange={(e) => setSellerLocality(e.target.value)}
                  className="min-h-[48px] rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3 text-sm font-bold text-[#111827]"
                >
                  {LOCALITIES.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={matDelivery}
                  onChange={(e) => setMatDelivery(e.target.value)}
                  placeholder="Delivery Info (e.g. Same-day Tempo)"
                  className="min-h-[48px] rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] px-3.5 text-sm font-bold text-[#111827]"
                />
              </div>

              <button
                type="submit"
                className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[#EA580C] text-base font-black text-white shadow hover:bg-orange-700"
              >
                <Plus className="size-5" />
                <span>Publish My Rate Live</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
