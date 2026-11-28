import { CircleDot } from 'lucide-react'
import type { TicketStatus } from '../../types/api'
import { Badge, type BadgeTone } from '../ui/Badge'

// Status categories are free-form in the backend; common ones get a color.
const CATEGORY_TONES: Record<string, BadgeTone> = {
  TODO: 'neutral',
  BACKLOG: 'neutral',
  IN_PROGRESS: 'blue',
  REVIEW: 'purple',
  IN_REVIEW: 'purple',
  BLOCKED: 'red',
  DONE: 'green',
}

export interface TicketStatusBadgeProps {
  /** Undefined while statuses load, or if the ticket's status no longer exists. */
  status?: TicketStatus
}

export function TicketStatusBadge({ status }: TicketStatusBadgeProps) {
  if (!status) {
    return (
      <Badge title="This ticket's status could not be found." icon={<CircleDot size={12} aria-hidden />}>
        Unknown
      </Badge>
    )
  }

  return (
    <Badge tone={CATEGORY_TONES[status.category] ?? 'neutral'} uppercase title={status.category}>
      {status.name}
    </Badge>
  )
}
