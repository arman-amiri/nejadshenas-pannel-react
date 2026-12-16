import axios from 'axios'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Button } from '../../components/ui/Button'
import { DatePicker } from '../../components/ui/DatePicker'
import { Textarea } from '../../components/ui/Textarea'
import { ToggleButton } from '../../components/ui/ToggleButton'
import { banPanelUser, unbanPanelUser } from '../../services/panelUserService'
import type { PanelUserSummary } from '../../types/panelUser'
import { UnbanConfirmModal } from './UnbanConfirmModal'

interface AccountBanSectionProps {
  user: PanelUserSummary
  onUserUpdated: (user: PanelUserSummary) => void
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ message?: unknown }>(error)) {
    const message = error.response?.data?.message
    if (typeof message === 'string') return message
  }

  return fallback
}

function getEndOfSelectedDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999)
}

export function AccountBanSection({ user, onUserUpdated }: AccountBanSectionProps) {
  const [isBanEnabled, setIsBanEnabled] = useState(user.status === 'ban')
  const [reason, setReason] = useState(user.blockReason ?? '')
  const [blockedUntil, setBlockedUntil] = useState<Date | null>(
    user.blockedUntil ? new Date(user.blockedUntil) : null,
  )
  const [reasonError, setReasonError] = useState('')
  const [dateError, setDateError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUnbanConfirmOpen, setIsUnbanConfirmOpen] = useState(false)

  async function submitBan() {
    const trimmedReason = reason.trim()
    const endOfSelectedDay = blockedUntil ? getEndOfSelectedDay(blockedUntil) : null
    const nextReasonError = trimmedReason ? '' : 'دلیل مسدودی را وارد کنید.'
    const nextDateError = !endOfSelectedDay
      ? 'تاریخ پایان مسدودی را انتخاب کنید.'
      : endOfSelectedDay.getTime() <= Date.now()
        ? 'تاریخ پایان مسدودی باید در آینده باشد.'
        : ''

    setReasonError(nextReasonError)
    setDateError(nextDateError)
    setSubmitError('')
    if (nextReasonError || nextDateError || !endOfSelectedDay) return

    setSuccessMessage('')
    setIsSubmitting(true)
    try {
      const response = await banPanelUser(user.id, {
        blockedUntil: endOfSelectedDay.toISOString(),
        reason: trimmedReason,
      })
      onUserUpdated(response.data)
      setIsBanEnabled(true)
      setSuccessMessage(response.message)
      toast.success(response.message)
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'ثبت مسدودی کاربر انجام نشد. لطفاً دوباره تلاش کنید.')
      setSubmitError(message)
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleBanToggle(checked: boolean) {
    setSubmitError('')
    setSuccessMessage('')
    if (checked) {
      setIsBanEnabled(true)
    } else if (user.status === 'ban') {
      setIsUnbanConfirmOpen(true)
    } else {
      setIsBanEnabled(false)
    }
  }

  async function confirmUnban() {
    setIsSubmitting(true)
    try {
      const response = await unbanPanelUser(user.id)
      onUserUpdated(response.data)
      setIsBanEnabled(false)
      setIsUnbanConfirmOpen(false)
      setReason('')
      setBlockedUntil(null)
      setReasonError('')
      setDateError('')
      setSuccessMessage(response.message)
      toast.success(response.message)
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'رفع مسدودی کاربر انجام نشد. لطفاً دوباره تلاش کنید.')
      setSubmitError(message)
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <section className="rounded-2xl border border-border bg-surface p-4 md:p-7">
        <h2 className="mb-2 text-base font-bold text-text md:text-lg">مسدودی حساب کاربر</h2>
        <p className="mb-4 text-xs text-text-secondary md:text-sm">
          وضعیت فعلی: {user.status === 'ban' ? 'مسدود' : 'فعال'}
        </p>

        <ToggleButton
          label="مسدودسازی کاربر"
          checked={isBanEnabled}
          onChange={handleBanToggle}
          helperText={isBanEnabled
            ? 'برای رفع مسدودی، این گزینه را خاموش کنید.'
            : 'برای ثبت مسدودی، این گزینه را روشن کنید.'}
          disabled={isSubmitting}
        />

        {isBanEnabled && (
          <div className="mt-6 space-y-5">
            <Textarea
              id="user-ban-reason"
              name="reason"
              label="دلیل مسدودی"
              value={reason}
              error={reasonError}
              required
              placeholder="دلیل مسدودشدن کاربر را بنویسید."
              onChange={(event) => {
                setReason(event.target.value)
                if (reasonError) setReasonError('')
                setSubmitError('')
                setSuccessMessage('')
              }}
            />
            <DatePicker
              id="user-blocked-until"
              name="blockedUntil"
              label="تاریخ پایان مسدودی"
              value={blockedUntil}
              onChange={(date) => {
                setBlockedUntil(date)
                if (dateError) setDateError('')
                setSubmitError('')
                setSuccessMessage('')
              }}
              minDate={new Date()}
              error={dateError}
              helperText="مسدودی تا پایان روز انتخاب‌شده اعمال می‌شود."
              required
            />
            <Button onClick={() => void submitBan()} loading={isSubmitting}>
              ثبت مسدودی
            </Button>
          </div>
        )}

        {submitError && !isUnbanConfirmOpen && (
          <p className="mt-4 text-xs text-error md:text-sm" role="alert">{submitError}</p>
        )}
        {successMessage && (
          <div className="mt-6 rounded-xl border border-success/20 bg-success/5 p-4 text-xs text-success md:text-sm" role="status">
            {successMessage}
          </div>
        )}
      </section>

      <UnbanConfirmModal
        isOpen={isUnbanConfirmOpen}
        onClose={() => {
          if (!isSubmitting) setIsUnbanConfirmOpen(false)
        }}
        onConfirm={() => void confirmUnban()}
        isSubmitting={isSubmitting}
        error={submitError}
      />
    </>
  )
}
