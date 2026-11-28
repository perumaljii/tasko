import type { TicketStatus, TicketStatusCreateRequest } from '../types/api'
import { apiClient } from './apiClient'
import { endpoints } from './endpoints'

export const statusService = {
  /** Ordered by position (board column order). */
  async list(workspaceId: string, signal?: AbortSignal) {
    const { data } = await apiClient.get<TicketStatus[]>(endpoints.statuses.list(workspaceId), {
      signal,
    })
    return data
  },

  async create(workspaceId: string, payload: TicketStatusCreateRequest) {
    const { data } = await apiClient.post<TicketStatus>(
      endpoints.statuses.create(workspaceId),
      payload,
    )
    return data
  },
}
