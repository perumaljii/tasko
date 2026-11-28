import { useState, type FormEvent } from 'react'
import { UserPlus } from 'lucide-react'
import type { AsyncResource } from '../../hooks/useAsync'
import { getErrorMessage } from '../../services/apiError'
import { projectService } from '../../services/projectService'
import type { Project, ProjectMember, WorkspaceMember } from '../../types/api'
import { fullName } from '../../utils/format'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { ErrorState } from '../ui/EmptyState'
import { FormField } from '../ui/FormField'
import { Select } from '../ui/Input'
import { Modal, ModalBody } from '../ui/Modal'
import { PageLoader } from '../ui/Spinner'
import { MemberList } from '../workspaces/MemberList'
import styles from './ProjectMembersModal.module.css'

export interface ProjectMembersModalProps {
  project: Project
  projectMembers: AsyncResource<ProjectMember[]>
  workspaceMembers: AsyncResource<WorkspaceMember[]>
  /** Only workspace Admins can add project members (enforced by the backend). */
  canManage: boolean
  currentUserId?: string
  open: boolean
  onClose: () => void
}

export function ProjectMembersModal({
  project,
  projectMembers,
  workspaceMembers,
  canManage,
  currentUserId,
  open,
  onClose,
}: ProjectMembersModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Project members"
      description="Only project members can be assigned tickets in this project."
    >
      <ModalBody footer={<Button onClick={onClose}>Close</Button>}>
        {canManage && (
          <AddProjectMemberForm
            project={project}
            projectMembers={projectMembers}
            workspaceMembers={workspaceMembers}
          />
        )}

        <h3 className={styles.listTitle}>
          {projectMembers.data ? `Members (${projectMembers.data.length})` : 'Members'}
        </h3>
        <div className={styles.list}>
          {projectMembers.error ? (
            <ErrorState compact message={projectMembers.error.message} onRetry={projectMembers.reload} />
          ) : !projectMembers.data ? (
            <PageLoader label="Loading members…" />
          ) : (
            <MemberList
              members={projectMembers.data}
              currentUserId={currentUserId}
              emptyMessage="No one has been added to this project yet."
            />
          )}
        </div>
      </ModalBody>
    </Modal>
  )
}

interface AddProjectMemberFormProps {
  project: Project
  projectMembers: AsyncResource<ProjectMember[]>
  workspaceMembers: AsyncResource<WorkspaceMember[]>
}

function AddProjectMemberForm({ project, projectMembers, workspaceMembers }: AddProjectMemberFormProps) {
  const [userId, setUserId] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [addedName, setAddedName] = useState<string | null>(null)

  const memberIds = new Set((projectMembers.data ?? []).map((member) => member.user_id))
  const candidates = (workspaceMembers.data ?? [])
    .filter((member) => !memberIds.has(member.user_id))
    .sort((a, b) => fullName(a).localeCompare(fullName(b)))

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!userId) {
      setError('Choose a workspace member to add.')
      return
    }
    setIsAdding(true)
    setError(null)
    setAddedName(null)
    try {
      await projectService.addMember(project.id, userId)
      const added = candidates.find((member) => member.user_id === userId)
      setAddedName(added ? fullName(added) : 'Member')
      setUserId('')
      // The add response has no names, so refresh the list.
      projectMembers.reload()
    } catch (addError) {
      setError(getErrorMessage(addError))
    } finally {
      setIsAdding(false)
    }
  }

  const hint = workspaceMembers.error
    ? `Couldn't load workspace members: ${workspaceMembers.error.message}`
    : !workspaceMembers.data
      ? 'Loading workspace members…'
      : candidates.length === 0
        ? 'Everyone in this workspace is already on this project.'
        : undefined

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {error && <Alert tone="error">{error}</Alert>}
      {addedName && !error && <Alert tone="success">{addedName} was added to {project.name}.</Alert>}
      <div className={styles.addRow}>
        <FormField label="Add a workspace member" htmlFor="project-member-select" hint={hint}>
          <Select
            id="project-member-select"
            value={userId}
            onChange={(event) => {
              setUserId(event.target.value)
              setError(null)
            }}
            disabled={candidates.length === 0 || isAdding}
          >
            <option value="">Select a person…</option>
            {candidates.map((member) => (
              <option key={member.user_id} value={member.user_id}>
                {fullName(member)} ({member.email})
              </option>
            ))}
          </Select>
        </FormField>
        <Button
          type="submit"
          variant="primary"
          icon={<UserPlus size={15} aria-hidden />}
          isLoading={isAdding}
          disabled={candidates.length === 0}
        >
          Add
        </Button>
      </div>
    </form>
  )
}
