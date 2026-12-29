import type { PaymentFilters } from '../../types/payment'

export interface PaymentFilterFormValues {
  status: string
  userId: string
  adId: string
  mobile: string
  fromDate: string
  toDate: string
}

export const emptyPaymentFilterValues: PaymentFilterFormValues = {
  status: '',
  userId: '',
  adId: '',
  mobile: '',
  fromDate: '',
  toDate: '',
}

export function readPaymentFilterFormValues(
  params: URLSearchParams,
): PaymentFilterFormValues {
  return {
    status: params.get('status') ?? '',
    userId: params.get('userId') ?? '',
    adId: params.get('adId') ?? '',
    mobile: params.get('mobile') ?? '',
    fromDate: params.get('fromDate') ?? '',
    toDate: params.get('toDate') ?? '',
  }
}

export function parsePaymentFilters(params: URLSearchParams): PaymentFilters {
  const filters: PaymentFilters = {}
  const status = params.get('status')
  if (status === 'pending' || status === 'paid' || status === 'failed') {
    filters.status = status
  }

  const userId = Number(params.get('userId'))
  if (Number.isInteger(userId) && userId > 0) filters.userId = userId

  const adId = Number(params.get('adId'))
  if (Number.isInteger(adId) && adId > 0) filters.adId = adId

  const mobile = params.get('mobile')?.trim()
  if (mobile) filters.mobile = mobile

  const fromDate = params.get('fromDate')
  if (fromDate) {
    const boundary = dateBoundaryIso(fromDate, false)
    if (boundary) filters.fromDate = boundary
  }

  const toDate = params.get('toDate')
  if (toDate) {
    const boundary = dateBoundaryIso(toDate, true)
    if (boundary) filters.toDate = boundary
  }

  return filters
}

export function createPaymentFilterSearchParams(
  values: PaymentFilterFormValues,
): URLSearchParams {
  const params = new URLSearchParams()
  if (values.status) params.set('status', values.status)
  if (values.userId.trim()) params.set('userId', values.userId.trim())
  if (values.adId.trim()) params.set('adId', values.adId.trim())
  if (values.mobile.trim()) params.set('mobile', values.mobile.trim())
  if (values.fromDate) params.set('fromDate', values.fromDate)
  if (values.toDate) params.set('toDate', values.toDate)
  return params
}

function dateBoundaryIso(value: string, endOfDay: boolean): string | undefined {
  const dateParts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!dateParts) return undefined

  const year = Number(dateParts[1])
  const month = Number(dateParts[2])
  const day = Number(dateParts[3])
  const date = new Date(`${value}T${endOfDay ? '23:59:59.999' : '00:00:00'}`)
  if (
    Number.isNaN(date.getTime())
    || date.getFullYear() !== year
    || date.getMonth() !== month - 1
    || date.getDate() !== day
  ) {
    return undefined
  }
  return date.toISOString()
}
