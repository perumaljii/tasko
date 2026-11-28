import type { Ticket, TicketCreateRequest, TicketUpdateRequest } from '../types/api'
import { apiClient } from './apiClient'
import { endpoints } from './endpoints'

export const ticketService = {
  async listByProject(projectId: string, signal?: AbortSignal) {
    const { data } = await apiClient.get<Ticket[]>(endpoints.tickets.list(projectId), { signal })
    return data
  },

  async create(payload: TicketCreateRequest) {
    const { data } = await apiClient.post<Ticket>(endpoints.tickets.create, payload)
    return data
  },

  async update(ticketId: string, payload: TicketUpdateRequest) {
    const { data } = await apiClient.patch<Ticket>(endpoints.tickets.update(ticketId), payload)
    return data
  },
}
