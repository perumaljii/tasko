import { fullName } from '../../utils/format'
import { Avatar } from '../ui/Avatar'
import { RoleBadge } from './RoleBadge'
import styles from './MemberList.module.css'

/** Shape shared by workspace members (with a role) and project members (without). */
export interface MemberListItem {
  id: string
  user_id: string
  first_name: string
  last_name: string
  email: string
  role?: string
}

export interface MemberListProps {
  members: MemberListItem[]
  currentUserId?: string
  emptyMessage?: string
}

export function MemberList({ members, currentUserId, emptyMessage = 'No members found.' }: MemberListProps) {
  if (members.length === 0) {
    return <p className={styles.message}>{emptyMessage}</p>
  }

  return (
    <ul className={styles.list}>
      {members.map((member) => {
        const name = fullName(member)
        return (
          <li key={member.id} className={styles.item}>
            <Avatar name={name} seed={member.user_id} size="md" />
            <div className={styles.text}>
              <p className={styles.name}>
                {name}
                {member.user_id === currentUserId && <span className={styles.you}>(you)</span>}
              </p>
              <p className={styles.email}>{member.email}</p>
            </div>
            {member.role && <RoleBadge role={member.role} />}
          </li>
        )
      })}
    </ul>
  )
}
