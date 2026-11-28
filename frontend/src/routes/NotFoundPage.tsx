import { Link, isRouteErrorResponse, useRouteError } from 'react-router'
import { CircleAlert, Compass } from 'lucide-react'
import { buttonClassName } from '../components/ui/buttonStyles'
import { EmptyState } from '../components/ui/EmptyState'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { paths } from './paths'

const pageStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '100vh',
  padding: 'var(--space-4)',
}

const homeLink = (
  <Link to={paths.workspaces} className={buttonClassName({ variant: 'primary' })}>
    Go to workspaces
  </Link>
)

export function NotFoundPage() {
  useDocumentTitle('Page not found')
  return (
    <main style={pageStyle}>
      <EmptyState
        icon={<Compass size={22} />}
        title="Page not found"
        description="The page you're looking for doesn't exist or has moved."
        action={homeLink}
      />
    </main>
  )
}

/** Last-resort boundary for unexpected render errors anywhere in the route tree. */
export function RouteErrorPage() {
  const error = useRouteError()
  useDocumentTitle('Something went wrong')

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFoundPage />
  }

  console.error(error)
  return (
    <main style={pageStyle}>
      <EmptyState
        icon={<CircleAlert size={22} />}
        title="Something went wrong"
        description="An unexpected error occurred. Reload the page or head back to your workspaces."
        action={homeLink}
      />
    </main>
  )
}
