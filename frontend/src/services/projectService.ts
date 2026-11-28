import type { Project, ProjectCreateRequest, ProjectMember, ProjectMembership } from '../types/api'
import { apiClient } from './apiClient'
import { endpoints } from './endpoints'

export const projectService = {
  async list(workspaceId: string, signal?: AbortSignal) {
    const { data } = await apiClient.get<Project[]>(endpoints.projects.list(workspaceId), { signal })
    return data
  },

  async create(payload: ProjectCreateRequest) {
    const { data } = await apiClient.post<Project>(endpoints.projects.create, payload)
    return data
  },

  async listMembers(projectId: string, signal?: AbortSignal) {
    const { data } = await apiClient.get<ProjectMember[]>(endpoints.projects.members(projectId), {
      signal,
    })
    return data
  },

  /** Workspace Admin only. */
  async addMember(projectId: string, userId: string) {
    const { data } = await apiClient.post<ProjectMembership>(endpoints.projects.addMember(projectId), {
      user_id: userId,
    })
    return data
  },
}
