import type { ReactNode } from 'react'
import { CircleAlert, RefreshCw } from 'lucide-react'
import { Button } from './Button'
import styles from './States.module.css'

export interface EmptyStateProps {
  icon: ReactNode
  title: string
  description?: ReactNode
  action?: ReactNode
  compact?: boolean
}

export function EmptyState({ icon, title, description, action, compact = false }: EmptyStateProps) {
  return (
    <div className={[styles.state, compact && styles.compact].filter(Boolean).join(' ')}>
      <div className={styles.stateIcon} aria-hidden>
        {icon}
      </div>
      <h2 className={styles.stateTitle}>{title}</h2>
      {description && <p className={styles.stateDescription}>{description}</p>}
      {action && <div className={styles.stateAction}>{action}</div>}
    </div>
  )
}

export interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
  action?: ReactNode
  compact?: boolean
}

/** Section-level failure with an optional retry. */
export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  action,
  compact = false,
}: ErrorStateProps) {
  return (
    <div
      className={[styles.state, compact && styles.compact].filter(Boolean).join(' ')}
      role="alert"
    >
      <div className={`${styles.stateIcon} ${styles.errorIcon}`} aria-hidden>
        <CircleAlert size={22} />
      </div>
      <h2 className={styles.stateTitle}>{title}</h2>
      <p className={styles.stateDescription}>{message}</p>
      {(onRetry || action) && (
        <div className={styles.stateAction}>
          {onRetry && (
            <Button icon={<RefreshCw size={14} aria-hidden />} onClick={onRetry}>
              Try again
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  )
}
