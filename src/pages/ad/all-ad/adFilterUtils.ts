import { AdStatus } from '../../../types/ad'
import type { AdStatusValue, PanelAdFilters } from '../../../types/ad'

export interface AdFilterFormValues {
  id: string
  categoryId: string
  locationId: string
  creatorId: string
  publishByUserId: string
  showMobile: string
  activeChat: string
  status: string
  price: string
  priceType: string
  isPremium: string
  isPremiumRequested: string
  description: string
  title: string
}

export const emptyAdFilterValues: AdFilterFormValues = {
  id: '',
  categoryId: '',
  locationId: '',
  creatorId: '',
  publishByUserId: '',
  showMobile: '',
  activeChat: '',
  status: '',
  price: '',
  priceType: '',
  isPremium: '',
  isPremiumRequested: '',
  description: '',
  title: '',
}

export function readAdFilterFormValues(searchParams: URLSearchParams): AdFilterFormValues {
  return {
    id: searchParams.get('id') ?? '',
    categoryId: searchParams.get('categoryId') ?? '',
    locationId: searchParams.get('locationId') ?? '',
    creatorId: searchParams.get('creatorId') ?? '',
    publishByUserId: searchParams.get('publishByUserId') ?? '',
    showMobile: searchParams.get('showMobile') ?? '',
    activeChat: searchParams.get('activeChat') ?? '',
    status: searchParams.get('status') ?? '',
    price: searchParams.get('price') ?? '',
    priceType: searchParams.get('priceType') ?? '',
    isPremium: searchParams.get('isPremium') ?? '',
    isPremiumRequested: searchParams.get('isPremiumRequested') ?? '',
    description: searchParams.get('description') ?? '',
    title: searchParams.get('title') ?? '',
  }
}

function parseInteger(value: string | null): number | undefined {
  if (!value) return undefined
  const parsedValue = Number(value)
  return Number.isInteger(parsedValue) && parsedValue >= 1 ? parsedValue : undefined
}

function parsePrice(value: string | null): number | undefined {
  if (!value) return undefined
  const parsedValue = Number(value)
  return Number.isFinite(parsedValue) ? parsedValue : undefined
}

function parseBoolean(value: string | null): boolean | undefined {
  if (value === 'true') return true
  if (value === 'false') return false
  return undefined
}

function isAdStatus(value: string): value is AdStatusValue {
  return Object.values(AdStatus).some((status) => status === value)
}

export function parsePanelAdFilters(searchParams: URLSearchParams): PanelAdFilters {
  const filters: PanelAdFilters = {}
  const id = parseInteger(searchParams.get('id'))
  const categoryId = parseInteger(searchParams.get('categoryId'))
  const locationId = parseInteger(searchParams.get('locationId'))
  const creatorId = parseInteger(searchParams.get('creatorId'))
  const publishByUserId = parseInteger(searchParams.get('publishByUserId'))
  const price = parsePrice(searchParams.get('price'))
  const showMobile = parseBoolean(searchParams.get('showMobile'))
  const activeChat = parseBoolean(searchParams.get('activeChat'))
  const isPremium = parseBoolean(searchParams.get('isPremium'))
  const isPremiumRequested = parseBoolean(searchParams.get('isPremiumRequested'))
  const status = searchParams.get('status')
  const priceType = searchParams.get('priceType')
  const description = searchParams.get('description')?.trim()
  const title = searchParams.get('title')?.trim()

  if (id !== undefined) filters.id = id
  if (categoryId !== undefined) filters.categoryId = categoryId
  if (locationId !== undefined) filters.locationId = locationId
  if (creatorId !== undefined) filters.creatorId = creatorId
  if (publishByUserId !== undefined) filters.publishByUserId = publishByUserId
  if (price !== undefined) filters.price = price
  if (showMobile !== undefined) filters.showMobile = showMobile
  if (activeChat !== undefined) filters.activeChat = activeChat
  if (isPremium !== undefined) filters.isPremium = isPremium
  if (isPremiumRequested !== undefined) filters.isPremiumRequested = isPremiumRequested
  if (status && isAdStatus(status)) filters.status = status
  if (priceType === 'contract' || priceType === 'free') filters.priceType = priceType
  if (description) filters.description = description
  if (title) filters.title = title

  return filters
}

export function createAdFilterSearchParams(values: AdFilterFormValues): URLSearchParams {
  const searchParams = new URLSearchParams()

  for (const [key, value] of Object.entries(values)) {
    const trimmedValue = value.trim()
    if (trimmedValue) searchParams.set(key, trimmedValue)
  }

  return searchParams
}
