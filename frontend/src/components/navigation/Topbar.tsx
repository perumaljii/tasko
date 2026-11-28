import { useState } from 'react'
import { Link } from 'react-router'
import { Check, Copy, LogOut, Menu, SquareKanban, X } from 'lucide-react'
import { useAuth } from '../../features/auth/authContext'
import { paths } from '../../routes/paths'
import { fullName } from '../../utils/format'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import styles from './Topbar.module.css'

export interface TopbarProps {
  isSidebarOpen: boolean
  onToggleSidebar: () => void
  sidebarId: string
}

export function Topbar({ isSidebarOpen, onToggleSidebar, sidebarId }: TopbarProps) {
  const { user, logout } = useAuth()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')

  // Workspace Admins add members by user ID, so users need an easy way to share theirs.
  const copyUserId = async () => {
    if (!user) return
    try {
      await navigator.clipboard.writeText(user.id)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
    window.setTimeout(() => setCopyState('idle'), 2000)
  }

  const handleLogout = async () => {
    setIsLoggingOut(true)
    // The route guard redirects to login once the session is cleared.
    await logout()
  }

  const name = user ? fullName(user) : ''

  return (
    <header className={styles.topbar}>
      <Button
        variant="ghost"
        size="md"
        iconOnly
        className={styles.menuButton}
        aria-label={isSidebarOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={isSidebarOpen}
        aria-controls={sidebarId}
        onClick={onToggleSidebar}
      >
        {isSidebarOpen ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
      </Button>

      <Link to={paths.workspaces} className={styles.brand}>
        <span className={styles.logo} aria-hidden>
          <SquareKanban size={16} />
        </span>
        Tasko
      </Link>

      <div className={styles.spacer} />

      {user && (
        <div className={styles.user}>
          <Avatar name={name} seed={user.id} size="sm" />
          <div className={styles.userText}>
            <span className={styles.userName}>{name}</span>
            <span className={styles.userEmail}>{user.email}</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            onClick={copyUserId}
            aria-label="Copy my user ID"
            title={
              copyState === 'copied'
                ? 'User ID copied'
                : copyState === 'failed'
                  ? `Couldn't copy. Your user ID: ${user.id}`
                  : 'Copy my user ID (share it with an Admin to be added to a workspace)'
            }
          >
            {copyState === 'copied' ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
          </Button>
          <span className="visually-hidden" aria-live="polite">
            {copyState === 'copied' ? 'User ID copied to clipboard' : ''}
            {copyState === 'failed' ? `Couldn't copy. Your user ID is ${user.id}` : ''}
          </span>
        </div>
      )}

      <span className={styles.divider} aria-hidden />

      <Button
        variant="ghost"
        size="sm"
        icon={<LogOut size={15} aria-hidden />}
        onClick={handleLogout}
        isLoading={isLoggingOut}
        aria-label="Log out"
      >
        <span className={styles.logoutLabel}>Log out</span>
      </Button>
    </header>
  )
}
