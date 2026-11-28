import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { setUnauthorizedHandler } from '../../services/apiClient'
import { authService } from '../../services/authService'
import { tokenStorage, type StoredSession } from '../../services/tokenStorage'
import type { AuthResponse, LoginRequest, RegisterRequest } from '../../types/api'
import { AuthContext, type AuthContextValue, type SessionEndReason } from './authContext'

function toSession(response: AuthResponse): StoredSession {
  return {
    accessToken: response.access_token,
    expiresAt: Date.now() + response.expires_in * 1000,
    user: response.user,
  }
}

// setTimeout overflows above ~24.8 days; tokens here live for minutes.
const MAX_TIMEOUT_MS = 2_147_483_647

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<StoredSession | null>(() => tokenStorage.get())
  const [sessionEndReason, setSessionEndReason] = useState<SessionEndReason>(null)

  const startSession = useCallback((response: AuthResponse) => {
    const next = toSession(response)
    tokenStorage.set(next)
    setSessionEndReason(null)
    setSession(next)
  }, [])

  const expireSession = useCallback(() => {
    tokenStorage.clear()
    setSessionEndReason('expired')
    setSession(null)
  }, [])

  // Any authenticated request rejected with 401 (expired or revoked token) ends the session.
  useEffect(() => {
    setUnauthorizedHandler(expireSession)
    return () => setUnauthorizedHandler(null)
  }, [expireSession])

  // Sign out proactively when the token's lifetime runs out.
  useEffect(() => {
    if (!session) return
    const remaining = Math.min(Math.max(session.expiresAt - Date.now(), 0), MAX_TIMEOUT_MS)
    const timer = window.setTimeout(expireSession, remaining)
    return () => window.clearTimeout(timer)
  }, [session, expireSession])

  // Keep tabs in sync: signing in or out in one tab applies to all of them.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === tokenStorage.STORAGE_KEY || event.key === null) {
        setSession(tokenStorage.get())
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const login = useCallback(
    async (credentials: LoginRequest) => startSession(await authService.login(credentials)),
    [startSession],
  )

  const register = useCallback(
    async (details: RegisterRequest) => startSession(await authService.register(details)),
    [startSession],
  )

  const logout = useCallback(async () => {
    try {
      // Revokes the token server-side so it cannot be reused.
      await authService.logout()
    } catch (error) {
      // The local session is cleared regardless: an already-expired token or an
      // unreachable server must not keep the user signed in on this device.
      console.warn('Server-side logout failed; clearing local session.', error)
    } finally {
      tokenStorage.clear()
      setSessionEndReason(null)
      setSession(null)
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      isAuthenticated: session !== null,
      sessionEndReason,
      login,
      register,
      logout,
    }),
    [session, sessionEndReason, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
