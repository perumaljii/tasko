import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Pencil, SearchX } from 'lucide-react'
import { PageHeader } from '../../components/navigation/PageHeader'
import { DueDate } from '../../components/tickets/DueDate'
import { EditTicketModal } from '../../components/tickets/EditTicketModal'
import { PriorityBadge } from '../../components/tickets/PriorityBadge'
import { TicketStatusBadge } from '../../components/tickets/TicketStatusBadge'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { buttonClassName } from '../../components/ui/buttonStyles'
import { Card } from '../../components/ui/Card'
import { EmptyState, ErrorState } from '../../components/ui/EmptyState'
import { PersonLabel } from '../../components/ui/PersonLabel'
import { PageLoader } from '../../components/ui/Spinner'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { paths } from '../../routes/paths'
import type { Ticket } from '../../types/api'
import { formatDateTime, formatRelativeTime, shortId } from '../../utils/format'
import { useProject } from '../projects/projectContext'
import { TicketAttachment } from './TicketAttachment'
import { TicketComments } from './TicketComments'
import styles from './TicketDetailPage.module.css'

export function TicketDetailPage() {
  const { ticketId = '' } = useParams()
  const { workspace, project, tickets, projectMembers, people, statuses, statusById, replaceTicket } =
    useProject()
  const [isEditOpen, setIsEditOpen] = useState(false)
  // Tracks which ticket was just saved, so the notice doesn't follow navigation to another ticket.
  const [savedTicketId, setSavedTicketId] = useState<string | null>(null)

  const ticket = tickets.data?.find((candidate) => candidate.id === ticketId)
  useDocumentTitle(ticket ? ticket.title : 'Ticket')

  const projectPath = paths.project(workspace.id, project.id)
  const breadcrumbs = [
    { label: 'Workspaces', to: paths.workspaces },
    { label: workspace.name, to: paths.workspace(workspace.id) },
    { label: project.name, to: projectPath },
    { label: ticket ? shortId(ticket.id) : 'Ticket' },
  ]

  if (tickets.error) {
    return (
      <ErrorState title="Couldn't load ticket" message={tickets.error.message} onRetry={tickets.reload} />
    )
  }

  if (!tickets.data) {
    return <PageLoader label="Loading ticket…" />
  }

  if (!ticket) {
    return (
      <EmptyState
        icon={<SearchX size={22} />}
        title="Ticket not found"
        description={`This ticket doesn't exist in ${project.name}, or it may have been removed.`}
        action={
          <Link to={projectPath} className={buttonClassName({ variant: 'primary' })}>
            Back to {project.name}
          </Link>
        }
      />
    )
  }

  const handleSaved = (updated: Ticket) => {
    replaceTicket(updated)
    setIsEditOpen(false)
    setSavedTicketId(updated.id)
  }

  const reporter = people.get(ticket.reporter_id)
  const assignee = ticket.assignee_id ? people.get(ticket.assignee_id) : undefined

  return (
    <>
      <PageHeader
        breadcrumbs={breadcrumbs}
        title={ticket.title}
        meta={
          <>
            <Badge mono title={ticket.id}>
              {project.project_key} · {shortId(ticket.id)}
            </Badge>
            <span className={styles.metaItem}>
              Opened {formatRelativeTime(ticket.created_at)} by {reporter?.name ?? 'an unknown user'}
            </span>
          </>
        }
        actions={
          <Button
            icon={<Pencil size={15} aria-hidden />}
            onClick={() => {
              setSavedTicketId(null)
              setIsEditOpen(true)
            }}
          >
            Edit
          </Button>
        }
      />

      <div className={styles.layout}>
        <div className={styles.main}>
          {savedTicketId === ticket.id && <Alert tone="success">Ticket updated.</Alert>}

          <Card title="Description">
            {ticket.description ? (
              <p className={styles.description}>{ticket.description}</p>
            ) : (
              <p className={styles.placeholder}>No description provided.</p>
            )}
            <TicketAttachment key={ticket.id} ticketId={ticket.id} />
          </Card>

          <TicketComments ticketId={ticket.id} people={people} />
        </div>

        <Card as="aside" title="Details" className={styles.details}>
          <dl className={styles.fields}>
            <dt>Status</dt>
            <dd>
              <TicketStatusBadge status={statusById.get(ticket.status_id)} />
            </dd>

            <dt>Priority</dt>
            <dd>
              <PriorityBadge priority={ticket.priority} />
            </dd>

            <dt>Assignee</dt>
            <dd>
              <PersonLabel userId={ticket.assignee_id} name={assignee?.name} />
            </dd>

            <dt>Reporter</dt>
            <dd>
              <PersonLabel userId={ticket.reporter_id} name={reporter?.name} />
            </dd>

            <dt>Due date</dt>
            <dd>
              <DueDate date={ticket.due_date} emptyLabel="None" />
            </dd>
          </dl>

          <hr className={styles.divider} />

          <dl className={styles.fields}>
            <dt>Created</dt>
            <dd>{formatDateTime(ticket.created_at)}</dd>

            <dt>Updated</dt>
            <dd>{formatDateTime(ticket.updated_at)}</dd>

            <dt>ID</dt>
            <dd className={styles.mono}>{ticket.id}</dd>
          </dl>
        </Card>
      </div>

      <EditTicketModal
        ticket={ticket}
        open={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSaved={handleSaved}
        statuses={statuses}
        projectMembers={projectMembers}
        people={people}
      />
    </>
  )
}
