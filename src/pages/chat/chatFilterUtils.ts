import type { PanelChatFilters } from '../../types/panelChat'

export interface ChatFilterFormValues {
  chatId: string
  userId: string
  mobile: string
  fromDate: string
  toDate: string
}

export const emptyChatFilterValues: ChatFilterFormValues = {
  chatId: '',
  userId: '',
  mobile: '',
  fromDate: '',
  toDate: '',
}

export function readChatFilterFormValues(params: URLSearchParams): ChatFilterFormValues {
  return {
    chatId: params.get('chatId') ?? '',
    userId: params.get('userId') ?? '',
    mobile: params.get('mobile') ?? '',
    fromDate: params.get('fromDate') ?? '',
    toDate: params.get('toDate') ?? '',
  }
}

export function parsePanelChatFilters(params: URLSearchParams): PanelChatFilters {
  const filters: PanelChatFilters = {}
  const chatId = params.get('chatId')?.trim()
  if (chatId) filters.chatId = chatId

  const userId = Number(params.get('userId'))
  if (Number.isInteger(userId) && userId > 0) filters.userId = userId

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

export function createChatFilterSearchParams(values: ChatFilterFormValues): URLSearchParams {
  const params = new URLSearchParams()
  if (values.chatId.trim()) params.set('chatId', values.chatId.trim())
  if (values.userId.trim()) params.set('userId', values.userId.trim())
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

export function parseChatPickerDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  if (
    date.getFullYear() !== year
    || date.getMonth() !== month - 1
    || date.getDate() !== day
  ) {
    return null
  }
  return date
}

export function formatChatPickerDate(date: Date | null): string {
  if (!date) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
