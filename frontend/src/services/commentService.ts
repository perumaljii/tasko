import type { Comment } from '../types/api'
import { apiClient } from './apiClient'
import { endpoints } from './endpoints'

export const commentService = {
  async list(ticketId: string, signal?: AbortSignal) {
    const { data } = await apiClient.get<Comment[]>(endpoints.comments.list(ticketId), { signal })
    return data
  },

  async create(ticketId: string, body: string) {
    const { data } = await apiClient.post<Comment>(endpoints.comments.create(ticketId), { body })
    return data
  },

  async update(commentId: string, body: string) {
    const { data } = await apiClient.patch<Comment>(endpoints.comments.update(commentId), { body })
    return data
  },

  async remove(commentId: string) {
    await apiClient.delete(endpoints.comments.remove(commentId))
  },
}
