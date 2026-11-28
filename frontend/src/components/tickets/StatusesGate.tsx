import type { ReactNode } from 'react'
import type { AsyncResource } from '../../hooks/useAsync'
import type { TicketStatus } from '../../types/api'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { PageLoader } from '../ui/Spinner'
import modalStyles from '../ui/Modal.module.css'

export interface StatusesGateProps {
  statuses: AsyncResource<TicketStatus[]>
  onClose: () => void
  /** Rendered once statuses have loaded and at least one exists. */
  children: (statuses: TicketStatus[]) => ReactNode
}

/**
 * Ticket forms need the workspace's statuses for their Status field, so they
 * render only after the statuses load. This covers loading, errors and empty workspaces.
 */
export function StatusesGate({ statuses, onClose, children }: StatusesGateProps) {
  if (statuses.data && statuses.data.length > 0) {
    return children(statuses.data)
  }

  let message
  if (statuses.error) {
    message = (
      <Alert tone="error" title="Couldn't load ticket statuses">
        {statuses.error.message}
      </Alert>
    )
  } else if (!statuses.data) {
    message = <PageLoader label="Loading statuses…" />
  } else {
    message = (
      <Alert tone="warning" title="This workspace has no ticket statuses">
        A workspace Admin needs to add statuses on the workspace overview page before tickets
        can be created.
      </Alert>
    )
  }

  return (
    <>
      <div className={modalStyles.body}>{message}</div>
      <div className={modalStyles.footer}>
        {statuses.error && <Button onClick={statuses.reload}>Try again</Button>}
        <Button onClick={onClose}>Close</Button>
      </div>
    </>
  )
}
