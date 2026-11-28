import { createContext, useContext } from 'react'
import type { AsyncResource } from '../../hooks/useAsync'
import type { Project, ProjectMember, Ticket, TicketStatus, Workspace } from '../../types/api'

export interface Person {
  id: string
  name: string
  email: string
}

export interface ProjectContextValue {
  workspace: Workspace
  project: Project
  tickets: AsyncResource<Ticket[]>
  projectMembers: AsyncResource<ProjectMember[]>
  /** Names for user ids (tickets and comments only carry ids), from workspace and project members. */
  people: ReadonlyMap<string, Person>
  /** The workspace's statuses (ordered) and a lookup for resolving ticket.status_id. */
  statuses: AsyncResource<TicketStatus[]>
  statusById: ReadonlyMap<string, TicketStatus>
  /** Swap in an updated ticket after a successful PATCH. */
  replaceTicket: (ticket: Ticket) => void
  /** Add a newly created ticket to the list. */
  addTicket: (ticket: Ticket) => void
}

export const ProjectContext = createContext<ProjectContextValue | null>(null)

export function useProject() {
  const context = useContext(ProjectContext)
  if (!context) throw new Error('useProject must be used within a project route')
  return context
}
