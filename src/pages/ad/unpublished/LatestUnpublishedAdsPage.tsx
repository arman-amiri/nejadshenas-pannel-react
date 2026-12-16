import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getLatestUnpublishedAds } from '../../../services/adService'
import type { Ad } from '../../../types/ad'
import { paths } from '../../../routes/paths'
import { Button } from '../../../components/ui/Button'
import { getAdStatusLabel } from '../../../utils/adStatus'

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

export function LatestUnpublishedAdsPage() {
  const [ads, setAds] = useState<Ad[]>([])
  const [total, setTotal] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    const controller = new AbortController()

    async function loadAds() {
      setIsLoading(true)
      setError('')
      try {
        const response = await getLatestUnpublishedAds(page, 20, controller.signal)
        setAds(response.data.items)
        setTotal(response.data.pagination.total)
        setTotalPages(response.data.pagination.totalPages)
      } catch {
        if (!controller.signal.aborted) {
          setError('دریافت فهرست آگهی‌ها با خطا مواجه شد.')
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    void loadAds()
    return () => controller.abort()
  }, [page, retryCount])

  function goToPage(nextPage: number) {
    setSearchParams({ page: String(nextPage) })
  }

  return (
    <section className="mx-auto max-w-5xl p-4 md:p-8">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <Link to={paths.ads} className="mb-1 inline-block text-sm text-primary">← بازگشت به آگهی‌ها</Link>
          <h1 className="text-xl font-bold text-text">آگهی‌های در انتظار تایید</h1>
        </div>
        {!isLoading && !error && (
          <span className="rounded-full bg-light-blue px-3 py-1 text-sm text-primary">{total} آگهی</span>
        )}
      </div>

      {isLoading && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" aria-live="polite">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-64 animate-pulse rounded-2xl border border-border bg-surface-muted" />
          ))}
        </div>
      )}

      {!isLoading && error && (
        <div className="rounded-2xl border border-error/20 bg-surface p-6 text-center" role="alert">
          <p className="mb-4 text-error">{error}</p>
          <div className="mx-auto max-w-40">
            <Button onClick={() => setRetryCount((count) => count + 1)}>تلاش مجدد</Button>
          </div>
        </div>
      )}

      {!isLoading && !error && ads.length === 0 && (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center text-text-secondary">
          آگهی در انتظار تاییدی وجود ندارد.
        </div>
      )}

      {!isLoading && !error && ads.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ads.map((ad) => {
            const imageUrl = getImageUrl(ad)
            return (
              <Link
                key={ad.id}
                to={`${paths.latestUnpublishedAds}/${encodeURIComponent(ad.shortLink)}`}
                className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition hover:border-primary/30"
              >
                {imageUrl ? (
                  <img src={imageUrl} alt={ad.title} className="h-44 w-full object-cover" />
                ) : (
                  <div className="flex h-44 items-center justify-center bg-surface-muted text-text-subtle" aria-label="تصویر آگهی موجود نیست">
                    بدون تصویر
                  </div>
                )}
                <div className="p-5">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <h2 className="line-clamp-2 font-bold text-text">{ad.title}</h2>
                    {ad.isPremium && (
                      <span className="shrink-0 rounded-full bg-primary/10 px-2 py-1 text-xs text-primary">ویژه</span>
                    )}
                  </div>
                  <p className="mb-3 line-clamp-2 min-h-10 text-sm leading-5 text-text-secondary">{ad.description}</p>
                  <div className="space-y-1.5 text-sm">
                    <p className="font-medium text-primary">{formatPrice(ad)}</p>
                    <p className="text-text-secondary">
                      وضعیت: <span className="font-medium text-text">{getAdStatusLabel(ad.status)}</span>
                    </p>
                    <p className="text-text-secondary">دسته: {ad.category.title}</p>
                    <p className="text-text-secondary">موقعیت: {ad.location.title}</p>
                    <p className="text-text-secondary">ثبت‌شده توسط: {ad.user.name} {ad.user.family}</p>
                    {formatDate(ad.createdAt) && (
                      <p className="text-text-muted">تاریخ ثبت: {formatDate(ad.createdAt)}</p>
                    )}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      {!isLoading && !error && totalPages > 1 && (
        <nav className="mt-6 flex items-center justify-center gap-2" aria-label="صفحه‌بندی آگهی‌ها">
          <Button
            variant="outline"
            className="w-auto px-4"
            disabled={page <= 1}
            onClick={() => goToPage(page - 1)}
          >
            قبلی
          </Button>
          {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
            <Button
              key={pageNumber}
              variant={pageNumber === page ? 'primary' : 'outline'}
              className="w-12 px-0"
              onClick={() => goToPage(pageNumber)}
              aria-label={`صفحه ${pageNumber}`}
              aria-current={pageNumber === page ? 'page' : undefined}
            >
              {new Intl.NumberFormat('fa-IR').format(pageNumber)}
            </Button>
          ))}
          <Button
            variant="outline"
            className="w-auto px-4"
            disabled={page >= totalPages}
            onClick={() => goToPage(page + 1)}
          >
            بعدی
          </Button>
        </nav>
      )}
    </section>
  )
}
