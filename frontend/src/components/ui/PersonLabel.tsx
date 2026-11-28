import { Avatar } from './Avatar'
import styles from './PersonLabel.module.css'

export interface PersonLabelProps {
  /** Resolved display name, or null/undefined when unknown. */
  name?: string | null
  /** User id; null means nobody (e.g. unassigned). */
  userId: string | null
  emptyLabel?: string
  size?: 'xs' | 'sm' | 'md'
}

/** Avatar + name for a user referenced by id. */
export function PersonLabel({ name, userId, emptyLabel = 'Unassigned', size = 'sm' }: PersonLabelProps) {
  if (!userId) {
    return (
      <span className={styles.person}>
        <Avatar size={size} />
        <span className={`${styles.name} ${styles.muted}`}>{emptyLabel}</span>
      </span>
    )
  }

  const label = name ?? 'Unknown user'
  return (
    <span className={styles.person} title={name ? undefined : `User ${userId}`}>
      <Avatar name={name ?? '?'} seed={userId} size={size} />
      <span className={name ? styles.name : `${styles.name} ${styles.muted}`}>{label}</span>
    </span>
  )
}
