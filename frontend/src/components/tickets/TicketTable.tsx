import { Link, useNavigate } from 'react-router'
import type { Person } from '../../features/projects/projectContext'
import { paths } from '../../routes/paths'
import type { Ticket, TicketStatus } from '../../types/api'
import { formatDateTime, formatRelativeTime, shortId } from '../../utils/format'
import { PersonLabel } from '../ui/PersonLabel'
import { DueDate } from './DueDate'
import { PriorityBadge } from './PriorityBadge'
import { TicketStatusBadge } from './TicketStatusBadge'
import styles from './TicketTable.module.css'

export interface TicketTableProps {
  tickets: Ticket[]
  workspaceId: string
  people: ReadonlyMap<string, Person>
  statusById: ReadonlyMap<string, TicketStatus>
}

export function TicketTable({ tickets, workspaceId, people, statusById }: TicketTableProps) {
  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col" className={styles.id}>
              ID
            </th>
            <th scope="col">Summary</th>
            <th scope="col">Status</th>
            <th scope="col">Priority</th>
            <th scope="col" className={styles.hideMd}>
              Assignee
            </th>
            <th scope="col" className={styles.hideLg}>
              Due
            </th>
            <th scope="col" className={styles.hideLg}>
              Updated
            </th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <TicketRow
              key={ticket.id}
              ticket={ticket}
              workspaceId={workspaceId}
              people={people}
              status={statusById.get(ticket.status_id)}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}

interface TicketRowProps {
  ticket: Ticket
  workspaceId: string
  people: ReadonlyMap<string, Person>
  status: TicketStatus | undefined
}

function TicketRow({ ticket, workspaceId, people, status }: TicketRowProps) {
  const navigate = useNavigate()
  const to = paths.ticket(workspaceId, ticket.project_id, ticket.id)
  const assignee = ticket.assignee_id ? people.get(ticket.assignee_id) : undefined

  return (
    <tr
      className={styles.row}
      // The whole row is a mouse target; the title link is the keyboard/screen-reader target.
      onClick={(event) => {
        if (!(event.target as HTMLElement).closest('a')) navigate(to)
      }}
    >
      <td className={styles.id}>
        <span className={styles.idText} title={ticket.id}>
          {shortId(ticket.id)}
        </span>
      </td>
      <td className={styles.summary}>
        <Link to={to} className={styles.title}>
          {ticket.title}
        </Link>
      </td>
      <td className={styles.compactCell}>
        <TicketStatusBadge status={status} />
      </td>
      <td className={styles.compactCell}>
        <PriorityBadge priority={ticket.priority} />
      </td>
      <td className={`${styles.assignee} ${styles.hideMd}`}>
        <PersonLabel userId={ticket.assignee_id} name={assignee?.name} size="xs" />
      </td>
      <td className={`${styles.compactCell} ${styles.hideLg}`}>
        <DueDate date={ticket.due_date} />
      </td>
      <td className={`${styles.compactCell} ${styles.hideLg}`}>
        <time className={styles.muted} dateTime={ticket.updated_at} title={formatDateTime(ticket.updated_at)}>
          {formatRelativeTime(ticket.updated_at)}
        </time>
      </td>
    </tr>
  )
}
