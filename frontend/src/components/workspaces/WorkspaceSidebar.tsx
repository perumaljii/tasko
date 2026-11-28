import { ArrowLeft, LayoutGrid } from 'lucide-react'
import type { AsyncResource } from '../../hooks/useAsync'
import { paths } from '../../routes/paths'
import type { Project, Workspace } from '../../types/api'
import {
  SidebarContextHeader,
  SidebarHint,
  SidebarLink,
  SidebarNav,
  SidebarSection,
} from '../navigation/Sidebar'
import { Avatar } from '../ui/Avatar'

export interface WorkspaceSidebarProps {
  workspace: Workspace
  projects: AsyncResource<Project[]>
  currentRole: string | null
}

/** Sidebar shown inside a workspace: its overview and project list. */
export function WorkspaceSidebar({ workspace, projects, currentRole }: WorkspaceSidebarProps) {
  const { data, error, isLoading } = projects

  return (
    <SidebarNav label="Workspace navigation">
      <SidebarSection>
        <SidebarLink to={paths.workspaces} icon={<ArrowLeft size={16} />} end>
          All workspaces
        </SidebarLink>
      </SidebarSection>

      <SidebarContextHeader
        leading={<Avatar name={workspace.name} seed={workspace.id} size="md" shape="square" />}
        title={workspace.name}
        subtitle={currentRole ?? 'Workspace'}
      />

      <SidebarSection>
        <SidebarLink to={paths.workspace(workspace.id)} icon={<LayoutGrid size={16} />} end>
          Overview
        </SidebarLink>
      </SidebarSection>

      <SidebarSection title="Projects" isLoading={isLoading && !data}>
        {error && <SidebarHint>Couldn&apos;t load projects.</SidebarHint>}
        {data?.length === 0 && <SidebarHint>No projects yet.</SidebarHint>}
        {data?.map((project) => (
          <SidebarLink
            key={project.id}
            to={paths.project(workspace.id, project.id)}
            icon={<Avatar name={project.name} seed={project.id} size="xs" shape="square" />}
            trailing={project.project_key}
          >
            {project.name}
          </SidebarLink>
        ))}
      </SidebarSection>
    </SidebarNav>
  )
}
