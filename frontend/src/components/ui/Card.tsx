import type { ReactNode } from 'react'
import styles from './Card.module.css'

export interface CardProps {
  title?: string
  /** Shown next to the title, e.g. an item count. */
  count?: number
  actions?: ReactNode
  /** Removes body padding, for lists and tables that manage their own spacing. */
  flush?: boolean
  as?: 'section' | 'div' | 'aside'
  className?: string
  children: ReactNode
}

export function Card({
  title,
  count,
  actions,
  flush = false,
  as: Element = 'section',
  className,
  children,
}: CardProps) {
  return (
    <Element className={[styles.card, className].filter(Boolean).join(' ')}>
      {(title || actions) && (
        <header className={styles.header}>
          {title && (
            <h2 className={styles.title}>
              {title}
              {count !== undefined && <span className={styles.count}>{count}</span>}
            </h2>
          )}
          {actions}
        </header>
      )}
      <div className={flush ? styles.flush : styles.body}>{children}</div>
    </Element>
  )
}
