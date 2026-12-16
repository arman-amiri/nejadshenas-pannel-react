import { Link } from 'react-router-dom'
import { paths } from '../../routes/paths'

export function UsersPage() {
  return (
    <section className="mx-auto max-w-5xl p-4 md:p-8">
      <h1 className="mb-5 text-xl font-bold text-text">کاربران</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          to={paths.allUsers}
          className="flex min-h-32 flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-sm transition hover:border-primary/30 hover:bg-light-blue"
        >
          <div>
            <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-light-blue text-lg text-primary" aria-hidden="true">
              ◉
            </span>
            <h2 className="font-medium text-text">لیست کاربران</h2>
          </div>
          <span className="mt-4 text-sm text-primary">مشاهده کاربران ←</span>
        </Link>
      </div>
    </section>
  )
}
