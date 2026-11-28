import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Calendar, FolderKanban, Plus, UserPlus, Users } from 'lucide-react'
import { PageHeader } from '../../components/navigation/PageHeader'
import { CreateProjectModal } from '../../components/projects/CreateProjectModal'
import { ProjectCard } from '../../components/projects/ProjectCard'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState, ErrorState } from '../../components/ui/EmptyState'
import { CardGrid } from '../../components/ui/LinkCard'
import { PageLoader } from '../../components/ui/Spinner'
import { AddWorkspaceMemberModal } from '../../components/workspaces/AddWorkspaceMemberModal'
import { CreateStatusModal } from '../../components/workspaces/CreateStatusModal'
import { MemberList } from '../../components/workspaces/MemberList'
import { RoleBadge } from '../../components/workspaces/RoleBadge'
import { StatusList } from '../../components/workspaces/StatusList'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { paths } from '../../routes/paths'
import type { Project, TicketStatus } from '../../types/api'
import { formatDate, pluralize } from '../../utils/format'
import { useAuth } from '../auth/authContext'
import { useWorkspace } from './workspaceContext'
import { useWorkspaces } from './workspacesContext'
import styles from './WorkspacePage.module.css'

export function WorkspacePage() {
  const { workspace, members, projects, statuses, currentRole, canCreateProjects, isAdmin } =
    useWorkspace()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isCreateStatusOpen, setIsCreateStatusOpen] = useState(false)
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false)
  const { data: allWorkspaces } = useWorkspaces()
  useDocumentTitle(workspace.name)

  // Memoized: the add-member modal refetches suggestions whenever these change identity.
  const otherWorkspaces = useMemo(
    () => (allWorkspaces ?? []).filter((candidate) => candidate.id !== workspace.id),
    [allWorkspaces, workspace.id],
  )
  const existingMemberIds = useMemo(
    () => new Set((members.data ?? []).map((member) => member.user_id)),
    [members.data],
  )

  const handleStatusCreated = (status: TicketStatus) => {
    statuses.setData((current) =>
      [...current, status].sort((a, b) => a.position - b.position || a.name.localeCompare(b.name)),
    )
    setIsCreateStatusOpen(false)
  }

  const handleCreated = (project: Project) => {
    projects.setData((current) => [project, ...current])
    setIsCreateOpen(false)
    navigate(paths.project(workspace.id, project.id))
  }

  const createButton = canCreateProjects && (
    <Button variant="primary" icon={<Plus size={16} aria-hidden />} onClick={() => setIsCreateOpen(true)}>
      New project
    </Button>
  )

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Workspaces', to: paths.workspaces }, { label: workspace.name }]}
        leading={<Avatar name={workspace.name} seed={workspace.id} size="lg" shape="square" />}
        title={workspace.name}
        meta={
          <>
            <span className={styles.metaItem}>
              <Calendar size={14} aria-hidden />
              Created {formatDate(workspace.created_at)}
            </span>
            {members.data && (
              <span className={styles.metaItem}>
                <Users size={14} aria-hidden />
                {pluralize(members.data.length, 'member')}
              </span>
            )}
            {currentRole && <RoleBadge role={currentRole} />}
          </>
        }
        actions={createButton}
      />

      <div className={styles.layout}>
        <section aria-labelledby="projects-heading">
          <div className={styles.sectionHeader}>
            <h2 id="projects-heading" className={styles.sectionTitle}>
              Projects
              {projects.data && <span className={styles.count}>{projects.data.length}</span>}
            </h2>
          </div>

          {projects.error ? (
            <ErrorState
              title="Couldn't load projects"
              message={projects.error.message}
              onRetry={projects.reload}
            />
          ) : !projects.data ? (
            <PageLoader label="Loading projects…" />
          ) : projects.data.length === 0 ? (
            <EmptyState
              icon={<FolderKanban size={22} />}
              title="No projects yet"
              description={
                canCreateProjects
                  ? 'Create the first project in this workspace to start tracking tickets.'
                  : 'Projects created in this workspace will appear here.'
              }
              action={createButton}
            />
          ) : (
            <CardGrid label="Projects">
              {projects.data.map((project) => (
                <li key={project.id}>
                  <ProjectCard project={project} />
                </li>
              ))}
            </CardGrid>
          )}
        </section>

        <aside className={styles.aside}>
          <Card
            title="Members"
            count={members.data?.length}
            flush
            actions={
              isAdmin && (
                <Button
                  size="sm"
                  icon={<UserPlus size={14} aria-hidden />}
                  onClick={() => setIsAddMemberOpen(true)}
                  disabled={!members.data}
                >
                  Add
                </Button>
              )
            }
          >
            {members.error ? (
              <div className={styles.cardMessage}>
                <ErrorState compact message={members.error.message} onRetry={members.reload} />
              </div>
            ) : !members.data ? (
              <PageLoader label="Loading members…" />
            ) : (
              <MemberList members={members.data} currentUserId={user?.id} />
            )}
          </Card>

          <Card
            title="Ticket statuses"
            count={statuses.data?.length}
            flush
            actions={
              isAdmin && (
                <Button
                  size="sm"
                  icon={<Plus size={14} aria-hidden />}
                  onClick={() => setIsCreateStatusOpen(true)}
                  disabled={!statuses.data}
                >
                  Add
                </Button>
              )
            }
          >
            {statuses.error ? (
              <div className={styles.cardMessage}>
                <ErrorState compact message={statuses.error.message} onRetry={statuses.reload} />
              </div>
            ) : !statuses.data ? (
              <PageLoader label="Loading statuses…" />
            ) : statuses.data.length === 0 ? (
              <p className={styles.cardMessage}>
                {isAdmin
                  ? 'No statuses yet. Add statuses such as To Do, In Progress and Done so tickets can be created.'
                  : 'No statuses yet. Ask a workspace Admin to add some so tickets can be created.'}
              </p>
            ) : (
              <StatusList statuses={statuses.data} />
            )}
          </Card>
        </aside>
      </div>

      {isAdmin && members.data && (
        <AddWorkspaceMemberModal
          workspace={workspace}
          otherWorkspaces={otherWorkspaces}
          existingMemberIds={existingMemberIds}
          open={isAddMemberOpen}
          onClose={() => setIsAddMemberOpen(false)}
          onAdded={() => {
            // The add response has no names, so refresh the member list.
            members.reload()
            setIsAddMemberOpen(false)
          }}
        />
      )}

      {isAdmin && statuses.data && (
        <CreateStatusModal
          workspaceId={workspace.id}
          nextPosition={Math.max(0, ...statuses.data.map((status) => status.position)) + 1}
          open={isCreateStatusOpen}
          onClose={() => setIsCreateStatusOpen(false)}
          onCreated={handleStatusCreated}
        />
      )}

      {canCreateProjects && (
        <CreateProjectModal
          workspaceId={workspace.id}
          open={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          onCreated={handleCreated}
        />
      )}
    </>
  )
}
