import { useCallback } from 'react'
import { Outlet } from 'react-router'
import { useAsync } from '../../hooks/useAsync'
import { workspaceService } from '../../services/workspaceService'
import { WorkspacesContext } from './workspacesContext'

/** Route element that loads the workspace list for all nested pages. */
export function WorkspacesProvider() {
  const fetchWorkspaces = useCallback((signal: AbortSignal) => workspaceService.list(signal), [])
  const workspaces = useAsync(fetchWorkspaces)

  return (
    <WorkspacesContext.Provider value={workspaces}>
      <Outlet />
    </WorkspacesContext.Provider>
  )
}
