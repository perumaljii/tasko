import { Calendar, Clock } from 'lucide-react'
import { paths } from '../../routes/paths'
import type { Project } from '../../types/api'
import { formatDate, formatRelativeTime } from '../../utils/format'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { LinkCard, LinkCardFooterItem } from '../ui/LinkCard'

export function ProjectCard({ project }: { project: Project }) {
  return (
    <LinkCard
      to={paths.project(project.workspace_id, project.id)}
      title={project.name}
      leading={<Avatar name={project.name} seed={project.id} size="lg" shape="square" />}
      subtitle={
        <Badge mono title="Project key">
          {project.project_key}
        </Badge>
      }
      description={project.description}
      footer={
        <>
          <LinkCardFooterItem icon={<Calendar size={14} aria-hidden />}>
            Created {formatDate(project.created_at)}
          </LinkCardFooterItem>
          <LinkCardFooterItem icon={<Clock size={14} aria-hidden />}>
            Updated {formatRelativeTime(project.updated_at)}
          </LinkCardFooterItem>
        </>
      }
    />
  )
}
