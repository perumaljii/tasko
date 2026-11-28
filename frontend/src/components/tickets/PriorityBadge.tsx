import { ChevronDown, ChevronUp, ChevronsUp, Equal, type LucideIcon } from 'lucide-react'
import { isTicketPriority, PRIORITY_LABELS } from '../../features/tickets/ticketMeta'
import type { TicketPriority } from '../../types/api'
import { Badge, type BadgeTone } from '../ui/Badge'

const PRIORITY_STYLE: Record<TicketPriority, { tone: BadgeTone; icon: LucideIcon }> = {
  LOW: { tone: 'neutral', icon: ChevronDown },
  MEDIUM: { tone: 'blue', icon: Equal },
  HIGH: { tone: 'orange', icon: ChevronUp },
  URGENT: { tone: 'red', icon: ChevronsUp },
}

export function PriorityBadge({ priority }: { priority: string }) {
  if (!isTicketPriority(priority)) {
    return <Badge>{priority}</Badge>
  }

  const { tone, icon: Icon } = PRIORITY_STYLE[priority]
  return (
    <Badge tone={tone} icon={<Icon size={12} aria-hidden />}>
      {PRIORITY_LABELS[priority]}
    </Badge>
  )
}
