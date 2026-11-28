import { Calendar } from 'lucide-react'
import { paths } from '../../routes/paths'
import type { Workspace } from '../../types/api'
import { formatDate } from '../../utils/format'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { LinkCard, LinkCardFooterItem } from '../ui/LinkCard'

export interface WorkspaceCardProps {
  workspace: Workspace
  isOwner: boolean
}

export function WorkspaceCard({ workspace, isOwner }: WorkspaceCardProps) {
  return (
    <LinkCard
      to={paths.workspace(workspace.id)}
      title={workspace.name}
      leading={<Avatar name={workspace.name} seed={workspace.id} size="lg" shape="square" />}
      subtitle={isOwner ? 'Created by you' : 'Shared with you'}
      footer={
        <>
          <LinkCardFooterItem icon={<Calendar size={14} aria-hidden />}>
            Created {formatDate(workspace.created_at)}
          </LinkCardFooterItem>
          {isOwner && <Badge tone="blue">Owner</Badge>}
        </>
      }
    />
  )
}
