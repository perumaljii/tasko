import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ChevronRight } from 'lucide-react'
import styles from './LinkCard.module.css'

export interface LinkCardProps {
  to: string
  title: string
  leading?: ReactNode
  subtitle?: ReactNode
  /** Clamped to two lines; pass `null` to render the placeholder. */
  description?: string | null
  descriptionPlaceholder?: string
  footer?: ReactNode
}

/** A whole-card navigation link used for workspaces and projects. */
export function LinkCard({
  to,
  title,
  leading,
  subtitle,
  description,
  descriptionPlaceholder = 'No description',
  footer,
}: LinkCardProps) {
  return (
    <Link to={to} className={styles.card}>
      <div className={styles.head}>
        {leading}
        <div className={styles.titles}>
          <h3 className={styles.title} title={title}>
            {title}
          </h3>
          {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
        </div>
        <ChevronRight size={18} className={styles.arrow} aria-hidden />
      </div>
      {description !== undefined && (
        <p className={description ? styles.description : `${styles.description} ${styles.placeholder}`}>
          {description || descriptionPlaceholder}
        </p>
      )}
      {footer && <div className={styles.footer}>{footer}</div>}
    </Link>
  )
}

export function LinkCardFooterItem({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <span className={styles.footerItem}>
      {icon}
      {children}
    </span>
  )
}

/** Responsive grid for LinkCards. */
export function CardGrid({ label, children }: { label: string; children: ReactNode }) {
  return (
    <ul className={styles.grid} aria-label={label}>
      {children}
    </ul>
  )
}
