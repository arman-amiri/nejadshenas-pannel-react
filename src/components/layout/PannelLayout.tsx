import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { getCurrentUser } from '../../services/authService'
import { useAuthActions, useUser } from '../../stores/authStore'
import { paths } from '../../routes/paths'

const menuItems = [
  { to: paths.ads, label: 'آگهی ها', icon: '▦' },
  { to: `${paths.pannel}/users`, label: 'کاربران', icon: '◉' },
  { to: `${paths.pannel}/chat`, label: 'چت', icon: '◌' },
  { to: `${paths.pannel}/payments`, label: 'پرداخت ها', icon: '◆' },
  { to: `${paths.pannel}/more`, label: 'بیشتر', icon: '•••' },
] as const

export function PannelLayout() {
  const user = useUser()
  const authActions = useAuthActions()
  const [isRefreshing, setIsRefreshing] = useState(true)

  useEffect(() => {
    let active = true

    async function refreshUser() {
      try {
        const currentUser = await getCurrentUser()
        if (active) {
          authActions.setUser(currentUser)
        }
      } catch {
        // Axios handles 401 and 403 redirects.
      } finally {
        if (active) {
          setIsRefreshing(false)
        }
      }
    }

    void refreshUser()
    return () => {
      active = false
    }
  }, [authActions])

  return (
    <div className="min-h-svh bg-background">
      <header className="hidden h-16 items-center justify-between border-b border-border bg-surface px-6 md:flex">
        <NavLink to={paths.pannel} className="font-bold text-primary">پنل مدیریت</NavLink>
        <span className="text-sm text-text-secondary">{user?.name} {user?.family}</span>
      </header>

      <aside className="hidden w-56 border-l border-border bg-surface p-4 md:fixed md:right-0 md:top-16 md:block md:h-[calc(100vh-4rem)]">
        <nav className="space-y-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex min-h-12 items-center gap-3 rounded-xl px-4 text-sm ${isActive ? 'bg-light-blue font-medium text-primary' : 'text-text-secondary'}`
              }
            >
              <span className="text-lg" aria-hidden="true">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="pb-20 md:mr-56 md:pb-0">
        {isRefreshing ? <div className="p-6 text-sm text-text-secondary">در حال دریافت اطلاعات...</div> : <Outlet />}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-40 h-16 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
        <div className="grid h-full grid-cols-5">
          {menuItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex min-h-12 min-w-12 flex-col items-center justify-center gap-1 text-[11px] ${isActive ? 'font-medium text-primary' : 'text-text-secondary'}`
              }
            >
              <span className="text-lg leading-none" aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
