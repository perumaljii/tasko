import { z } from 'zod'
import {
  TICKET_PRIORITIES,
  type Ticket,
  type TicketCreateRequest,
  type TicketUpdateRequest,
} from '../../types/api'
import { isTicketPriority } from './ticketMeta'

// Mirrors TicketCreate / TicketUpdate. Empty strings in the form stand for "no value" (null).
export const ticketFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(200, 'Title must be at most 200 characters'),
  description: z.string(),
  status_id: z.string().min(1, 'Choose a status'),
  priority: z.enum(TICKET_PRIORITIES, 'Choose a priority'),
  assignee_id: z.string(),
  due_date: z
    .string()
    .refine((value) => value === '' || /^\d{4}-\d{2}-\d{2}$/.test(value), 'Enter a valid date'),
})

export type TicketFormValues = z.infer<typeof ticketFormSchema>

export const TICKET_FORM_FIELDS = [
  'title',
  'description',
  'status_id',
  'priority',
  'assignee_id',
  'due_date',
] as const

export function emptyTicketFormValues(defaultStatusId: string): TicketFormValues {
  return {
    title: '',
    description: '',
    status_id: defaultStatusId,
    priority: 'MEDIUM',
    assignee_id: '',
    due_date: '',
  }
}

export function ticketToFormValues(ticket: Ticket): TicketFormValues {
  return {
    title: ticket.title,
    description: ticket.description ?? '',
    status_id: ticket.status_id,
    priority: isTicketPriority(ticket.priority) ? ticket.priority : 'MEDIUM',
    assignee_id: ticket.assignee_id ?? '',
    due_date: ticket.due_date ?? '',
  }
}

export function buildTicketCreate(projectId: string, values: TicketFormValues): TicketCreateRequest {
  return {
    project_id: projectId,
    status_id: values.status_id,
    title: values.title,
    description: values.description.trim() || null,
    priority: values.priority,
    assignee_id: values.assignee_id || null,
    due_date: values.due_date || null,
  }
}

/** Builds a PATCH body containing only the fields that actually changed. */
export function buildTicketUpdate(ticket: Ticket, values: TicketFormValues): TicketUpdateRequest {
  const update: TicketUpdateRequest = {}
  const description = values.description.trim() || null
  const assigneeId = values.assignee_id || null
  const dueDate = values.due_date || null

  if (values.title !== ticket.title) update.title = values.title
  if (description !== ticket.description) update.description = description
  if (values.status_id !== ticket.status_id) update.status_id = values.status_id
  if (values.priority !== ticket.priority) update.priority = values.priority
  if (assigneeId !== ticket.assignee_id) update.assignee_id = assigneeId
  if (dueDate !== ticket.due_date) update.due_date = dueDate

  return update
}
