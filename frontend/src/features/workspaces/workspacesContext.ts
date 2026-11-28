import { createContext, useContext } from 'react'
import type { AsyncResource } from '../../hooks/useAsync'
import type { Workspace } from '../../types/api'

/** The signed-in user's workspaces, loaded once and shared by every authenticated page. */
export const WorkspacesContext = createContext<AsyncResource<Workspace[]> | null>(null)

export function useWorkspaces() {
  const context = useContext(WorkspacesContext)
  if (!context) throw new Error('useWorkspaces must be used within <WorkspacesProvider>')
  return context
}
