export type Language = 'hi' | 'en'

export type VerticalMode = 'labour' | 'material' | 'admin'

export type LabourSubView = 'home' | 'hirer' | 'worker'

export type SkillId =
  | 'rajmistri'
  | 'mazdoor'
  | 'painter'
  | 'plumber'
  | 'electrician'
  | 'carpenter'

export interface SkillMeta {
  id: SkillId
  nameHi: string
  nameEn: string
  startingRate: number
  colorBg: string
  colorText: string
  colorBorder: string
}

export interface Worker {
  id: string
  name: string
  skill: SkillId
  dailyRate: number
  experienceYears: number
  locality: string
  phone: string
  photo: string
  availableToday: boolean
  kycVerified: boolean
}

export interface JobPost {
  id: string
  titleHi: string
  titleEn: string
  skill: SkillId
  workersNeeded: number
  dailyWage: number
  locality: string
  durationDays: number
  hirerName: string
  hirerPhone: string
  postedAgoHi: string
  postedAgoEn: string
  status: 'open' | 'filled'
}

export interface Hirer {
  id: string
  name: string
  businessOrType: string
  locality: string
  phone: string
  jobsPosted: number
  verified: boolean
}

// --- OPEN P2P MATERIAL MARKETPLACE TYPES ---

export type MaterialCategory =
  | 'all'
  | 'cement'
  | 'steel'
  | 'bricks'
  | 'sand'
  | 'tiles'
  | 'paints'
  | 'plumbing'

export interface MaterialCategoryMeta {
  id: MaterialCategory
  nameHi: string
  nameEn: string
}

export interface SellerMaterialListing {
  id: string
  productGroup: string // Used to group identical items across sellers for price comparison
  nameHi: string
  nameEn: string
  brand: string
  category: Exclude<MaterialCategory, 'all'>
  unit: string // e.g. "Per Bag", "Per Quintal", "Per 1000 Bricks", "Per Sq.Ft"
  price: number
  minOrderQty: number
  deliveryInfo: string
  sellerName: string
  sellerPhone: string
  locality: string
  distanceKm: number
  verifiedDealer: boolean
  inStock: boolean
  isMySellerListing?: boolean
}

export type DealStatus = 'Inquiry Sent' | 'Seller Confirmed' | 'Delivered'

export interface BuyerSellerDeal {
  id: string
  listingId: string
  buyerName: string
  buyerPhone: string
  siteAddress: string
  sellerName: string
  sellerPhone: string
  materialName: string
  unit: string
  quantity: number
  lockedUnitPrice: number
  totalEstimatedValue: number
  unloadingLabourNeeded: boolean
  status: DealStatus
  createdAt: string
}
