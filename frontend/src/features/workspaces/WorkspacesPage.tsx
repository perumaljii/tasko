import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Building, Plus } from 'lucide-react'
import { PageHeader } from '../../components/navigation/PageHeader'
import { Button } from '../../components/ui/Button'
import { EmptyState, ErrorState } from '../../components/ui/EmptyState'
import { CardGrid } from '../../components/ui/LinkCard'
import { PageLoader } from '../../components/ui/Spinner'
import { CreateWorkspaceModal } from '../../components/workspaces/CreateWorkspaceModal'
import { WorkspaceCard } from '../../components/workspaces/WorkspaceCard'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { paths } from '../../routes/paths'
import type { Workspace } from '../../types/api'
import { pluralize } from '../../utils/format'
import { useAuth } from '../auth/authContext'
import { useWorkspaces } from './workspacesContext'

export function WorkspacesPage() {
  useDocumentTitle('Workspaces')
  const { user } = useAuth()
  const { data: workspaces, error, isLoading, reload, setData } = useWorkspaces()
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const navigate = useNavigate()

  const handleCreated = (workspace: Workspace) => {
    setData((current) => [workspace, ...current])
    setIsCreateOpen(false)
    navigate(paths.workspace(workspace.id))
  }

  const createButton = (
    <Button variant="primary" icon={<Plus size={16} aria-hidden />} onClick={() => setIsCreateOpen(true)}>
      New workspace
    </Button>
  )

  return (
    <>
      <PageHeader
        title="Workspaces"
        description="Select a workspace to see its projects and tickets."
        meta={workspaces && <span>{pluralize(workspaces.length, 'workspace')}</span>}
        actions={workspaces && workspaces.length > 0 && createButton}
      />

      {error ? (
        <ErrorState title="Couldn't load workspaces" message={error.message} onRetry={reload} />
      ) : !workspaces ? (
        isLoading && <PageLoader label="Loading workspaces…" />
      ) : workspaces.length === 0 ? (
        <EmptyState
          icon={<Building size={22} />}
          title="No workspaces yet"
          description="Create a workspace to start organizing projects, or ask a workspace Admin to add you to theirs."
          action={createButton}
        />
      ) : (
        <CardGrid label="Workspaces">
          {workspaces.map((workspace) => (
            <li key={workspace.id}>
              <WorkspaceCard workspace={workspace} isOwner={workspace.created_by === user?.id} />
            </li>
          ))}
        </CardGrid>
      )}

      <CreateWorkspaceModal
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={handleCreated}
      />
    </>
  )
}
