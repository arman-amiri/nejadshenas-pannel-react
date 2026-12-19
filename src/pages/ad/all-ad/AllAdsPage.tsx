import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getAllAds } from '../../../services/adService'
import type { Ad } from '../../../types/ad'
import { paths } from '../../../routes/paths'
import { Button } from '../../../components/ui/Button'
import { AdFilters } from './AdFilters'
import { AllAdCard } from './AllAdCard'
import {
  createAdFilterSearchParams,
  parsePanelAdFilters,
  readAdFilterFormValues,
} from './adFilterUtils'
import type { AdFilterFormValues } from './adFilterUtils'

const pageSize = 20

export function AllAdsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryString = searchParams.toString()
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1)
  const [ads, setAds] = useState<Ad[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadAds() {
      setIsLoading(true)
      setError('')
      try {
        const params = new URLSearchParams(queryString)
        const response = await getAllAds(
          page,
          pageSize,
          parsePanelAdFilters(params),
          controller.signal,
        )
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
  }, [page, queryString, retryCount])

  function resetFilters() {
    setSearchParams(new URLSearchParams())
  }

  function handleSearch(values: AdFilterFormValues) {
    setSearchParams(createAdFilterSearchParams(values))
  }

  function goToPage(nextPage: number) {
    const nextParams = new URLSearchParams(searchParams)
    if (nextPage <= 1) nextParams.delete('page')
    else nextParams.set('page', String(nextPage))
    setSearchParams(nextParams)
  }

  return (
    <section className="mx-auto max-w-6xl p-4 md:p-8">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <Link to={paths.ads} className="mb-1 inline-block text-sm text-primary">← بازگشت به آگهی‌ها</Link>
          <h1 className="text-xl font-bold text-text">تمامی آگهی‌ها</h1>
        </div>
        {!isLoading && !error && (
          <span className="rounded-full bg-light-blue px-3 py-1 text-sm text-primary">
            {total} آگهی
          </span>
        )}
      </div>

      <AdFilters
        key={queryString}
        initialValues={readAdFilterFormValues(new URLSearchParams(queryString))}
        onApply={handleSearch}
        onReset={resetFilters}
      />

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
          آگهی‌ای با این مشخصات پیدا نشد.
        </div>
      )}

      {!isLoading && !error && ads.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ads.map((ad) => (
            <AllAdCard
              key={ad.id}
              ad={ad}
              onRejected={(adId) => {
                setAds((currentAds) => currentAds.map((currentAd) => (
                  currentAd.id === adId
                    ? { ...currentAd, status: 'rejected' }
                    : currentAd
                )))
              }}
            />
          ))}
        </div>
      )}

      {!isLoading && !error && totalPages > 1 && (
        <nav className="mt-6 flex items-center justify-center gap-2" aria-label="صفحه‌بندی تمامی آگهی‌ها">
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
