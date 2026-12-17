import { Navigate, Outlet, useLocation, type Location } from 'react-router'
import { useAuth } from '../hooks/useAuth'

interface RedirectState {
  from?: Location
}

export function ProtectedRoute() {
  const { user, endedBy } = useAuth()
  const location = useLocation()

  if (!user) {
    const state: RedirectState = endedBy === 'logout' ? {} : { from: location }

    return <Navigate to="/login" replace state={state} />
  }

  return <Outlet />
}

export function GuestRoute() {
  const { user } = useAuth()
  const state = useLocation().state as RedirectState | null

  return user ? <Navigate to={state?.from ?? '/'} replace /> : <Outlet />
}
