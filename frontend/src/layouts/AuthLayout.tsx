import { Outlet } from 'react-router'
import { FolderKanban, LayoutGrid, MessageSquare, SquareKanban } from 'lucide-react'
import styles from './AuthLayout.module.css'

const FEATURES = [
  { icon: LayoutGrid, text: 'Organize teams into workspaces' },
  { icon: FolderKanban, text: 'Plan work in focused projects' },
  { icon: MessageSquare, text: 'Track tickets and discuss them in context' },
]

export function AuthLayout() {
  return (
    <div className={styles.layout}>
      <aside className={styles.brandPanel} aria-hidden>
        <div className={styles.brand}>
          <span className={styles.logo}>
            <SquareKanban size={18} />
          </span>
          Tasko
        </div>
        <div className={styles.pitch}>
          <p className={styles.pitchTitle}>Ship projects with clarity.</p>
          <p className={styles.pitchText}>
            One place for your team&apos;s workspaces, projects and tickets.
          </p>
          <ul className={styles.features}>
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className={styles.feature}>
                <span className={styles.featureIcon}>
                  <Icon size={16} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className={styles.footnote}>© {new Date().getFullYear()} Tasko</p>
      </aside>

      <main className={styles.formPanel}>
        <div className={styles.formContainer}>
          <div className={`${styles.brand} ${styles.mobileBrand}`}>
            <span className={styles.logo} aria-hidden>
              <SquareKanban size={18} />
            </span>
            Tasko
          </div>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
