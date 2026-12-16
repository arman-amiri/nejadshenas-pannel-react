import axios from 'axios'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Button } from '../../components/ui/Button'
import { Textarea } from '../../components/ui/Textarea'
import { ToggleButton } from '../../components/ui/ToggleButton'
import { updatePanelUserChatAccess } from '../../services/panelUserService'
import type { PanelUserSummary } from '../../types/panelUser'

interface ChatAccessSectionProps {
  user: PanelUserSummary
  onUserUpdated: (user: PanelUserSummary) => void
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: unknown }>(error)) {
    const message = error.response?.data?.message
    if (typeof message === 'string') return message
  }

  return 'تغییر دسترسی چت انجام نشد. لطفاً دوباره تلاش کنید.'
}

export function ChatAccessSection({ user, onUserUpdated }: ChatAccessSectionProps) {
  const [isChatEnabled, setIsChatEnabled] = useState(user.chatEnabled ?? true)
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const hasChanges = isChatEnabled !== user.chatEnabled

  function changeChatAccess(enabled: boolean) {
    setIsChatEnabled(enabled)
    setReason('')
    setReasonError('')
    setSubmitError('')
    setSuccessMessage('')
  }

  async function saveChatAccess() {
    const trimmedReason = reason.trim()
    if (!isChatEnabled && !trimmedReason) {
      setReasonError('دلیل تغییر دسترسی چت را وارد کنید.')
      return
    }

    setReasonError('')
    setSubmitError('')
    setSuccessMessage('')
    setIsSubmitting(true)
    try {
      const payload = isChatEnabled
        ? { enabled: true , reason: null }
        : { enabled: false, reason: trimmedReason }
      const response = await updatePanelUserChatAccess(user.id, payload)
      setIsChatEnabled(response.data.chatEnabled)
      setReason(response.data.chatAccessReason ?? '')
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
      <h2 className="mb-2 text-base font-bold text-text md:text-lg">مدیریت دسترسی چت</h2>
      <p className="mb-4 text-xs text-text-secondary md:text-sm">
        وضعیت فعلی چت: {user.chatEnabled ? 'فعال' : 'غیرفعال'}
      </p>

      <ToggleButton
        label="قابلیت چت برای کاربر فعال باشد"
        checked={isChatEnabled}
        onChange={changeChatAccess}
        helperText={isChatEnabled
          ? 'برای بستن چت، گزینه را خاموش کنید و دلیل را ثبت کنید.'
          : 'چت غیرفعال است؛ برای فعال‌سازی دوباره گزینه را روشن کنید.'}
        disabled={isSubmitting}
      />

      {hasChanges && (
        <div className="mt-6 space-y-5">
          {!isChatEnabled && (
            <Textarea
              id="chat-access-reason"
              name="chatAccessReason"
              label="دلیل بستن قابلیت چت"
              value={reason}
              error={reasonError}
              required
              placeholder="دلیل بستن قابلیت چت را بنویسید."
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

          <Button onClick={() => void saveChatAccess()} loading={isSubmitting}>
            {isChatEnabled ? 'فعال‌سازی چت' : 'ثبت بستن چت'}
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
