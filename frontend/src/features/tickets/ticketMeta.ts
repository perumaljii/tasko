import { TICKET_PRIORITIES, type TicketPriority } from '../../types/api'

export const PRIORITY_LABELS: Record<TicketPriority, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  URGENT: 'Urgent',
}

/** Higher number = more urgent; used for sorting. */
export const PRIORITY_RANK: Record<TicketPriority, number> = {
  LOW: 0,
  MEDIUM: 1,
  HIGH: 2,
  URGENT: 3,
}

export function isTicketPriority(value: string): value is TicketPriority {
  return (TICKET_PRIORITIES as readonly string[]).includes(value)
}

export function priorityRank(value: string) {
  return isTicketPriority(value) ? PRIORITY_RANK[value] : -1
}
