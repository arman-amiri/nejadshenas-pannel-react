import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useIsAuthenticated } from '../stores/authStore'
import { paths } from '../routes/paths'

export function ProtectedRoute() {
  const isAuthenticated = useIsAuthenticated()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to={paths.login} replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}
