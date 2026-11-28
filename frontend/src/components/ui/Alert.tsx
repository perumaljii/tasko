import type { ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'
import styles from './States.module.css'

export type AlertTone = 'error' | 'info' | 'warning' | 'success'

const ICONS: Record<AlertTone, ReactNode> = {
  error: <CircleAlert size={16} />,
  info: <Info size={16} />,
  warning: <TriangleAlert size={16} />,
  success: <CircleCheck size={16} />,
}

export interface AlertProps {
  tone?: AlertTone
  title?: string
  children?: ReactNode
  className?: string
}

/** Inline message, e.g. a form-level API error. Errors are announced to screen readers. */
export function Alert({ tone = 'info', title, children, className }: AlertProps) {
  return (
    <div
      className={[styles.alert, styles[tone], className].filter(Boolean).join(' ')}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <span className={styles.alertIcon} aria-hidden>
        {ICONS[tone]}
      </span>
      <div className={styles.alertBody}>
        {title && <p className={styles.alertTitle}>{title}</p>}
        {children && <div>{children}</div>}
      </div>
    </div>
  )
}
