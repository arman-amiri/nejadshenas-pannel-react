import type { Ad } from '../../../types/ad'
import { getAdStatusLabel } from '../../../utils/adStatus'

interface AllAdCardProps {
  ad: Ad
}

function getImageUrl(ad: Ad): string | null {
  return ad.mainImage?.url ?? ad.mainImage?.path ?? ad.mainImage?.src
    ?? ad.files.find((file) => file.url || file.path || file.src)?.url
    ?? ad.files.find((file) => file.url || file.path || file.src)?.path
    ?? ad.files.find((file) => file.url || file.path || file.src)?.src
    ?? null
}

function formatPrice(ad: Ad): string {
  if (ad.priceType === 'free') return 'رایگان'
  if (ad.priceType === 'agreement') return 'توافقی'

  const price = Number(ad.price)
  if (!Number.isFinite(price)) return ad.price
  return new Intl.NumberFormat('fa-IR').format(price) + ' تومان'
}

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('fa-IR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function AllAdCard({ ad }: AllAdCardProps) {
  const imageUrl = getImageUrl(ad)

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
      {imageUrl ? (
        <img src={imageUrl} alt={ad.title} className="h-44 w-full object-cover" />
      ) : (
        <div className="flex h-44 items-center justify-center bg-surface-muted text-text-subtle">
          بدون تصویر
        </div>
      )}
      <div className="space-y-2 p-5 text-sm">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-bold text-text">{ad.title}</h2>
          {ad.isPremium && (
            <span className="shrink-0 rounded-full bg-primary/10 px-2 py-1 text-xs text-primary">ویژه</span>
          )}
        </div>
        <p className="line-clamp-2 min-h-10 leading-5 text-text-secondary">{ad.description}</p>
        <p className="font-medium text-primary">{formatPrice(ad)}</p>
        <p className="text-text-secondary">وضعیت: {getAdStatusLabel(ad.status)}</p>
        <p className="text-text-secondary">دسته: {ad.category.title}</p>
        <p className="text-text-secondary">موقعیت: {ad.location.title}</p>
        <p className="text-text-secondary">ثبت‌شده توسط: {ad.user.name} {ad.user.family}</p>
        {formatDate(ad.createdAt) && (
          <p className="text-text-muted">تاریخ ثبت: {formatDate(ad.createdAt)}</p>
        )}
      </div>
    </article>
  )
}
