import { useCallback, useMemo } from 'react'
import { Link, Outlet, useParams } from 'react-router'
import { SearchX } from 'lucide-react'
import { buttonClassName } from '../../components/ui/buttonStyles'
import { EmptyState, ErrorState } from '../../components/ui/EmptyState'
import { PageLoader } from '../../components/ui/Spinner'
import { WorkspaceSidebar } from '../../components/workspaces/WorkspaceSidebar'
import { WorkspacesSidebar } from '../../components/workspaces/WorkspacesSidebar'
import { useAsync } from '../../hooks/useAsync'
import { AppShell } from '../../layouts/AppShell'
import { paths } from '../../routes/paths'
import { projectService } from '../../services/projectService'
import { statusService } from '../../services/statusService'
import { workspaceService } from '../../services/workspaceService'
import { useAuth } from '../auth/authContext'
import { WorkspaceContext, type WorkspaceContextValue } from './workspaceContext'
import { useWorkspaces } from './workspacesContext'

const PROJECT_CREATOR_ROLES = new Set(['Admin', 'Member'])

/**
 * Route element for /workspaces/:workspaceId/*. The API has no "get workspace"
 * endpoint, so the workspace is resolved from the user's workspace list, which
 * also means non-members see "not found" rather than another team's data.
 */
export function WorkspaceLayout() {
  const { workspaceId = '' } = useParams()
  const { user } = useAuth()
  const workspaces = useWorkspaces()

  const fetchMembers = useCallback(
    (signal: AbortSignal) => workspaceService.listMembers(workspaceId, signal),
    [workspaceId],
  )
  const fetchProjects = useCallback(
    (signal: AbortSignal) => projectService.list(workspaceId, signal),
    [workspaceId],
  )
  const fetchStatuses = useCallback(
    (signal: AbortSignal) => statusService.list(workspaceId, signal),
    [workspaceId],
  )
  const members = useAsync(fetchMembers)
  const projects = useAsync(fetchProjects)
  const statuses = useAsync(fetchStatuses)

  const workspace = workspaces.data?.find((candidate) => candidate.id === workspaceId)
  const currentRole = members.data?.find((member) => member.user_id === user?.id)?.role ?? null

  const value = useMemo<WorkspaceContextValue | null>(
    () =>
      workspace
        ? {
            workspace,
            members,
            projects,
            statuses,
            currentRole,
            canCreateProjects: currentRole !== null && PROJECT_CREATOR_ROLES.has(currentRole),
            isAdmin: currentRole === 'Admin',
          }
        : null,
    [workspace, members, projects, statuses, currentRole],
  )

  let content
  if (workspaces.error) {
    content = (
      <ErrorState
        title="Couldn't load workspace"
        message={workspaces.error.message}
        onRetry={workspaces.reload}
      />
    )
  } else if (!workspaces.data) {
    content = <PageLoader label="Loading workspace…" />
  } else if (!value) {
    content = (
      <EmptyState
        icon={<SearchX size={22} />}
        title="Workspace not found"
        description="This workspace doesn't exist, or you're not a member of it."
        action={
          <Link to={paths.workspaces} className={buttonClassName({ variant: 'primary' })}>
            View your workspaces
          </Link>
        }
      />
    )
  } else {
    content = (
      <WorkspaceContext.Provider value={value}>
        <Outlet />
      </WorkspaceContext.Provider>
    )
  }

  return (
    <AppShell
      sidebar={
        workspace ? (
          <WorkspaceSidebar workspace={workspace} projects={projects} currentRole={currentRole} />
        ) : (
          <WorkspacesSidebar />
        )
      }
    >
      {content}
    </AppShell>
  )
}
