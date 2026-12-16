import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getReportedAds } from '../../../services/adService'
import type { ReportedAd } from '../../../types/ad'
import { paths } from '../../../routes/paths'
import { Button } from '../../../components/ui/Button'

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('fa-IR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function ReportedAdsPage() {
  const [reports, setReports] = useState<ReportedAd[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1)

  useEffect(() => {
    const controller = new AbortController()

    async function loadReports() {
      setIsLoading(true)
      setError('')
      try {
        const response = await getReportedAds(page, 20, controller.signal)
        setReports(response.data.items)
        setTotal(response.data.pagination.total)
        setTotalPages(response.data.pagination.totalPages)
      } catch {
        if (!controller.signal.aborted) {
          setError('دریافت فهرست آگهی‌های گزارش‌شده با خطا مواجه شد.')
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    void loadReports()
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
          <h1 className="text-xl font-bold text-text">آگهی‌های گزارش‌شده</h1>
        </div>
        {!isLoading && !error && (
          <span className="rounded-full bg-light-blue px-3 py-1 text-sm text-primary">{total} گزارش</span>
        )}
      </div>

      {isLoading && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" aria-live="polite">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-36 animate-pulse rounded-2xl border border-border bg-surface-muted" />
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

      {!isLoading && !error && reports.length === 0 && (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center text-text-secondary">
          آگهی گزارش‌شده‌ای وجود ندارد.
        </div>
      )}

      {!isLoading && !error && reports.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reports.map((report) => (
            <Link
              key={report.id}
              to={`${paths.reportedAds}/${encodeURIComponent(report.ad.shortLink)}`}
              className="flex min-h-36 flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-sm transition hover:border-primary/30"
            >
              <div>
                <h2 className="mb-3 line-clamp-2 font-bold text-text">{report.ad.title}</h2>
                <p className="text-sm text-text-secondary">
                  دلیل گزارش: <span className="font-medium text-error">{report.reason}</span>
                </p>
              </div>
              {formatDate(report.createdAt) && (
                <p className="mt-4 text-xs text-text-muted">گزارش‌شده در {formatDate(report.createdAt)}</p>
              )}
            </Link>
          ))}
        </div>
      )}

      {!isLoading && !error && totalPages > 1 && (
        <nav className="mt-6 flex items-center justify-center gap-2" aria-label="صفحه‌بندی آگهی‌های گزارش‌شده">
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
