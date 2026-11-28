import { Link } from 'react-router'
import { ChevronRight } from 'lucide-react'
import styles from './Breadcrumbs.module.css'

export interface BreadcrumbItem {
  label: string
  /** Omit for the current page. */
  to?: string
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={styles.list}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <li key={`${item.label}-${index}`} className={styles.item}>
              {item.to && !isLast ? (
                <Link to={item.to} className={styles.link}>
                  {item.label}
                </Link>
              ) : (
                <span className={styles.current} aria-current={isLast ? 'page' : undefined}>
                  {item.label}
                </span>
              )}
              {!isLast && <ChevronRight size={14} className={styles.separator} aria-hidden />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
