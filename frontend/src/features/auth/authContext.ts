import { createContext, useContext } from 'react'
import type { LoginRequest, RegisterRequest, User } from '../../types/api'

/** Why the last session ended, so the login page can explain an unexpected sign-out. */
export type SessionEndReason = 'expired' | null

export interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  sessionEndReason: SessionEndReason
  login: (credentials: LoginRequest) => Promise<void>
  register: (details: RegisterRequest) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within <AuthProvider>')
  return context
}
  