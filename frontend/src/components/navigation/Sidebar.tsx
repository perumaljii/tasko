import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { Spinner } from '../ui/Spinner'
import styles from './Sidebar.module.css'

export function SidebarNav({ label, children }: { label: string; children: ReactNode }) {
  return (
    <nav className={styles.sidebar} aria-label={label}>
      {children}
    </nav>
  )
}

export interface SidebarSectionProps {
  title?: string
  isLoading?: boolean
  children: ReactNode
}

export function SidebarSection({ title, isLoading, children }: SidebarSectionProps) {
  return (
    <div className={styles.section}>
      {title && (
        <div className={styles.sectionHeader}>
          <span className={styles.sectionTitle}>{title}</span>
          {isLoading && <Spinner size={12} label={`Loading ${title.toLowerCase()}`} />}
        </div>
      )}
      <ul className={styles.list}>{children}</ul>
    </div>
  )
}

export interface SidebarLinkProps {
  to: string
  icon: ReactNode
  children: ReactNode
  trailing?: ReactNode
  /** Only mark active on an exact match (not for nested routes). */
  end?: boolean
}

export function SidebarLink({ to, icon, children, trailing, end }: SidebarLinkProps) {
  return (
    <li>
      <NavLink
        to={to}
        end={end}
        className={({ isActive }) => [styles.link, isActive && styles.active].filter(Boolean).join(' ')}
      >
        <span className={styles.linkIcon} aria-hidden>
          {icon}
        </span>
        <span className={styles.linkLabel}>{children}</span>
        {trailing && <span className={styles.trailing}>{trailing}</span>}
      </NavLink>
    </li>
  )
}

export interface SidebarContextHeaderProps {
  leading: ReactNode
  title: string
  subtitle?: ReactNode
}

/** Identifies the workspace (or other scope) the sidebar navigation belongs to. */
export function SidebarContextHeader({ leading, title, subtitle }: SidebarContextHeaderProps) {
  return (
    <div className={styles.context}>
      {leading}
      <div className={styles.contextText}>
        <p className={styles.contextTitle} title={title}>
          {title}
        </p>
        {subtitle && <p className={styles.contextSubtitle}>{subtitle}</p>}
      </div>
    </div>
  )
}

export function SidebarHint({ children }: { children: ReactNode }) {
  return <li className={styles.hint}>{children}</li>
}
