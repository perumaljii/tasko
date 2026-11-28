import { useState, type ReactNode } from 'react'
import { Topbar } from '../components/navigation/Topbar'
import styles from './AppShell.module.css'

const SIDEBAR_ID = 'app-sidebar'

export interface AppShellProps {
  /** Context-specific navigation (workspace list, or a workspace's projects). */
  sidebar: ReactNode
  children: ReactNode
}

/** Authenticated page frame: top bar, collapsible sidebar and main content area. */
export function AppShell({ sidebar, children }: AppShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const closeSidebar = () => setIsSidebarOpen(false)

  return (
    <div className={styles.shell}>
      <a href="#main-content" className={styles.skipLink}>
        Skip to content
      </a>
      <Topbar
        sidebarId={SIDEBAR_ID}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
      />
      <div className={styles.body}>
        <aside
          id={SIDEBAR_ID}
          className={[styles.sidebar, isSidebarOpen && styles.open].filter(Boolean).join(' ')}
          // On small screens the sidebar is an overlay: following a link or pressing Escape closes it.
          onClick={(event) => {
            if ((event.target as HTMLElement).closest('a')) closeSidebar()
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') closeSidebar()
          }}
        >
          {sidebar}
        </aside>
        {isSidebarOpen && <div className={styles.overlay} onClick={closeSidebar} aria-hidden />}
        <main id="main-content" className={styles.main} tabIndex={-1}>
          <div className={styles.content}>{children}</div>
        </main>
      </div>
    </div>
  )
}
