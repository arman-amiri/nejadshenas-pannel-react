import { Link } from 'react-router-dom'
import type { PanelUserSummary } from '../../../types/panelUser'
import { paths } from '../../../routes/paths'

interface UserCardProps {
  user: PanelUserSummary
}

export function UserCard({ user }: UserCardProps) {
  return (
    <Link
      to={`${paths.users}/${user.id}/manage`}
      className="block rounded-2xl border border-border bg-surface p-5 shadow-sm transition hover:border-primary/30"
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-bold text-text">{user.name} {user.family}</h2>
          <p className="mt-1 text-sm text-text-secondary" dir="ltr">{user.mobile}</p>
        </div>
        <span className="rounded-full bg-light-blue px-3 py-1 text-xs text-primary">#{user.id}</span>
      </div>
      <p className="mb-3 text-sm text-text-secondary">وضعیت: {user.status}</p>
      <div className="flex flex-wrap gap-2 text-xs">
        <span className={`rounded-full px-3 py-1 ${user.chatEnabled ? 'bg-success/10 text-success' : 'bg-error/10 text-error'}`}>
          گفتگو {user.chatEnabled ? 'فعال' : 'غیرفعال'}
        </span>
        <span className={`rounded-full px-3 py-1 ${user.canCreateAd ? 'bg-success/10 text-success' : 'bg-error/10 text-error'}`}>
          ثبت آگهی {user.canCreateAd ? 'مجاز' : 'غیرمجاز'}
        </span>
      </div>
      <p className="mt-4 text-sm text-primary">مدیریت کاربر ←</p>
    </Link>
  )
}
