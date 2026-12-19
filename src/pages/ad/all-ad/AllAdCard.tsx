import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import type { Ad } from '../../../types/ad'
import { AdStatus } from '../../../types/ad'
import { getAdStatusLabel } from '../../../utils/adStatus'
import { paths } from '../../../routes/paths'
import { updateAdStatus } from '../../../services/adService'
import { Button } from '../../../components/ui/Button'
import { Textarea } from '../../../components/ui/Textarea'
import { Modal } from '../../../components/ui/Modal'

interface AllAdCardProps {
  ad: Ad
  onRejected: (adId: number) => void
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

export function AllAdCard({ ad, onRejected }: AllAdCardProps) {
  const imageUrl = getImageUrl(ad)
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [reasonError, setReasonError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const canReject = ad.status !== AdStatus.REJECTED
    && ad.status !== AdStatus.DELETED
    && ad.status !== AdStatus.EXPIRED

  function closeRejectModal() {
    setIsRejectModalOpen(false)
    setRejectReason('')
    setReasonError('')
  }

  async function rejectAd() {
    if (!rejectReason.trim()) {
      setReasonError('دلیل رد آگهی را وارد کنید.')
      return
    }

    setIsSubmitting(true)
    try {
      await updateAdStatus(ad.shortLink, AdStatus.REJECTED, rejectReason.trim())
      toast.success('آگهی رد شد.')
      onRejected(ad.id)
      closeRejectModal()
    } catch {
      toast.error('رد آگهی انجام نشد.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <article className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <Link
          to={`${paths.allAds}/${encodeURIComponent(ad.shortLink)}`}
          className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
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
            <p className="text-text-secondary">آیدی ثبت کننده: {ad.user.id}</p>
            {formatDate(ad.createdAt) && (
              <p className="text-text-muted">تاریخ ثبت: {formatDate(ad.createdAt)}</p>
            )}
          </div>
        </Link>
        {canReject && (
          <div className="border-t border-border p-3">
            <Button variant="outline" onClick={() => setIsRejectModalOpen(true)}>
              رد کردن
            </Button>
          </div>
        )}
      </article>

      <Modal
        isOpen={isRejectModalOpen}
        onClose={closeRejectModal}
        title="رد آگهی"
        closeOnOverlayClick={!isSubmitting}
        closeOnEscape={!isSubmitting}
      >
        <Textarea
          id={`reject-reason-${ad.id}`}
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
    </>
  )
}
