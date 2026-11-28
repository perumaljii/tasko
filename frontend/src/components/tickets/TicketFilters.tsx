import { Search, X } from 'lucide-react'
import type { Person } from '../../features/projects/projectContext'
import {
  TICKET_SORTS,
  type TicketFilters as Filters,
  type TicketSort,
} from '../../features/tickets/ticketFilters'
import { PRIORITY_LABELS } from '../../features/tickets/ticketMeta'
import { TICKET_PRIORITIES, type TicketPriority, type TicketStatus } from '../../types/api'
import { Button } from '../ui/Button'
import { Input, Select } from '../ui/Input'
import styles from './TicketFilters.module.css'

export interface TicketFiltersProps {
  filters: Filters
  onChange: (changes: Partial<Filters>) => void
  /** People that tickets can be assigned to. */
  assignees: Person[]
  statuses: TicketStatus[]
}

export function TicketFilters({ filters, onChange, assignees, statuses }: TicketFiltersProps) {
  return (
    <div className={styles.toolbar} role="search" aria-label="Filter tickets">
      <div className={styles.search}>
        <label className={styles.label} htmlFor="ticket-search">
          Search
        </label>
        <Input
          id="ticket-search"
          type="search"
          placeholder="Search by title or description"
          value={filters.query}
          onChange={(event) => onChange({ query: event.target.value })}
          leadingIcon={<Search size={16} />}
          trailing={
            filters.query && (
              <Button
                variant="ghost"
                size="sm"
                iconOnly
                aria-label="Clear search"
                onClick={() => onChange({ query: '' })}
              >
                <X size={14} aria-hidden />
              </Button>
            )
          }
        />
      </div>

      <div className={styles.select}>
        <label className={styles.label} htmlFor="ticket-status">
          Status
        </label>
        <Select
          id="ticket-status"
          value={filters.status}
          onChange={(event) => onChange({ status: event.target.value })}
        >
          <option value="ALL">All statuses</option>
          {statuses.map((status) => (
            <option key={status.id} value={status.id}>
              {status.name}
            </option>
          ))}
        </Select>
      </div>

      <div className={styles.select}>
        <label className={styles.label} htmlFor="ticket-priority">
          Priority
        </label>
        <Select
          id="ticket-priority"
          value={filters.priority}
          onChange={(event) => onChange({ priority: event.target.value as TicketPriority | 'ALL' })}
        >
          <option value="ALL">All priorities</option>
          {TICKET_PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {PRIORITY_LABELS[priority]}
            </option>
          ))}
        </Select>
      </div>

      <div className={styles.select}>
        <label className={styles.label} htmlFor="ticket-assignee">
          Assignee
        </label>
        <Select
          id="ticket-assignee"
          value={filters.assignee}
          onChange={(event) => onChange({ assignee: event.target.value })}
        >
          <option value="ALL">Anyone</option>
          <option value="ME">Assigned to me</option>
          <option value="UNASSIGNED">Unassigned</option>
          {assignees.length > 0 && (
            <optgroup label="Project members">
              {assignees.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
            </optgroup>
          )}
        </Select>
      </div>

      <div className={styles.select}>
        <label className={styles.label} htmlFor="ticket-sort">
          Sort by
        </label>
        <Select
          id="ticket-sort"
          value={filters.sort}
          onChange={(event) => onChange({ sort: event.target.value as TicketSort })}
        >
          {Object.entries(TICKET_SORTS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </div>
    </div>
  )
}
