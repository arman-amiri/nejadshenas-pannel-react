import type { PanelUserListFilters } from '../../../types/panelUser'

export interface UserFilterFormValues {
  id: string
  mobile: string
  name: string
  family: string
  status: string
  chatEnabled: string
  canCreateAd: string
}

export const emptyUserFilterValues: UserFilterFormValues = {
  id: '',
  mobile: '',
  name: '',
  family: '',
  status: '',
  chatEnabled: '',
  canCreateAd: '',
}

export function readUserFilterFormValues(searchParams: URLSearchParams): UserFilterFormValues {
  return {
    id: searchParams.get('id') ?? '',
    mobile: searchParams.get('mobile') ?? '',
    name: searchParams.get('name') ?? '',
    family: searchParams.get('family') ?? '',
    status: searchParams.get('status') ?? '',
    chatEnabled: searchParams.get('chatEnabled') ?? '',
    canCreateAd: searchParams.get('canCreateAd') ?? '',
  }
}

export function parsePanelUserFilters(searchParams: URLSearchParams): PanelUserListFilters {
  const filters: PanelUserListFilters = {}
  const idValue = searchParams.get('id')
  const id = idValue ? Number(idValue) : undefined
  const mobile = searchParams.get('mobile')?.trim()
  const name = searchParams.get('name')?.trim()
  const family = searchParams.get('family')?.trim()
  const status = searchParams.get('status')?.trim()
  const chatEnabledValue = searchParams.get('chatEnabled')
  const canCreateAdValue = searchParams.get('canCreateAd')

  if (id !== undefined && Number.isInteger(id) && id > 0) filters.id = id
  if (mobile) filters.mobile = mobile
  if (name) filters.name = name
  if (family) filters.family = family
  if (status) filters.status = status
  if (chatEnabledValue === 'true') filters.chatEnabled = true
  if (chatEnabledValue === 'false') filters.chatEnabled = false
  if (canCreateAdValue === 'true') filters.canCreateAd = true
  if (canCreateAdValue === 'false') filters.canCreateAd = false

  return filters
}

export function createUserFilterSearchParams(values: UserFilterFormValues): URLSearchParams {
  const searchParams = new URLSearchParams()

  for (const [key, value] of Object.entries(values)) {
    const trimmedValue = value.trim()
    if (trimmedValue) searchParams.set(key, trimmedValue)
  }

  return searchParams
}
