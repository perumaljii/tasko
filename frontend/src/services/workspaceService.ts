import type {
  Workspace,
  WorkspaceCreateRequest,
  WorkspaceMember,
  WorkspaceMemberCreateRequest,
  WorkspaceMembership,
} from '../types/api'
import { apiClient } from './apiClient'
import { endpoints } from './endpoints'

export const workspaceService = {
  async list(signal?: AbortSignal) {
    const { data } = await apiClient.get<Workspace[]>(endpoints.workspaces.list, { signal })
    return data
  },

  async create(payload: WorkspaceCreateRequest) {
    const { data } = await apiClient.post<Workspace>(endpoints.workspaces.create, payload)
    return data
  },

  async listMembers(workspaceId: string, signal?: AbortSignal) {
    const { data } = await apiClient.get<WorkspaceMember[]>(
      endpoints.workspaces.members(workspaceId),
      { signal },
    )
    return data
  },

  /** Admin only. */
  async addMember(workspaceId: string, payload: WorkspaceMemberCreateRequest) {
    const { data } = await apiClient.post<WorkspaceMembership>(
      endpoints.workspaces.addMember(workspaceId),
      payload,
    )
    return data
  },
}
