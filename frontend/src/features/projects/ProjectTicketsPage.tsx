import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Calendar, ListTodo, Plus, SearchX, Users } from 'lucide-react'
import { PageHeader } from '../../components/navigation/PageHeader'
import { ProjectMembersModal } from '../../components/projects/ProjectMembersModal'
import { CreateTicketModal } from '../../components/tickets/CreateTicketModal'
import { TicketFilters } from '../../components/tickets/TicketFilters'
import { TicketTable } from '../../components/tickets/TicketTable'
import { Alert } from '../../components/ui/Alert'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { EmptyState, ErrorState } from '../../components/ui/EmptyState'
import { PageLoader, Spinner } from '../../components/ui/Spinner'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { paths } from '../../routes/paths'
import type { Ticket } from '../../types/api'
import { formatDate, fullName, pluralize } from '../../utils/format'
import { useAuth } from '../auth/authContext'
import { applyTicketFilters, hasActiveFilters } from '../tickets/ticketFilters'
import { useTicketFilters } from '../tickets/useTicketFilters'
import { useWorkspace } from '../workspaces/workspaceContext'
import { useProject } from './projectContext'
import styles from './ProjectTicketsPage.module.css'

export function ProjectTicketsPage() {
  const { workspace, project, tickets, projectMembers, people, statuses, statusById, addTicket } =
    useProject()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { filters, updateFilters, resetFilters } = useTicketFilters()
  const { members: workspaceMembers, isAdmin } = useWorkspace()
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isMembersOpen, setIsMembersOpen] = useState(false)
  useDocumentTitle(`${project.project_key} · ${project.name}`)

  const visibleTickets = useMemo(
    () => (tickets.data ? applyTicketFilters(tickets.data, filters, user?.id) : []),
    [tickets.data, filters, user?.id],
  )

  const assignees = useMemo(
    () =>
      (projectMembers.data ?? [])
        .map((member) => ({ id: member.user_id, name: fullName(member), email: member.email }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [projectMembers.data],
  )

  const handleCreated = (ticket: Ticket) => {
    addTicket(ticket)
    setIsCreateOpen(false)
    navigate(paths.ticket(workspace.id, project.id, ticket.id))
  }

  const filtering = hasActiveFilters(filters)
  const hasNoStatuses = statuses.data?.length === 0

  const createButton = (
    <Button
      variant="primary"
      icon={<Plus size={16} aria-hidden />}
      onClick={() => setIsCreateOpen(true)}
      disabled={hasNoStatuses}
    >
      Create ticket
    </Button>
  )

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: 'Workspaces', to: paths.workspaces },
          { label: workspace.name, to: paths.workspace(workspace.id) },
          { label: project.name },
        ]}
        leading={<Avatar name={project.name} seed={project.id} size="lg" shape="square" />}
        title={
          <>
            {project.name}
            <Badge mono title="Project key">
              {project.project_key}
            </Badge>
          </>
        }
        description={project.description}
        meta={
          <>
            <span className={styles.metaItem}>
              <Calendar size={14} aria-hidden />
              Created {formatDate(project.created_at)}
            </span>
            {projectMembers.data && (
              <span className={styles.metaItem}>
                <Users size={14} aria-hidden />
                {pluralize(projectMembers.data.length, 'project member')}
              </span>
            )}
          </>
        }
        actions={
          <>
            <Button icon={<Users size={16} aria-hidden />} onClick={() => setIsMembersOpen(true)}>
              Members
            </Button>
            {createButton}
          </>
        }
      />

      {hasNoStatuses && (
        <div className={styles.notice}>
          <Alert tone="warning" title="No ticket statuses yet">
            Tickets need a status. A workspace Admin can add statuses on the{' '}
            <Link to={paths.workspace(workspace.id)}>{workspace.name} overview</Link>.
          </Alert>
        </div>
      )}
      {statuses.error && (
        <div className={styles.notice}>
          <Alert tone="error" title="Couldn't load ticket statuses">
            {statuses.error.message}{' '}
            <Button variant="ghost" size="sm" onClick={statuses.reload}>
              Try again
            </Button>
          </Alert>
        </div>
      )}

      {tickets.error ? (
        <ErrorState
          title="Couldn't load tickets"
          message={tickets.error.message}
          onRetry={tickets.reload}
        />
      ) : !tickets.data ? (
        <PageLoader label="Loading tickets…" />
      ) : tickets.data.length === 0 ? (
        <EmptyState
          icon={<ListTodo size={22} />}
          title="No tickets in this project"
          description="Create the first ticket to start tracking work."
          action={!hasNoStatuses && createButton}
        />
      ) : (
        <section aria-label="Tickets">
          <TicketFilters
            filters={filters}
            onChange={updateFilters}
            assignees={assignees}
            statuses={statuses.data ?? []}
          />

          <div className={styles.summary}>
            <span aria-live="polite">
              {filtering
                ? `Showing ${visibleTickets.length} of ${pluralize(tickets.data.length, 'ticket')}`
                : pluralize(tickets.data.length, 'ticket')}
            </span>
            {tickets.isLoading && <Spinner size={14} label="Refreshing tickets" />}
            {filtering && (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                Clear filters
              </Button>
            )}
          </div>

          {visibleTickets.length === 0 ? (
            <EmptyState
              compact
              icon={<SearchX size={22} />}
              title="No matching tickets"
              description="Try a different search term or clear the filters."
              action={<Button onClick={resetFilters}>Clear filters</Button>}
            />
          ) : (
            <TicketTable
              tickets={visibleTickets}
              workspaceId={workspace.id}
              people={people}
              statusById={statusById}
            />
          )}
        </section>
      )}

      <ProjectMembersModal
        project={project}
        projectMembers={projectMembers}
        workspaceMembers={workspaceMembers}
        canManage={isAdmin}
        currentUserId={user?.id}
        open={isMembersOpen}
        onClose={() => setIsMembersOpen(false)}
      />

      <CreateTicketModal
        project={project}
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={handleCreated}
        statuses={statuses}
        projectMembers={projectMembers}
        people={people}
      />
    </>
  )
}
