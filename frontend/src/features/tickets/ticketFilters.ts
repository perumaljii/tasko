import type { Ticket, TicketPriority } from '../../types/api'
import { isTicketPriority, priorityRank } from './ticketMeta'

export const TICKET_SORTS = {
  newest: 'Newest first',
  oldest: 'Oldest first',
  updated: 'Recently updated',
  priority: 'Priority',
  due: 'Due date',
} as const

export type TicketSort = keyof typeof TICKET_SORTS

/** 'ALL', 'ME', 'UNASSIGNED' or a user id. */
export type AssigneeFilter = string

export interface TicketFilters {
  query: string
  /** 'ALL' or a status id. */
  status: string
  priority: TicketPriority | 'ALL'
  assignee: AssigneeFilter
  sort: TicketSort
}

export const DEFAULT_TICKET_FILTERS: TicketFilters = {
  query: '',
  status: 'ALL',
  priority: 'ALL',
  assignee: 'ALL',
  sort: 'newest',
}

const PARAM_KEYS: Record<keyof TicketFilters, string> = {
  query: 'q',
  status: 'status',
  priority: 'priority',
  assignee: 'assignee',
  sort: 'sort',
}

function isSort(value: string): value is TicketSort {
  return value in TICKET_SORTS
}

export function filtersFromParams(params: URLSearchParams): TicketFilters {
  const priority = params.get(PARAM_KEYS.priority) ?? ''
  const sort = params.get(PARAM_KEYS.sort) ?? ''
  return {
    query: params.get(PARAM_KEYS.query) ?? '',
    status: params.get(PARAM_KEYS.status) || 'ALL',
    priority: isTicketPriority(priority) ? priority : 'ALL',
    assignee: params.get(PARAM_KEYS.assignee) || 'ALL',
    sort: isSort(sort) ? sort : DEFAULT_TICKET_FILTERS.sort,
  }
}

/** Only non-default values go into the URL, keeping links short. */
export function filtersToParams(filters: TicketFilters): URLSearchParams {
  const params = new URLSearchParams()
  for (const key of Object.keys(PARAM_KEYS) as (keyof TicketFilters)[]) {
    if (filters[key] !== DEFAULT_TICKET_FILTERS[key]) params.set(PARAM_KEYS[key], filters[key])
  }
  return params
}

export function hasActiveFilters(filters: TicketFilters) {
  return (
    filters.query.trim() !== '' ||
    filters.status !== 'ALL' ||
    filters.priority !== 'ALL' ||
    filters.assignee !== 'ALL'
  )
}

function compareDue(a: Ticket, b: Ticket) {
  // Tickets without a due date sort last.
  if (a.due_date === b.due_date) return 0
  if (!a.due_date) return 1
  if (!b.due_date) return -1
  return a.due_date.localeCompare(b.due_date)
}

const COMPARATORS: Record<TicketSort, (a: Ticket, b: Ticket) => number> = {
  newest: (a, b) => b.created_at.localeCompare(a.created_at),
  oldest: (a, b) => a.created_at.localeCompare(b.created_at),
  updated: (a, b) => b.updated_at.localeCompare(a.updated_at),
  priority: (a, b) => priorityRank(b.priority) - priorityRank(a.priority),
  due: compareDue,
}

export function applyTicketFilters(
  tickets: Ticket[],
  filters: TicketFilters,
  currentUserId: string | undefined,
): Ticket[] {
  const query = filters.query.trim().toLowerCase()

  return tickets
    .filter((ticket) => {
      if (query) {
        const haystack = `${ticket.title} ${ticket.description ?? ''}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      if (filters.status !== 'ALL' && ticket.status_id !== filters.status) return false
      if (filters.priority !== 'ALL' && ticket.priority !== filters.priority) return false
      switch (filters.assignee) {
        case 'ALL':
          return true
        case 'UNASSIGNED':
          return ticket.assignee_id === null
        case 'ME':
          return ticket.assignee_id === currentUserId
        default:
          return ticket.assignee_id === filters.assignee
      }
    })
    .sort(COMPARATORS[filters.sort])
}
