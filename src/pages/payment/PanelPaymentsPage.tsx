import axios from 'axios'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { Select } from '../../components/ui/Select'
import {
  createPanelPaymentForAd,
  getPanelPayments,
  inquirePanelPayment,
  updatePanelPayment,
} from '../../services/paymentService'
import type {
  PanelPayment,
  PaymentInquiryResponse,
  PaymentStatus,
  UpdatePanelPaymentPayload,
} from '../../types/payment'
import { PaymentFilters } from './PaymentFilters'
import {
  createPaymentFilterSearchParams,
  parsePaymentFilters,
  readPaymentFilterFormValues,
} from './paymentFilterUtils'
import type { PaymentFilterFormValues } from './paymentFilterUtils'

const pageSize = 20
const persianNumber = new Intl.NumberFormat('fa-IR')
const dateTimeFormat = new Intl.DateTimeFormat('fa-IR', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

interface PaymentEditValues {
  userId: string
  adId: string
  amountRial: string
  amountToman: string
  status: PaymentStatus
  gatewayAuthority: string
  gatewayRefId: string
  paidAt: string
}

const statusLabels: Record<PaymentStatus, string> = {
  pending: 'در انتظار',
  paid: 'پرداخت‌شده',
  failed: 'ناموفق',
}

export function PanelPaymentsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryString = searchParams.toString()
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1)
  const [payments, setPayments] = useState<PanelPayment[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const [adIdToCreate, setAdIdToCreate] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [createError, setCreateError] = useState('')
  const [createdPayment, setCreatedPayment] = useState<{
    paymentId: number
    amountToman: number
    paymentUrl: string
  } | null>(null)
  const [editingPayment, setEditingPayment] = useState<PanelPayment | null>(null)
  const [editValues, setEditValues] = useState<PaymentEditValues | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [editError, setEditError] = useState('')
  const [inquiryPaymentId, setInquiryPaymentId] = useState<number | null>(null)
  const [inquiryResult, setInquiryResult] = useState<PaymentInquiryResponse['data'] | null>(null)
  const [inquiryError, setInquiryError] = useState('')
  const [isInquiring, setIsInquiring] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function loadPayments() {
      setIsLoading(true)
      setLoadError('')
      try {
        const response = await getPanelPayments(
          page,
          pageSize,
          parsePaymentFilters(new URLSearchParams(queryString)),
          controller.signal,
        )
        setPayments(response.data.items)
        setTotal(response.data.pagination.total)
        setTotalPages(Math.max(1, response.data.pagination.totalPages))
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadError(getErrorMessage(error, 'دریافت فهرست پرداخت‌ها با خطا مواجه شد.'))
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    void loadPayments()
    return () => controller.abort()
  }, [page, queryString, retryCount])

  function applyFilters(values: PaymentFilterFormValues) {
    setSearchParams(createPaymentFilterSearchParams(values))
  }

  function resetFilters() {
    setSearchParams(new URLSearchParams())
  }

  function goToPage(nextPage: number) {
    const nextParams = new URLSearchParams(searchParams)
    if (nextPage <= 1) nextParams.delete('page')
    else nextParams.set('page', String(nextPage))
    setSearchParams(nextParams)
  }

  async function handleCreatePayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const adId = Number(adIdToCreate)
    if (!Number.isInteger(adId) || adId < 1) {
      setCreateError('شناسه آگهی باید یک عدد صحیح بزرگ‌تر از صفر باشد.')
      return
    }

    setIsCreating(true)
    setCreateError('')
    setCreatedPayment(null)
    try {
      const response = await createPanelPaymentForAd(adId)
      setCreatedPayment(response.data)
      setAdIdToCreate('')
      setRetryCount((count) => count + 1)
    } catch (error) {
      setCreateError(getErrorMessage(error, 'ایجاد درخواست پرداخت با خطا مواجه شد.'))
    } finally {
      setIsCreating(false)
    }
  }

  function startEditing(payment: PanelPayment) {
    setEditingPayment(payment)
    setEditValues({
      userId: String(payment.userId),
      adId: payment.adId === null ? '' : String(payment.adId),
      amountRial: String(payment.amountRial),
      amountToman: String(payment.amountToman),
      status: payment.status,
      gatewayAuthority: payment.gatewayAuthority ?? '',
      gatewayRefId: payment.gatewayRefId ?? '',
      paidAt: payment.paidAt ? toLocalDateTimeValue(payment.paidAt) : '',
    })
    setEditError('')
  }

  function closeEditModal() {
    if (isSaving) return
    setEditingPayment(null)
    setEditValues(null)
    setEditError('')
  }

  function updateEditValue(field: keyof PaymentEditValues, value: string) {
    setEditValues((current) => current ? { ...current, [field]: value } : current)
  }

  async function handleSavePayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editingPayment || !editValues) return

    const userId = Number(editValues.userId)
    const adId = editValues.adId.trim() ? Number(editValues.adId) : null
    const amountRial = Number(editValues.amountRial)
    const amountToman = Number(editValues.amountToman)
    if (
      !Number.isInteger(userId) || userId < 1
      || (adId !== null && (!Number.isInteger(adId) || adId < 1))
      || !Number.isInteger(amountRial) || amountRial < 1
      || !Number.isInteger(amountToman) || amountToman < 1
    ) {
      setEditError('شناسه‌ها و مبلغ‌ها باید عدد صحیح معتبر و بزرگ‌تر از صفر باشند.')
      return
    }

    const payload: UpdatePanelPaymentPayload = {
      userId,
      adId,
      amountRial,
      amountToman,
      status: editValues.status,
      gatewayAuthority: editValues.gatewayAuthority.trim() || null,
      gatewayRefId: editValues.gatewayRefId.trim() || null,
      paidAt: editValues.paidAt ? new Date(editValues.paidAt).toISOString() : null,
    }

    setIsSaving(true)
    setEditError('')
    try {
      await updatePanelPayment(editingPayment.id, payload)
      setRetryCount((count) => count + 1)
      setEditingPayment(null)
      setEditValues(null)
    } catch (error) {
      setEditError(getErrorMessage(error, 'ویرایش پرداخت با خطا مواجه شد.'))
    } finally {
      setIsSaving(false)
    }
  }

  async function handleInquiry(payment: PanelPayment) {
    setInquiryPaymentId(payment.id)
    setInquiryResult(null)
    setInquiryError('')
    setIsInquiring(true)
    try {
      const response = await inquirePanelPayment(payment.id)
      setInquiryResult(response.data)
      setRetryCount((count) => count + 1)
    } catch (error) {
      setInquiryError(getErrorMessage(error, 'استعلام از درگاه با خطا مواجه شد.'))
    } finally {
      setIsInquiring(false)
    }
  }

  const activeInquiryPayment = payments.find((payment) => payment.id === inquiryPaymentId)

  return (
    <section className="mx-auto max-w-6xl p-4 md:p-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-text">مدیریت پرداخت‌ها</h1>
          <p className="mt-1 text-sm text-text-secondary">
            بررسی وضعیت درگاه، ویرایش اطلاعات و ساخت درخواست پرداخت برای آگهی
          </p>
        </div>
        {!isLoading && !loadError && (
          <span className="rounded-full bg-light-blue px-3 py-1 text-sm text-primary">
            {persianNumber.format(total)} پرداخت
          </span>
        )}
      </div>

      <form
        onSubmit={handleCreatePayment}
        className="mb-6 rounded-2xl border border-border bg-surface p-4 md:p-6"
      >
        <h2 className="mb-2 text-lg font-bold text-text">ایجاد پرداخت برای آگهی</h2>
        <p className="mb-4 text-sm text-text-secondary">
          با واردکردن شناسه آگهی، درخواست پرداخت در زرین‌پال ساخته می‌شود.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Input
            id="create-payment-ad-id"
            name="adId"
            label="شناسه آگهی"
            type="number"
            min={1}
            step={1}
            required
            value={adIdToCreate}
            onChange={(event) => {
              setAdIdToCreate(event.target.value)
              setCreateError('')
            }}
          />
          <div className="sm:w-52">
            <Button type="submit" loading={isCreating}>ایجاد درخواست</Button>
          </div>
        </div>
        {createError && <p className="mt-3 text-sm text-error" role="alert">{createError}</p>}
        {createdPayment && (
          <div className="mt-4 rounded-xl border border-primary/20 bg-light-blue p-4 text-sm">
            <p className="font-medium text-text">
              درخواست پرداخت شماره {persianNumber.format(createdPayment.paymentId)} ساخته شد.
              {' '}مبلغ: {formatAmount(createdPayment.amountToman)}
            </p>
            <a
              className="mt-2 inline-block break-all text-primary underline"
              href={createdPayment.paymentUrl}
              target="_blank"
              rel="noreferrer"
            >
              بازکردن لینک درگاه پرداخت
            </a>
          </div>
        )}
      </form>

      <PaymentFilters
        key={queryString}
        initialValues={readPaymentFilterFormValues(new URLSearchParams(queryString))}
        onApply={applyFilters}
        onReset={resetFilters}
      />

      {isLoading && (
        <div className="space-y-3" aria-live="polite">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-24 animate-pulse rounded-2xl border border-border bg-surface-muted" />
          ))}
        </div>
      )}

      {!isLoading && loadError && (
        <div className="rounded-2xl border border-error/20 bg-surface p-6 text-center" role="alert">
          <p className="mb-4 text-error">{loadError}</p>
          <div className="mx-auto max-w-40">
            <Button onClick={() => setRetryCount((count) => count + 1)}>تلاش مجدد</Button>
          </div>
        </div>
      )}

      {!isLoading && !loadError && payments.length === 0 && (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center text-text-secondary">
          پرداختی با این مشخصات پیدا نشد.
        </div>
      )}

      {!isLoading && !loadError && payments.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-right text-sm">
              <thead className="bg-surface-muted text-text-secondary">
                <tr>
                  <th className="p-4 font-medium">پرداخت</th>
                  <th className="p-4 font-medium">کاربر</th>
                  <th className="p-4 font-medium">آگهی</th>
                  <th className="p-4 font-medium">مبلغ</th>
                  <th className="p-4 font-medium">وضعیت</th>
                  <th className="p-4 font-medium">شناسه درگاه / مرجع</th>
                  <th className="p-4 font-medium">زمان</th>
                  <th className="p-4 font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map((payment) => (
                  <tr key={payment.id} className="align-top">
                    <td className="p-4 font-medium text-text">
                      #{persianNumber.format(payment.id)}
                    </td>
                    <td className="p-4">
                      <div className="font-medium text-text">
                        {payment.user ? `${payment.user.name} ${payment.user.family}` : '—'}
                      </div>
                      <div className="mt-1 text-xs text-text-secondary">
                        {payment.user?.mobile ?? '—'} · شناسه {persianNumber.format(payment.userId)}
                      </div>
                    </td>
                    <td className="p-4">
                      {payment.ad ? (
                        <>
                          <div className="max-w-48 truncate text-text">{payment.ad.title || 'بدون عنوان'}</div>
                          <div className="mt-1 text-xs text-text-secondary">
                            {payment.ad.shortLink || '—'} · شناسه {persianNumber.format(payment.ad.id)}
                          </div>
                        </>
                      ) : (
                        <span className="text-text-secondary">بدون آگهی</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap p-4 text-text">
                      {formatAmount(payment.amountToman)}
                      <div className="mt-1 text-xs text-text-secondary">
                        {persianNumber.format(payment.amountRial)} ریال
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${statusClass(payment.status)}`}>
                        {statusLabels[payment.status]}
                      </span>
                    </td>
                    <td className="max-w-48 break-all p-4 text-xs text-text-secondary">
                      <div>{payment.gatewayAuthority || 'شناسه درگاه: —'}</div>
                      <div className="mt-1">{payment.gatewayRefId || 'شناسه مرجع: —'}</div>
                    </td>
                    <td className="whitespace-nowrap p-4 text-xs text-text-secondary">
                      {formatDate(payment.createdAt)}
                      {payment.paidAt && (
                        <div className="mt-1 text-success">پرداخت: {formatDate(payment.paidAt)}</div>
                      )}
                    </td>
                    <td className="min-w-40 space-y-2 p-3">
                      <Button
                        variant="outline"
                        className="h-10 px-3 text-sm"
                        onClick={() => startEditing(payment)}
                      >
                        ویرایش
                      </Button>
                      <Button
                        className="h-10 px-3 text-sm"
                        loading={isInquiring && inquiryPaymentId === payment.id}
                        disabled={isInquiring}
                        onClick={() => void handleInquiry(payment)}
                      >
                        استعلام از درگاه
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!isLoading && !loadError && totalPages > 1 && (
        <nav className="mt-6 flex items-center justify-center gap-2" aria-label="صفحه‌بندی پرداخت‌ها">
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
              {persianNumber.format(pageNumber)}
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

      {editingPayment && editValues && (
        <Modal
          isOpen
          onClose={closeEditModal}
          title={`ویرایش پرداخت ${persianNumber.format(editingPayment.id)}`}
          className="max-h-[90vh] max-w-2xl overflow-y-auto"
          closeOnOverlayClick={!isSaving}
          closeOnEscape={!isSaving}
        >
          <form onSubmit={handleSavePayment} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="edit-payment-user-id"
                label="شناسه کاربر"
                type="number"
                min={1}
                value={editValues.userId}
                onChange={(event) => updateEditValue('userId', event.target.value)}
              />
              <Input
                id="edit-payment-ad-id"
                label="شناسه آگهی (خالی برای بدون آگهی)"
                type="number"
                min={1}
                value={editValues.adId}
                onChange={(event) => updateEditValue('adId', event.target.value)}
              />
              <Input
                id="edit-payment-amount-toman"
                label="مبلغ (تومان)"
                type="number"
                min={1}
                step={1}
                value={editValues.amountToman}
                onChange={(event) => updateEditValue('amountToman', event.target.value)}
              />
              <Input
                id="edit-payment-amount-rial"
                label="مبلغ (ریال)"
                type="number"
                min={1}
                step={1}
                value={editValues.amountRial}
                onChange={(event) => updateEditValue('amountRial', event.target.value)}
              />
              <Select
                id="edit-payment-status"
                label="وضعیت"
                value={editValues.status}
                onChange={(event) => updateEditValue('status', event.target.value)}
              >
                <option value="pending">در انتظار</option>
                <option value="paid">پرداخت‌شده</option>
                <option value="failed">ناموفق</option>
              </Select>
              <Input
                id="edit-payment-paid-at"
                label="زمان پرداخت"
                type="datetime-local"
                value={editValues.paidAt}
                onChange={(event) => updateEditValue('paidAt', event.target.value)}
              />
              <Input
                id="edit-payment-authority"
                label="شناسه درگاه"
                maxLength={100}
                value={editValues.gatewayAuthority}
                onChange={(event) => updateEditValue('gatewayAuthority', event.target.value)}
              />
              <Input
                id="edit-payment-reference"
                label="شناسه مرجع"
                maxLength={100}
                value={editValues.gatewayRefId}
                onChange={(event) => updateEditValue('gatewayRefId', event.target.value)}
              />
            </div>
            {editError && <p className="text-sm text-error" role="alert">{editError}</p>}
            <div className="grid gap-3 sm:grid-cols-2">
              <Button type="submit" loading={isSaving}>ذخیره تغییرات</Button>
              <Button type="button" variant="outline" disabled={isSaving} onClick={closeEditModal}>
                انصراف
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {inquiryPaymentId !== null && (
        <Modal
          isOpen
          onClose={() => {
            if (!isInquiring) {
              setInquiryPaymentId(null)
              setInquiryResult(null)
              setInquiryError('')
            }
          }}
          title={`استعلام پرداخت ${persianNumber.format(inquiryPaymentId)}`}
        >
          <div className="mt-4 space-y-4">
            {isInquiring && <p className="text-sm text-text-secondary">در حال بررسی تراکنش در زرین‌پال...</p>}
            {inquiryError && <p className="text-sm text-error" role="alert">{inquiryError}</p>}
            {inquiryResult && (
              <div className={`rounded-xl p-4 text-sm ${inquiryResult.verified ? 'bg-success/10 text-success' : 'bg-error/10 text-error'}`}>
                <p className="font-bold">
                  {inquiryResult.verified
                    ? 'پرداخت توسط درگاه تایید شد.'
                    : 'درگاه این پرداخت را تایید نکرد.'}
                </p>
                <p className="mt-2">
                  وضعیت ثبت‌شده: {statusLabels[inquiryResult.payment.status]}
                </p>
                {inquiryResult.gatewayCode !== null && (
                  <p className="mt-1">کد پاسخ درگاه: {persianNumber.format(inquiryResult.gatewayCode)}</p>
                )}
                {inquiryResult.gatewayMessage && (
                  <p className="mt-1">پاسخ درگاه: {inquiryResult.gatewayMessage}</p>
                )}
                {inquiryResult.payment.gatewayRefId && (
                  <p className="mt-1">شناسه مرجع: {inquiryResult.payment.gatewayRefId}</p>
                )}
              </div>
            )}
            <Button
              variant="outline"
              disabled={isInquiring}
              onClick={() => {
                setInquiryPaymentId(null)
                setInquiryResult(null)
                setInquiryError('')
              }}
            >
              بستن
            </Button>
            {activeInquiryPayment?.status === 'paid' && !inquiryResult?.verified && !isInquiring && (
              <p className="text-xs text-text-secondary">
                این پرداخت پیش‌تر در سامانه ثبت شده است؛ نتیجهٔ استعلام فعلی وضعیت درگاه را نشان می‌دهد.
              </p>
            )}
          </div>
        </Modal>
      )}
    </section>
  )
}

function formatAmount(amountToman: number): string {
  return `${persianNumber.format(amountToman)} تومان`
}

function formatDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : dateTimeFormat.format(date)
}

function toLocalDateTimeValue(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset())
  return date.toISOString().slice(0, 16)
}

function statusClass(status: PaymentStatus): string {
  if (status === 'paid') return 'bg-success/10 text-success'
  if (status === 'failed') return 'bg-error/10 text-error'
  return 'bg-amber-100 text-amber-800'
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) return fallback
  const responseData: unknown = error.response?.data
  if (typeof responseData !== 'object' || responseData === null || !('message' in responseData)) {
    return fallback
  }
  const message = responseData.message
  if (typeof message === 'string') return message
  if (Array.isArray(message) && message.every((item) => typeof item === 'string')) {
    return message.join('، ')
  }
  return fallback
}
