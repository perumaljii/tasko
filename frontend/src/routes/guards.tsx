import { Navigate, Outlet, useLocation, type Location } from 'react-router'
import { useAuth } from '../features/auth/authContext'
import { paths } from './paths'

interface RedirectState {
  from?: Location
}

/** Renders child routes only for signed-in users; others go to login and come back afterwards. */
export function ProtectedRoute() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to={paths.login} replace state={{ from: location } satisfies RedirectState} />
  }

  return <Outlet />
}

/** Login and sign-up are only for signed-out users; signed-in users continue where they were headed. */
export function PublicOnlyRoute() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

  if (isAuthenticated) {
    const from = (location.state as RedirectState | null)?.from
    const destination = from ? `${from.pathname}${from.search}${from.hash}` : paths.workspaces
    return <Navigate to={destination} replace />
  }

  return <Outlet />
}
