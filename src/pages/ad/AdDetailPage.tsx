import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getAdByShortLink, updateAdStatus } from '../../services/adService'
import { AdStatus } from '../../types/ad'
import type { Ad, AdStatusValue } from '../../types/ad'
import { paths } from '../../routes/paths'
import { Button } from '../../components/ui/Button'
import { Textarea } from '../../components/ui/Textarea'
import { Modal } from '../../components/ui/Modal'
import { getAdStatusLabel } from '../../utils/adStatus'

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

export function AdDetailPage() {
  const { shortLink } = useParams<{ shortLink: string }>()
  const [ad, setAd] = useState<Ad | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [pendingStatus, setPendingStatus] = useState<AdStatusValue | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [rejectReasonError, setRejectReasonError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  console.log('dvdvdvdv');
  useEffect(() => {
    if (!shortLink) return
    const routeShortLink = shortLink
    const controller = new AbortController()

    async function loadAd() {
      setIsLoading(true)
      setError('')
      try {
        const response = await getAdByShortLink(routeShortLink, controller.signal)
        console.log('Ad data:', response.data) // Log the ad data for debugging
        setAd(response.data)
      } catch {
        if (!controller.signal.aborted) setError('دریافت اطلاعات آگهی با خطا مواجه شد.')
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    void loadAd()
    return () => controller.abort()
  }, [shortLink])

  async function confirmStatusChange() {
    if (!shortLink || !pendingStatus) return
    if (pendingStatus === AdStatus.REJECTED && !rejectReason.trim()) {
      setRejectReasonError('دلیل رد آگهی را وارد کنید.')
      return
    }

    setIsSubmitting(true)
    try {
      const reason = rejectReason.trim()
      await updateAdStatus(shortLink, pendingStatus, reason)
      if (pendingStatus === AdStatus.REJECTED) toast.success('آگهی رد شد.')
      if (pendingStatus === AdStatus.PUBLISHED) toast.success('آگهی منتشر شد.')
      setPendingStatus(null)
      setRejectReason('')
      setRejectReasonError('')
      setAd((currentAd) => currentAd ? { ...currentAd, status: pendingStatus } : currentAd)
    } catch {
      toast.error('عملیات تغییر وضعیت آگهی انجام نشد.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function closeStatusModal() {
    setPendingStatus(null)
    setRejectReason('')
    setRejectReasonError('')
  }

  const imageUrl = ad ? getImageUrl(ad) : null

  return (
    <section className="mx-auto max-w-4xl p-4  md:p-8">
      <Link to={paths.latestUnpublishedAds} className="mb-4 inline-block text-sm  text-text">
        بازگشت
      </Link>

      {isLoading && (
        <div className="h-96 animate-pulse rounded-2xl border border-border bg-surface-muted" />
      )}

      {!isLoading && error && (
        <div className="rounded-2xl border border-error/20 bg-surface p-6 text-center text-error" role="alert">
          {error}
        </div>
      )}

      {!isLoading && !error && ad && (
        <>
          <article className="overflow-hidden ">
            {imageUrl ? (
              <img src={imageUrl} alt={ad.title} className="h-64 w-full object-cover md:h-96" />
            ) : (
              <div className="flex h-64 items-center justify-center bg-surface-muted text-text-subtle md:h-96">
                بدون تصویر
              </div>
            )}

            <div className="p-5 md:p-7">
              <div className="mb-4 flex items-start justify-between gap-3">
                <h1 className="text-sm font-bold text-text md:text-xl">{ad.title}</h1>
                {ad.isPremium && (
                  <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">ویژه</span>
                )}
              </div>
              <p className="mb-5 whitespace-pre-line leading-7 text-sm font-light text-text-secondary">{ad.description}</p>

              <div className="grid gap-3 rounded-xl bg-surface-muted p-4 text-sm md:grid-cols-2">
                <p><span className="text-text-secondary">قیمت: </span><span className="font-medium text-primary">{formatPrice(ad)}</span></p>
                <p><span className="text-text-secondary">دسته: </span>{ad.category.title}</p>
                <p><span className="text-text-secondary">موقعیت: </span>{ad.location.title}</p>
                <p><span className="text-text-secondary">کاربر: </span>{ad.user.name} {ad.user.family}</p>
                <p><span className="text-text-secondary">موبایل: </span>{ad.user.mobile}</p>
                <p><span className="text-text-secondary">وضعیت: </span>{getAdStatusLabel(ad.status)}</p>
              </div>
            </div>
          </article>
          {ad.status === AdStatus.CREATED && (
            <div className="sticky bottom-20 mt-50 grid grid-cols-2 gap-3 rounded-2xl border border-border bg-surface p-3 shadow-lg md:bottom-4">
              <Button
                variant="outline"
                onClick={() => setPendingStatus(AdStatus.REJECTED)}
                disabled={isSubmitting}
              >
                رد کردن
              </Button>
              <Button
                onClick={() => setPendingStatus(AdStatus.PUBLISHED)}
                disabled={isSubmitting}
              >
                انتشار
              </Button>
            </div>
          )}
        </>
      )}

      <Modal
        isOpen={pendingStatus !== null}
        onClose={closeStatusModal}
        title="آیا مطمئن هستید؟"
      >
        <p className="mb-5 text-sm text-text-secondary">
          {pendingStatus === AdStatus.PUBLISHED
            ? 'این آگهی منتشر خواهد شد.'
            : 'دلیل رد آگهی را وارد کنید.'}
        </p>
        {pendingStatus === AdStatus.REJECTED && (
          <div className="mb-5">
            <Textarea
              id="reject-reason"
              name="rejectReason"
              label="دلیل رد"
              value={rejectReason}
              error={rejectReasonError}
              required
              placeholder="مثلاً اطلاعات آگهی ناقص یا نامعتبر است."
              onChange={(event) => {
                setRejectReason(event.target.value)
                if (rejectReasonError) setRejectReasonError('')
              }}
            />
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            onClick={closeStatusModal}
            disabled={isSubmitting}
          >
            انصراف
          </Button>
          <Button onClick={() => void confirmStatusChange()} loading={isSubmitting}>
            تایید
          </Button>
        </div>
      </Modal>
    </section>
  )
}
