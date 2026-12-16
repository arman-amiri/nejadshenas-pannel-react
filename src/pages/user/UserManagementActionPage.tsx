import { Link, Navigate, useParams } from 'react-router-dom'
import { paths } from '../../routes/paths'
import { UserCapabilitiesPage } from './UserCapabilitiesPage'
import { userManagementSections } from './userManagementSections'

export function UserManagementActionPage() {
  const { userId, section } = useParams<{ userId: string; section: string }>()
  const selectedSection = userManagementSections.find((item) => item.id === section)

  if (!userId || !/^[1-9]\d*$/.test(userId) || !selectedSection) {
    return <Navigate to={paths.allUsers} replace />
  }

  if (selectedSection.id === 'capabilities') {
    return <UserCapabilitiesPage userId={userId} />
  }

  return (
    <section className="mx-auto max-w-5xl p-4 md:p-8">
      <Link
        to={`${paths.users}/${userId}/manage`}
        className="mb-4 inline-block text-sm text-primary"
      >
        ← بازگشت به مدیریت کاربر
      </Link>
      <div className="rounded-2xl border border-border bg-surface p-6">
        <h1 className="mb-3 text-sm font-bold text-text">{selectedSection.title}</h1>
        <p className="text-sm text-text-secondary">
          این بخش برای کاربر #{userId} هنوز پیاده‌سازی نشده است.
        </p>
      </div>
    </section>
  )
}
