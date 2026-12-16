export interface AdCategory {
  id: number
  parentId: number | null
  title: string
  slug: string
  priority: number
  active: number
}

export interface AdLocation {
  id: number
  title: string
  type: string
  parent: number | null
  latitude: number
  longitude: number
}

export interface AdCreator {
  id: number
  mobile: string
  name: string
  family: string
  status: string
  chatEnabled: boolean
  canCreateAd: boolean
}

export interface AdFile {
  id: number
  url?: string
  path?: string
  src?: string
}

export interface Ad {
  id: number
  createdAt: string
  title: string
  status: string
  shortLink: string
  price: string
  priceType: 'free' | 'fixed' | 'agreement' | string
  description: string
  isPremium: boolean
  isPremiumRequested: boolean
  tags: string[]
  expiresAt: string
  publishAt: string
  latitude: number | null
  longitude: number | null
  files: AdFile[]
  mainImage: AdFile | null
  video: AdFile | null
  category: AdCategory
  location: AdLocation
  user: AdCreator
}

export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface LatestUnpublishedAdsData {
  items: Ad[]
  pagination: Pagination
}

export interface LatestUnpublishedAdsResponse {
  statusCode: number
  message: string
  data: LatestUnpublishedAdsData
}

export interface AdDetailResponse {
  statusCode: number
  message: string
  data: Ad
}

export const AdStatus = {
  CREATED: 'created',
  UPDATED: 'updated',
  DELETED: 'deleted',
  EXPIRED: 'expired',
  REPORTED: 'reported',
  PUBLISHED: 'published',
  REJECTED: 'rejected',
  PAID: 'paid',
} as const

export type AdStatusValue = (typeof AdStatus)[keyof typeof AdStatus]

export interface PanelAdFilters {
  id?: number
  categoryId?: number
  locationId?: number
  creatorId?: number
  publishByUserId?: number
  showMobile?: boolean
  activeChat?: boolean
  status?: AdStatusValue
  price?: number
  priceType?: 'contract' | 'free'
  isPremium?: boolean
  isPremiumRequested?: boolean
  description?: string
  title?: string
}

export interface AllAdsResponse {
  statusCode: number
  message: string
  data: {
    items: Ad[]
    pagination: Pagination
  }
}

export interface UpdateAdStatusPayload {
  status: AdStatusValue
  reason?: string
}

export interface ReportedAdSummary {
  id: number
  title: string
  shortLink: string
}

export interface ReportedAd {
  id: number
  reason: string
  createdAt: string
  ad: ReportedAdSummary
}

export interface ReportedAdsData {
  items: ReportedAd[]
  pagination: Pagination
}

export interface ReportedAdsResponse {
  statusCode: number
  message: string
  data: ReportedAdsData
}
