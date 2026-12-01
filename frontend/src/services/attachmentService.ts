import type { TicketAttachment } from '../types/api'
import { apiClient } from './apiClient'
import { endpoints } from './endpoints'

/** Mirrors the backend limits in app/api/endpoints/ticket_attachments.py. */
export const ATTACHMENT_MAX_BYTES = 5 * 1024 * 1024
export const ATTACHMENT_ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const

/** Returns a user-facing message when the file would be rejected, or null when it looks valid. */
export function validateAttachmentFile(file: File): string | null {
  if (!(ATTACHMENT_ACCEPTED_TYPES as readonly string[]).includes(file.type)) {
    return 'Only JPEG, PNG and WebP images are allowed.'
  }
  if (file.size === 0) {
    return 'The selected file is empty.'
  }
  if (file.size > ATTACHMENT_MAX_BYTES) {
    return 'Image size must not exceed 5 MB.'
  }
  return null
}

export const attachmentService = {
  /** Resolves to null when the ticket has no attachment. */
  async get(ticketId: string, signal?: AbortSignal) {
    const { data } = await apiClient.get<TicketAttachment | null>(endpoints.attachments.get(ticketId), {
      signal,
    })
    return data
  },

  /** Uploads the ticket's image, replacing any existing one. */
  async upload(ticketId: string, file: File) {
    const form = new FormData()
    form.append('file', file)
    const { data } = await apiClient.post<TicketAttachment>(endpoints.attachments.upload(ticketId), form, {
      // Overrides the client's JSON default; otherwise axios serializes FormData as JSON.
      // In the browser axios then drops this header so the multipart boundary is added.
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 60_000,
    })
    return data
  },

  async remove(ticketId: string) {
    await apiClient.delete(endpoints.attachments.remove(ticketId))
  },
}
