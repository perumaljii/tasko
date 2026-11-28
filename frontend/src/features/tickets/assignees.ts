import type { ProjectMember } from '../../types/api'
import { fullName } from '../../utils/format'
import type { Person } from '../projects/projectContext'

/**
 * Assignable people for a ticket: the project's members, plus the current
 * assignee if they are no longer a member (so editing doesn't silently drop them).
 */
export function assigneeOptions(
  members: ProjectMember[],
  people: ReadonlyMap<string, Person>,
  currentAssigneeId: string | null = null,
) {
  const options = members
    .map((member) => ({ id: member.user_id, name: fullName(member) }))
    .sort((a, b) => a.name.localeCompare(b.name))

  if (currentAssigneeId && !options.some((option) => option.id === currentAssigneeId)) {
    options.unshift({
      id: currentAssigneeId,
      name: people.get(currentAssigneeId)?.name ?? 'Current assignee',
    })
  }

  return options
}
