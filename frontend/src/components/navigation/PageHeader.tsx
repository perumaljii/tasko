import type { ReactNode } from 'react'
import { Breadcrumbs, type BreadcrumbItem } from './Breadcrumbs'
import styles from './PageHeader.module.css'

export interface PageHeaderProps {
  title: ReactNode
  breadcrumbs?: BreadcrumbItem[]
  description?: ReactNode
  /** Small metadata row under the title (dates, counts, roles). */
  meta?: ReactNode
  /** Visual shown before the title, e.g. a workspace or project avatar. */
  leading?: ReactNode
  actions?: ReactNode
}

export function PageHeader({
  title,
  breadcrumbs,
  description,
  meta,
  leading,
  actions,
}: PageHeaderProps) {
  return (
    <header className={styles.header}>
      {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumbs items={breadcrumbs} />}
      <div className={styles.row}>
        <div className={styles.heading}>
          {leading}
          <div className={styles.titleGroup}>
            <h1 className={styles.title}>{title}</h1>
            {description && <p className={styles.description}>{description}</p>}
            {meta && <div className={styles.meta}>{meta}</div>}
          </div>
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
    </header>
  )
}
