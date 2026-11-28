import { WorkspacesSidebar } from '../../components/workspaces/WorkspacesSidebar'
import { AppShell } from '../../layouts/AppShell'
import { WorkspacesPage } from './WorkspacesPage'

/** Route element for /workspaces: the workspace list inside the app shell. */
export function WorkspacesHome() {
  return (
    <AppShell sidebar={<WorkspacesSidebar />}>
      <WorkspacesPage />
    </AppShell>
  )
}
