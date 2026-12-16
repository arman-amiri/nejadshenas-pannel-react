import axios from 'axios'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Button } from '../../components/ui/Button'
import { Textarea } from '../../components/ui/Textarea'
import { ToggleButton } from '../../components/ui/ToggleButton'
import { updatePanelUserAdCreation } from '../../services/panelUserService'
import type { PanelUserSummary } from '../../types/panelUser'

interface AdCreationAccessSectionProps {
  user: PanelUserSummary
  onUserUpdated: (user: PanelUserSummary) => void
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: unknown }>(error)) {
    const message = error.response?.data?.message
    if (typeof message === 'string') return message
  }

  return 'تغییر قابلیت ساخت آگهی انجام نشد. لطفاً دوباره تلاش کنید.'
}

export function AdCreationAccessSection({ user, onUserUpdated }: AdCreationAccessSectionProps) {
  const [isAdCreationEnabled, setIsAdCreationEnabled] = useState(user.canCreateAd ?? true)
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const hasChanges = isAdCreationEnabled !== user.canCreateAd

  function changeAdCreationAccess(enabled: boolean) {
    setIsAdCreationEnabled(enabled)
    setReason('')
    setReasonError('')
    setSubmitError('')
    setSuccessMessage('')
  }

  async function saveAdCreationAccess() {
    const trimmedReason = reason.trim()
    if (!isAdCreationEnabled && !trimmedReason) {
      setReasonError('دلیل بستن قابلیت ساخت آگهی را وارد کنید.')
      return
    }

    setReasonError('')
    setSubmitError('')
    setSuccessMessage('')
    setIsSubmitting(true)
    try {
      const payload = isAdCreationEnabled
        ? { enabled: true, reason: null }
        : { enabled: false, reason: trimmedReason }
      const response = await updatePanelUserAdCreation(user.id, payload)
      setIsAdCreationEnabled(response.data.canCreateAd)
      setReason(response.data.adCreationReason ?? '')
      onUserUpdated(response.data)
      setSuccessMessage(response.message)
      toast.success(response.message)
    } catch (error: unknown) {
      const message = getErrorMessage(error)
      setSubmitError(message)
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="rounded-2xl border border-border bg-surface p-4 md:p-7">
      <h2 className="mb-2 text-base font-bold text-text md:text-lg">مدیریت قابلیت ساخت آگهی</h2>
      <p className="mb-4 text-xs text-text-secondary md:text-sm">
        وضعیت فعلی ساخت آگهی: {user.canCreateAd ? 'فعال' : 'غیرفعال'}
      </p>

      <ToggleButton
        label="قابلیت ساخت آگهی برای کاربر فعال باشد"
        checked={isAdCreationEnabled}
        onChange={changeAdCreationAccess}
        helperText={isAdCreationEnabled
          ? 'برای بستن قابلیت ساخت آگهی، گزینه را خاموش کنید و دلیل را ثبت کنید.'
          : 'قابلیت ساخت آگهی غیرفعال است؛ برای فعال‌سازی دوباره گزینه را روشن کنید.'}
        disabled={isSubmitting}
      />

      {hasChanges && (
        <div className="mt-6 space-y-5">
          {!isAdCreationEnabled && (
            <Textarea
              id="ad-creation-access-reason"
              name="adCreationReason"
              label="دلیل بستن قابلیت ساخت آگهی"
              value={reason}
              error={reasonError}
              required
              placeholder="مثلاً کاربر گرامی شما تا اطلاع ثانویه قابلیت ساخت آگهی را ندارید."
              onChange={(event) => {
                setReason(event.target.value)
                if (reasonError) setReasonError('')
                setSubmitError('')
                setSuccessMessage('')
              }}
            />
          )}

          {submitError && (
            <p className="text-xs text-error md:text-sm" role="alert">{submitError}</p>
          )}

          <Button onClick={() => void saveAdCreationAccess()} loading={isSubmitting}>
            {isAdCreationEnabled ? 'فعال‌سازی ساخت آگهی' : 'ثبت بستن ساخت آگهی'}
          </Button>
        </div>
      )}

      {successMessage && (
        <div className="mt-6 rounded-xl border border-success/20 bg-success/5 p-4 text-xs text-success md:text-sm" role="status">
          {successMessage}
        </div>
      )}
    </section>
  )
}
