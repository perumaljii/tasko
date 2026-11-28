import { useCallback, useMemo } from 'react'
import { Link, Outlet, useParams } from 'react-router'
import { SearchX } from 'lucide-react'
import { buttonClassName } from '../../components/ui/buttonStyles'
import { EmptyState, ErrorState } from '../../components/ui/EmptyState'
import { PageLoader } from '../../components/ui/Spinner'
import { useAsync } from '../../hooks/useAsync'
import { paths } from '../../routes/paths'
import { projectService } from '../../services/projectService'
import { ticketService } from '../../services/ticketService'
import type { Ticket } from '../../types/api'
import { fullName } from '../../utils/format'
import { useWorkspace } from '../workspaces/workspaceContext'
import { ProjectContext, type Person, type ProjectContextValue } from './projectContext'

/**
 * Route element for .../projects/:projectId/*. There is no "get project" or
 * "get ticket" endpoint, so the project comes from the workspace's project list
 * and its tickets are loaded once here for both the list and detail pages.
 */
export function ProjectLayout() {
  const { projectId = '' } = useParams()
  const { workspace, members, projects, statuses } = useWorkspace()

  const fetchTickets = useCallback(
    (signal: AbortSignal) => ticketService.listByProject(projectId, signal),
    [projectId],
  )
  const fetchProjectMembers = useCallback(
    (signal: AbortSignal) => projectService.listMembers(projectId, signal),
    [projectId],
  )
  const tickets = useAsync(fetchTickets)
  const projectMembers = useAsync(fetchProjectMembers)
  const { setData: setTickets } = tickets

  const people = useMemo(() => {
    const directory = new Map<string, Person>()
    for (const member of [...(projectMembers.data ?? []), ...(members.data ?? [])]) {
      directory.set(member.user_id, { id: member.user_id, name: fullName(member), email: member.email })
    }
    return directory
  }, [members.data, projectMembers.data])

  const statusById = useMemo(
    () => new Map((statuses.data ?? []).map((status) => [status.id, status])),
    [statuses.data],
  )

  const replaceTicket = useCallback(
    (updated: Ticket) =>
      setTickets((current) => current.map((ticket) => (ticket.id === updated.id ? updated : ticket))),
    [setTickets],
  )

  const addTicket = useCallback(
    (created: Ticket) => setTickets((current) => [created, ...current]),
    [setTickets],
  )

  const project = projects.data?.find((candidate) => candidate.id === projectId)

  const value = useMemo<ProjectContextValue | null>(
    () =>
      project
        ? {
            workspace,
            project,
            tickets,
            projectMembers,
            people,
            statuses,
            statusById,
            replaceTicket,
            addTicket,
          }
        : null,
    [workspace, project, tickets, projectMembers, people, statuses, statusById, replaceTicket, addTicket],
  )

  if (projects.error) {
    return (
      <ErrorState
        title="Couldn't load project"
        message={projects.error.message}
        onRetry={projects.reload}
      />
    )
  }

  if (!projects.data) {
    return <PageLoader label="Loading project…" />
  }

  if (!value) {
    return (
      <EmptyState
        icon={<SearchX size={22} />}
        title="Project not found"
        description={`This project doesn't exist in ${workspace.name}, or it may have been removed.`}
        action={
          <Link to={paths.workspace(workspace.id)} className={buttonClassName({ variant: 'primary' })}>
            Back to {workspace.name}
          </Link>
        }
      />
    )
  }

  return (
    <ProjectContext.Provider value={value}>
      <Outlet />
    </ProjectContext.Provider>
  )
}
