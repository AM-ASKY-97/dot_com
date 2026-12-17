import { Navigate, Outlet, useLocation, type Location } from 'react-router'
import { useAuth } from '../hooks/useAuth'

/** Router state that remembers which page a guest wanted to open. */
interface RedirectState {
  from?: Location
}

export function ProtectedRoute() {
  const { user, endedBy } = useAuth()
  const location = useLocation()

  if (!user) {
    // After a deliberate logout the next person to log in should start at the home page.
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
