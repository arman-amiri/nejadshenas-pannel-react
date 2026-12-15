import { AdStatus } from '../types/ad'
import type { AdStatusValue } from '../types/ad'

export const adStatusLabels: Record<AdStatusValue, string> = {
  [AdStatus.CREATED]: 'تازه ساخته شده',
  [AdStatus.UPDATED]: 'ویرایش شده',
  [AdStatus.DELETED]: 'حذف شده',
  [AdStatus.EXPIRED]: 'منقضی شده',
  [AdStatus.REPORTED]: 'گزارش شده',
  [AdStatus.PUBLISHED]: 'منتشر شده',
  [AdStatus.REJECTED]: 'رد شده',
  [AdStatus.PAID]: 'پرداخت شده',
}

export function getAdStatusLabel(status: string): string {
  switch (status) {
    case AdStatus.CREATED:
    case AdStatus.UPDATED:
    case AdStatus.DELETED:
    case AdStatus.EXPIRED:
    case AdStatus.REPORTED:
    case AdStatus.PUBLISHED:
    case AdStatus.REJECTED:
    case AdStatus.PAID:
      return adStatusLabels[status]
    default:
      return status
  }
}
