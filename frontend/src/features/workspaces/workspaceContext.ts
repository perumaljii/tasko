import { createContext, useContext } from 'react'
import type { AsyncResource } from '../../hooks/useAsync'
import type { Project, TicketStatus, Workspace, WorkspaceMember } from '../../types/api'

export interface WorkspaceContextValue {
  workspace: Workspace
  members: AsyncResource<WorkspaceMember[]>
  projects: AsyncResource<Project[]>
  /** Ticket statuses, ordered by position. Shared by every project in the workspace. */
  statuses: AsyncResource<TicketStatus[]>
  /** The signed-in user's role here, once members have loaded. */
  currentRole: string | null
  /** Mirrors the backend rule: only Admins and Members may create projects. */
  canCreateProjects: boolean
  /** Mirrors the backend rule: only Admins may create ticket statuses. */
  isAdmin: boolean
}

export const WorkspaceContext = createContext<WorkspaceContextValue | null>(null)

export function useWorkspace() {
  const context = useContext(WorkspaceContext)
  if (!context) throw new Error('useWorkspace must be used within a workspace route')
  return context
}
