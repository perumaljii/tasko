import { Badge, type BadgeTone } from '../ui/Badge'

const ROLE_TONES: Record<string, BadgeTone> = {
  Admin: 'purple',
  Member: 'blue',
  Viewer: 'neutral',
}

export function RoleBadge({ role }: { role: string }) {
  return <Badge tone={ROLE_TONES[role] ?? 'neutral'}>{role}</Badge>
}
