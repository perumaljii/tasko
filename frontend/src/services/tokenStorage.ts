import type { User } from '../types/api'

export interface StoredSession {
  accessToken: string
  /** Epoch milliseconds after which the token is no longer accepted. */
  expiresAt: number
  user: User
}

const STORAGE_KEY = 'tasko.session'

function isStoredSession(value: unknown): value is StoredSession {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Partial<StoredSession>
  return (
    typeof candidate.accessToken === 'string' &&
    typeof candidate.expiresAt === 'number' &&
    typeof candidate.user === 'object' &&
    candidate.user !== null
  )
}

/**
 * The backend issues a bearer token in the response body (no httpOnly cookie),
 * so the session is kept in localStorage to survive reloads and new tabs.
 * Expired sessions are discarded on read, and logout revokes the token server-side.
 */
export const tokenStorage = {
  STORAGE_KEY,

  get(): StoredSession | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return null
      const parsed: unknown = JSON.parse(raw)
      if (!isStoredSession(parsed) || parsed.expiresAt <= Date.now()) {
        localStorage.removeItem(STORAGE_KEY)
        return null
      }
      return parsed
    } catch {
      return null
    }
  },

  set(session: StoredSession) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    } catch {
      // Storage may be unavailable (private mode); the session still works in memory.
    }
  },

  clear() {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore unavailable storage.
    }
  },
}
