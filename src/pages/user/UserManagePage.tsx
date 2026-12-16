import { Link, Navigate, useParams } from 'react-router-dom'
import { paths } from '../../routes/paths'
import { userManagementSections } from './userManagementSections'

export function UserManagePage() {
  const { userId } = useParams<{ userId: string }>()

  if (!userId || !/^[1-9]\d*$/.test(userId)) {
    return <Navigate to={paths.allUsers} replace />
  }

  return (
    <section className="mx-auto max-w-5xl p-4 md:p-8">
      <div className="mb-5">
        <Link to={paths.allUsers} className="mb-1 inline-block text-sm text-primary">
          ← بازگشت به لیست کاربران
        </Link>
        <h1 className="text-xl font-bold text-text">مدیریت کاربر #{userId}</h1>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {userManagementSections.map((section) => (
          <Link
            key={section.id}
            to={`${paths.users}/${userId}/manage/${section.id}`}
            className="flex min-h-32 flex-col justify-between rounded-2xl border border-border bg-surface p-5 text-sm shadow-sm transition hover:border-primary/30 hover:bg-light-blue"
          >
            <div>
              <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-light-blue text-lg text-primary" aria-hidden="true">
                {section.icon}
              </span>
              <h2 className="text-xs md:text-sm  text-text">{section.title}</h2>
            </div>
            <span className="mt-4 text-sm text-primary">مشاهده ←</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
