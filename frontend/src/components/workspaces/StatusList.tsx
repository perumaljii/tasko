import type { TicketStatus } from '../../types/api'
import { TicketStatusBadge } from '../tickets/TicketStatusBadge'
import styles from './MemberList.module.css'

/** The workspace's ticket statuses in board order. */
export function StatusList({ statuses }: { statuses: TicketStatus[] }) {
  return (
    <ol className={styles.list}>
      {statuses.map((status) => (
        <li key={status.id} className={styles.item}>
          <span className={styles.email} aria-label={`Position ${status.position}`}>
            {status.position}
          </span>
          <div className={styles.text}>
            <TicketStatusBadge status={status} />
          </div>
          <span className={styles.email}>{status.category}</span>
        </li>
      ))}
    </ol>
  )
}
