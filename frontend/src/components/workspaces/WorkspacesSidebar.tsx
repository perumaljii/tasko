import { LayoutGrid } from 'lucide-react'
import { useWorkspaces } from '../../features/workspaces/workspacesContext'
import { paths } from '../../routes/paths'
import { SidebarHint, SidebarLink, SidebarNav, SidebarSection } from '../navigation/Sidebar'
import { Avatar } from '../ui/Avatar'

/** Sidebar for the top-level workspace list. */
export function WorkspacesSidebar() {
  const { data: workspaces, isLoading, error } = useWorkspaces()

  return (
    <SidebarNav label="Main navigation">
      <SidebarSection>
        <SidebarLink to={paths.workspaces} icon={<LayoutGrid size={16} />} end>
          All workspaces
        </SidebarLink>
      </SidebarSection>

      <SidebarSection title="Your workspaces" isLoading={isLoading && !workspaces}>
        {error && <SidebarHint>Couldn&apos;t load workspaces.</SidebarHint>}
        {workspaces?.length === 0 && <SidebarHint>No workspaces yet.</SidebarHint>}
        {workspaces?.map((workspace) => (
          <SidebarLink
            key={workspace.id}
            to={paths.workspace(workspace.id)}
            icon={<Avatar name={workspace.name} seed={workspace.id} size="xs" shape="square" />}
          >
            {workspace.name}
          </SidebarLink>
        ))}
      </SidebarSection>
    </SidebarNav>
  )
}
