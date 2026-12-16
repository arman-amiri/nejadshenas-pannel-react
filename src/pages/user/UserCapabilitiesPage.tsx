import axios from 'axios'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { paths } from '../../routes/paths'
import { getPanelUsers } from '../../services/panelUserService'
import type { PanelUserSummary } from '../../types/panelUser'
import { AdCreationAccessSection } from './AdCreationAccessSection'
import { AccountBanSection } from './AccountBanSection'
import { ChatAccessSection } from './ChatAccessSection'

interface UserCapabilitiesPageProps {
  userId: string
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: unknown }>(error)) {
    const message = error.response?.data?.message
    if (typeof message === 'string') return message
  }

  return 'دریافت وضعیت کاربر انجام نشد.'
}

export function UserCapabilitiesPage({ userId }: UserCapabilitiesPageProps) {
  const [user, setUser] = useState<PanelUserSummary | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [loadAttempt, setLoadAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadUser() {
      setIsLoading(true)
      setLoadError('')
      try {
        const numericUserId = Number(userId)
        const response = await getPanelUsers(1, 1, { id: numericUserId }, controller.signal)
        const panelUser = response.data.items.find((item) => item.id === numericUserId)
        if (!panelUser) {
          setLoadError('اطلاعات این کاربر پیدا نشد.')
          return
        }

        setUser(panelUser)
      } catch (error: unknown) {
        if (!controller.signal.aborted) setLoadError(getErrorMessage(error))
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    void loadUser()
    return () => controller.abort()
  }, [userId, loadAttempt])

  return (
    <section className="mx-auto max-w-4xl p-4 md:p-8">
      <Link
        to={`${paths.users}/${userId}/manage`}
        className="mb-4 inline-block text-xs text-primary md:text-sm"
      >
        ← بازگشت به مدیریت کاربر
      </Link>

      <div className="mb-5">
        <h1 className="text-lg font-bold text-text md:text-xl">مدیریت قابلیت‌های کاربر</h1>
        <p className="mt-2 text-xs text-text-secondary md:text-sm">کاربر #{userId}</p>
      </div>

      {isLoading && (
        <p className="rounded-2xl border border-border bg-surface p-5 text-xs text-text-secondary md:text-sm" role="status">
          در حال دریافت وضعیت کاربر...
        </p>
      )}

      {!isLoading && loadError && (
        <div className="space-y-3 rounded-2xl border border-error/20 bg-surface p-5" role="alert">
          <p className="text-xs text-error md:text-sm">{loadError}</p>
          <Button className="md:max-w-48" onClick={() => setLoadAttempt((attempt) => attempt + 1)}>
            تلاش مجدد
          </Button>
        </div>
      )}

      {!isLoading && !loadError && user && (
        <div className="space-y-5">
          <AccountBanSection user={user} onUserUpdated={setUser} />
          <ChatAccessSection user={user} onUserUpdated={setUser} />
          <AdCreationAccessSection user={user} onUserUpdated={setUser} />
        </div>
      )}
    </section>
  )
}
