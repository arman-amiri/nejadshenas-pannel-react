import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getAdByShortLink, getAdHistory, updateAdStatus } from '../../../services/adService'
import { AdStatus } from '../../../types/ad'
import type { Ad, AdHistoryItem } from '../../../types/ad'
import { paths } from '../../../routes/paths'
import { Button } from '../../../components/ui/Button'
import { Textarea } from '../../../components/ui/Textarea'
import { Modal } from '../../../components/ui/Modal'
import { getAdStatusLabel } from '../../../utils/adStatus'

interface MediaItem {
  kind: 'image' | 'video'
  url: string
  key: string
}

function getFileUrl(file: { url?: string; path?: string; src?: string }): string | null {
  return file.url ?? file.path ?? file.src ?? null
}

function isVideoFile(file: { id: number; storedName?: string; url?: string; path?: string; src?: string }): boolean {
  const value = `${file.storedName ?? ''} ${getFileUrl(file) ?? ''}`.toLowerCase()
  return /\.(mp4|webm|mov|m4v|ogv)(?:$|[?#])/i.test(value)
}

function buildMedia(ad: Ad): MediaItem[] {
  const videoFile = ad.video ?? ad.files.find(isVideoFile) ?? null
  const videoUrl = videoFile ? getFileUrl(videoFile) : null
  const imageFiles = ad.files.filter((file) => !isVideoFile(file))
  const mainImageUrl = ad.mainImage ? getFileUrl(ad.mainImage) : null

  if (ad.mainImage && mainImageUrl && !imageFiles.some((file) => file.id === ad.mainImage?.id)) {
    imageFiles.unshift(ad.mainImage)
  }

  const orderedImages = [...imageFiles].sort((first, second) => {
    if (first.id === ad.mainImage?.id) return -1
    if (second.id === ad.mainImage?.id) return 1
    return 0
  })

  const media: MediaItem[] = []
  if (videoUrl) {
    media.push({ kind: 'video', url: videoUrl, key: `video-${videoFile?.id ?? videoUrl}` })
  }

  const seenImageUrls = new Set<string>()
  orderedImages.forEach((file) => {
    const url = getFileUrl(file)
    if (url && !seenImageUrls.has(url)) {
      seenImageUrls.add(url)
      media.push({ kind: 'image', url, key: `image-${file.id}-${url}` })
    }
  })

  return media
}

function formatPrice(ad: Ad): string {
  if (ad.priceType === 'free') return 'رایگان'
  if (ad.priceType === 'agreement') return 'توافقی'
  const price = Number(ad.price)
  if (!Number.isFinite(price)) return ad.price
  return new Intl.NumberFormat('fa-IR').format(price) + ' تومان'
}

function formatHistoryDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('fa-IR', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(date)
}

function getHistoryActionLabel(item: AdHistoryItem): string {
  if (item.action === AdStatus.PUBLISHED) return 'آگهی را منتشر کرد'
  if (item.action === AdStatus.REJECTED) return 'آگهی را رد کرد'
  if (item.action === AdStatus.REPORTED || item.newStatus === AdStatus.REPORTED) return 'آگهی را گزارش کرد'
  if (item.action === AdStatus.DELETED) return 'آگهی را حذف کرد'
  if (item.action === 'status_changed') return 'وضعیت آگهی را تغییر داد'
  if (item.action === AdStatus.CREATED) return 'آگهی را ایجاد کرد'
  if (item.action === AdStatus.UPDATED) return 'آگهی را به‌روزرسانی کرد'
  return `عملیات «${item.action}» را انجام داد`
}

export function AdDetailPage() {
  const { shortLink } = useParams<{ shortLink: string }>()
  const [ad, setAd] = useState<Ad | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [reasonError, setReasonError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [history, setHistory] = useState<AdHistoryItem[]>([])
  const [isHistoryLoading, setIsHistoryLoading] = useState(true)
  const [historyError, setHistoryError] = useState('')
  const [mediaIndex, setMediaIndex] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null)
  const suppressMediaClickRef = useRef(false)
  const mediaItems = ad ? buildMedia(ad) : []
  const currentMedia = mediaItems[mediaIndex] ?? mediaItems[0] ?? null

  useEffect(() => {
    setMediaIndex(0)
  }, [ad?.id])

  useEffect(() => {
    if (!isFullscreen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsFullscreen(false)
      if (event.key === 'ArrowLeft') {
        setMediaIndex((currentIndex) => mediaItems.length
          ? (currentIndex - 1 + mediaItems.length) % mediaItems.length
          : 0)
      }
      if (event.key === 'ArrowRight') {
        setMediaIndex((currentIndex) => mediaItems.length
          ? (currentIndex + 1) % mediaItems.length
          : 0)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isFullscreen, mediaItems.length])

  function showPreviousMedia() {
    setMediaIndex((currentIndex) => mediaItems.length
      ? (currentIndex - 1 + mediaItems.length) % mediaItems.length
      : 0)
  }

  function showNextMedia() {
    setMediaIndex((currentIndex) => mediaItems.length
      ? (currentIndex + 1) % mediaItems.length
      : 0)
  }

  function handleMediaPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest('button, video')) return
    swipeStartRef.current = { x: event.clientX, y: event.clientY }
    suppressMediaClickRef.current = false
  }

  function handleMediaPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    if (!swipeStartRef.current) return
    const deltaX = event.clientX - swipeStartRef.current.x
    const deltaY = event.clientY - swipeStartRef.current.y
    swipeStartRef.current = null

    if (Math.abs(deltaX) < 50 || Math.abs(deltaX) <= Math.abs(deltaY) * 1.2) return

    suppressMediaClickRef.current = true
    if (deltaX < 0) showNextMedia()
    else showPreviousMedia()
    window.setTimeout(() => {
      suppressMediaClickRef.current = false
    }, 0)
  }

  function handleMediaPointerCancel() {
    swipeStartRef.current = null
  }

  useEffect(() => {
    if (!shortLink) return
    const routeShortLink = shortLink
    const controller = new AbortController()

    async function loadAd() {
      setIsLoading(true)
      setError('')
      try {
        const response = await getAdByShortLink(routeShortLink, controller.signal)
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

  useEffect(() => {
    if (!shortLink) return
    const routeShortLink = shortLink
    const controller = new AbortController()

    async function loadHistory() {
      setIsHistoryLoading(true)
      setHistoryError('')
      try {
        const response = await getAdHistory(routeShortLink, controller.signal)
        setHistory(response.data)
      } catch {
        if (!controller.signal.aborted) setHistoryError('دریافت تاریخچه آگهی با خطا مواجه شد.')
      } finally {
        if (!controller.signal.aborted) setIsHistoryLoading(false)
      }
    }

    void loadHistory()
    return () => controller.abort()
  }, [shortLink])

  function closeRejectModal() {
    setIsRejectModalOpen(false)
    setRejectReason('')
    setReasonError('')
  }

  async function rejectAd() {
    if (!shortLink) return
    if (!rejectReason.trim()) {
      setReasonError('دلیل رد آگهی را وارد کنید.')
      return
    }

    setIsSubmitting(true)
    try {
      await updateAdStatus(shortLink, AdStatus.REJECTED, rejectReason.trim())
      toast.success('آگهی رد شد.')
      setAd((currentAd) => currentAd ? { ...currentAd, status: AdStatus.REJECTED } : currentAd)
      try {
        const historyResponse = await getAdHistory(shortLink)
        setHistory(historyResponse.data)
      } catch {
        setHistoryError('تاریخچه به‌روز نشد.')
      }
      closeRejectModal()
    } catch {
      toast.error('رد آگهی انجام نشد.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const canReject = ad && ad.status !== AdStatus.REJECTED
    && ad.status !== AdStatus.DELETED
    && ad.status !== AdStatus.EXPIRED

  return (
    <section className="mx-auto p-1 md:p-8">
      <div className=" border-b mb-4 border-secondary/20">
        <Link to={paths.allAds} className="my-4 px-4 inline-block text-sm text-text hover:text-blue-700">
          بازگشت
        </Link>
      </div>


      {isLoading && <div className="h-96 animate-pulse rounded-2xl border border-border bg-surface-muted" />}
      {!isLoading && error && (
        <div className="rounded-2xl border border-error/20 bg-surface p-6 text-center text-error" role="alert">{error}</div>
      )}

      {!isLoading && !error && ad && (
        <>
          <article className="overflow-hidden   bg-surface">
            {mediaItems.length > 0 && currentMedia ? (
              <div
                className="relative touch-pan-y"
                onPointerDown={handleMediaPointerDown}
                onPointerUp={handleMediaPointerUp}
                onPointerCancel={handleMediaPointerCancel}
              >
                {currentMedia.kind === 'video' ? (
                  <video src={currentMedia.url} controls className="h-64 w-full bg-black object-contain md:h-96" />
                ) : (
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label="بزرگ‌نمایی عکس"
                    onClick={() => {
                      if (suppressMediaClickRef.current) {
                        suppressMediaClickRef.current = false
                        return
                      }
                      setIsFullscreen(true)
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') setIsFullscreen(true)
                    }}
                    className="cursor-zoom-in"
                  >
                    <img src={currentMedia.url} alt={ad.title} className="h-64 w-full object-contain md:h-96" />
                  </div>
                )}
                {mediaItems.length > 1 && (
                  <>
                    <div className="absolute inset-y-0 -right-5 flex items-center">
                      <Button
                        variant="outline"
                        className="h-10 w-10 rounded-full border-black/50 bg-transparent px-0 text-black/50!  hover:bg-black/80"
                        onClick={showPreviousMedia}
                        aria-label="رسانه قبلی"
                      >
                        ‹
                      </Button>
                    </div>
                    <div className="absolute inset-y-0 -left-5 flex items-center">
                      <Button
                        variant="outline"
                        className="h-10 w-10 rounded-full border-black/50 bg-transparent! px-0 text-black/50!  hover:bg-black/80"
                        onClick={showNextMedia}
                        aria-label="رسانه بعدی"
                      >
                        ›
                      </Button>
                    </div>
                    <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                      {mediaItems.map((item, index) => (
                        <span
                          key={item.key}
                          className={`h-2 rounded-full ${index === mediaIndex ? 'w-5 bg-primary' : 'w-2 bg-white/70'}`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex h-64 items-center justify-center bg-surface-muted text-text-subtle md:h-96">بدون تصویر</div>
            )}
            <div className="p-5 md:p-7">
              <div className="mb-4 flex items-start justify-between gap-3">
                <h1 className="text-xl font-bold text-text">{ad.title}</h1>
                {ad.isPremium && <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">ویژه</span>}
              </div>

              <div className="grid gap-x-6 gap-y-1 text-sm md:grid-cols-2" dir="rtl">
                <p className="flex w-full items-center justify-between border-b border-black/10 py-2">
                  <span className="text-text-secondary">قیمت</span>
                  <span className="text-primary">{formatPrice(ad)}</span>
                </p>
                <p className="flex w-full items-center justify-between border-b border-black/10 py-2">
                  <span className="text-text-secondary">دسته</span>
                  <span >{ad.category.title} / {ad.category?.parent?.title}</span>
                </p>
                <p className="flex w-full items-center justify-between border-b border-black/10 py-2">
                  <span className="text-text-secondary">موقعیت</span>
                  <span>{ad.location.parentLocation?.title} / {ad.location.title} </span>
                </p>
                <p className="flex w-full items-center justify-between border-b border-black/10 py-2">
                  <span className="text-text-secondary">کاربر</span>
                  <span>{ad.user.name} {ad.user.family}</span>
                </p>
                <p className="flex w-full items-center justify-between border-b border-black/10 py-2">
                  <span className="text-text-secondary">موبایل</span>
                  <span dir="ltr">{ad.user.mobile}</span>
                </p>
                <p className="flex w-full items-center justify-between border-b border-black/10 py-2">
                  <span className="text-text-secondary">وضعیت</span>
                  <span>{getAdStatusLabel(ad.status)}</span>
                </p>
                <p className="flex w-full items-center justify-between border-b border-black/10 py-2">
                  <span className="text-text-secondary">شناسه</span>
                  <span dir="ltr">{ad.shortLink}</span>
                </p>
                <p className="mb-5 whitespace-pre-line text-sm leading-7 text-text-secondary">{ad.description}</p>
              </div>
            </div>
          </article>

          {canReject && (
            <div className="mt-4">
              <Button variant="primary" onClick={() => setIsRejectModalOpen(true)}>رد کردن</Button>
            </div>
          )}

          <section className="mt-8 rounded-2xl  bg-surface p-5 md:p-7" aria-labelledby="ad-history-title">
            <h2 id="ad-history-title" className="mb-6 text-lg font-bold text-text">تاریخچه آگهی</h2>
            {isHistoryLoading && (
              <p className="text-sm text-text-secondary">در حال دریافت تاریخچه...</p>
            )}
            {!isHistoryLoading && historyError && (
              <p className="text-sm text-error" role="alert">{historyError}</p>
            )}
            {!isHistoryLoading && !historyError && history.length === 0 && (
              <p className="text-sm text-text-secondary">تاریخچه‌ای برای این آگهی ثبت نشده است.</p>
            )}
            {!isHistoryLoading && !historyError && history.length > 0 && (
              <ol className="space-y-0">
                {history.map((item, index) => {
                  const isRejected = item.action === AdStatus.REJECTED || item.newStatus === AdStatus.REJECTED
                  const isReported = item.action === AdStatus.REPORTED || item.newStatus === AdStatus.REPORTED
                  return (
                    <li key={item.id} className="relative flex gap-4 pb-16 last:pb-0">
                      {index < history.length - 1 && (
                        <span className="absolute right-[7px] top-4 h-full w-px bg-border" aria-hidden="true" />
                      )}
                      <span className="relative z-10 mt-1 h-4 w-4 shrink-0 rounded-full border-4 border-light-blue bg-primary" aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-text">
                          <span className="font-bold">{item.actor.name} {item.actor.family}</span>
                          {' '}
                          {getHistoryActionLabel(item)}
                        </p>
                        <p className="mt-1 text-xs text-text-muted">{formatHistoryDate(item.createdAt)}</p>
                        {isRejected && item.reason && (
                          <div className="mt-3 rounded-xl border border-error/20 bg-error/5 p-3">
                            <span className="text-xs font-bold text-error">دلیل رد: </span>
                            <span className="text-sm text-text">{item.reason}</span>
                          </div>
                        )}
                        {isReported && item.reason && (
                          <div className="mt-3 rounded-xl border border-error/20 bg-error/5 p-3">
                            <span className="text-xs font-bold text-error">دلیل گزارش: </span>
                            <span className="text-sm text-text">{item.reason}</span>
                          </div>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ol>
            )}
          </section>
        </>
      )}

      {isFullscreen && currentMedia && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95"
          onPointerDown={handleMediaPointerDown}
          onPointerUp={handleMediaPointerUp}
          onPointerCancel={handleMediaPointerCancel}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsFullscreen(false)
          }}
        >
          <div
            className="flex h-full w-full items-center justify-center p-12"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setIsFullscreen(false)
            }}
          >
            {currentMedia.kind === 'video' ? (
              <video src={currentMedia.url} controls autoPlay className="max-h-full max-w-full object-contain" />
            ) : (
              <img src={currentMedia.url} alt={ad?.title} className="max-h-full max-w-full object-contain" />
            )}
          </div>
          {mediaItems.length > 1 && (
            <>
              <div className="absolute inset-y-0 -right-4 flex items-center">
                <Button
                  variant="outline"
                  className="h-5 w-5 rounded-full border-black/50 bg-transparent px-0 text-black/50! shadow-lg  hover:bg-black/90"
                  onClick={showPreviousMedia}
                  aria-label="رسانه قبلی"
                >
                  ‹
                </Button>
              </div>
              <div className="absolute inset-y-0 -left-4 flex items-center">
                <Button
                  variant="outline"
                  className="h-5 w-5 rounded-full border-black/50 bg-transparent px-0 text-black/50! shadow-lg  hover:bg-black/90"
                  onClick={showNextMedia}
                  aria-label="رسانه بعدی"
                >
                  ›
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      <Modal
        isOpen={isRejectModalOpen}
        onClose={closeRejectModal}
        title="رد آگهی"
        closeOnOverlayClick={!isSubmitting}
        closeOnEscape={!isSubmitting}
      >
        <Textarea
          id="all-ad-reject-reason"
          name="rejectReason"
          label="دلیل رد"
          value={rejectReason}
          error={reasonError}
          required
          placeholder="دلیل رد آگهی را بنویسید."
          onChange={(event) => {
            setRejectReason(event.target.value)
            if (reasonError) setReasonError('')
          }}
        />
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Button variant="outline" onClick={closeRejectModal} disabled={isSubmitting}>انصراف</Button>
          <Button onClick={() => void rejectAd()} loading={isSubmitting}>رد آگهی</Button>
        </div>
      </Modal>
    </section>
  )
}
