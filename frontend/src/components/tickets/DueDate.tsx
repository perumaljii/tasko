import { CalendarClock } from 'lucide-react'
import { formatCalendarDate, isOverdue } from '../../utils/format'
import styles from './DueDate.module.css'

export function DueDate({ date, emptyLabel = '—' }: { date: string | null; emptyLabel?: string }) {
  if (!date) {
    return <span className={styles.none}>{emptyLabel}</span>
  }

  const overdue = isOverdue(date)
  return (
    <span className={overdue ? `${styles.date} ${styles.overdue}` : styles.date}>
      {overdue && <CalendarClock size={14} aria-hidden />}
      {formatCalendarDate(date)}
      {overdue && <span className="visually-hidden"> (overdue)</span>}
    </span>
  )
}
