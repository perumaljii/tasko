import { useCallback, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  MANUAL_ENTRY,
  selectedUserId,
  workspaceMemberSchema,
  type WorkspaceMemberValues,
} from '../../features/workspaces/memberSchemas'
import { useAsync } from '../../hooks/useAsync'
import { toApiError } from '../../services/apiError'
import { workspaceService } from '../../services/workspaceService'
import { WORKSPACE_ROLES, type Workspace } from '../../types/api'
import { fullName } from '../../utils/format'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { FormField } from '../ui/FormField'
import { Input, Select } from '../ui/Input'
import { Modal, ModalForm } from '../ui/Modal'

const ROLE_DESCRIPTIONS: Record<(typeof WORKSPACE_ROLES)[number], string> = {
  Admin: 'Admin — manage members, statuses and projects',
  Member: 'Member — create projects and work on tickets',
  Viewer: 'Viewer — read-only access',
}

export interface AddWorkspaceMemberModalProps {
  workspace: Workspace
  /** The user's other workspaces, whose members are offered as suggestions. */
  otherWorkspaces: Workspace[]
  existingMemberIds: ReadonlySet<string>
  open: boolean
  onClose: () => void
  onAdded: () => void
}

export function AddWorkspaceMemberModal({ open, onClose, ...formProps }: AddWorkspaceMemberModalProps) {
  const [isBusy, setIsBusy] = useState(false)

  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={!isBusy}
      title="Add workspace member"
      description={`Give someone access to ${formProps.workspace.name}.`}
    >
      <AddMemberForm {...formProps} onCancel={onClose} onBusyChange={setIsBusy} />
    </Modal>
  )
}

type AddMemberFormProps = Omit<AddWorkspaceMemberModalProps, 'open' | 'onClose'> & {
  onCancel: () => void
  onBusyChange: (busy: boolean) => void
}

interface Candidate {
  id: string
  name: string
  email: string
}

function AddMemberForm({
  workspace,
  otherWorkspaces,
  existingMemberIds,
  onAdded,
  onCancel,
  onBusyChange,
}: AddMemberFormProps) {
  const [formError, setFormError] = useState<string | null>(null)

  // There is no user-search API, so suggest people the current user already
  // shares another workspace with. A workspace that fails to load is skipped.
  const fetchCandidates = useCallback(
    async (signal: AbortSignal) => {
      const results = await Promise.allSettled(
        otherWorkspaces.map((other) => workspaceService.listMembers(other.id, signal)),
      )
      const byId = new Map<string, Candidate>()
      for (const result of results) {
        if (result.status !== 'fulfilled') continue
        for (const member of result.value) {
          byId.set(member.user_id, { id: member.user_id, name: fullName(member), email: member.email })
        }
      }
      return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name))
    },
    [otherWorkspaces],
  )
  const candidates = useAsync(fetchCandidates)
  const suggestions = (candidates.data ?? []).filter((person) => !existingMemberIds.has(person.id))

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<WorkspaceMemberValues>({
    resolver: zodResolver(workspaceMemberSchema),
    defaultValues: { person: '', manual_user_id: '', role: 'Member' },
  })
  const person = useWatch({ control, name: 'person' })
  const isManual = person === MANUAL_ENTRY
  const personField = isManual ? 'manual_user_id' : 'person'

  const onSubmit = handleSubmit(async (values) => {
    const userId = selectedUserId(values)
    if (existingMemberIds.has(userId)) {
      setError(personField, { type: 'validate', message: 'This person is already a member.' })
      return
    }

    setFormError(null)
    onBusyChange(true)
    try {
      await workspaceService.addMember(workspace.id, { user_id: userId, role: values.role })
      onAdded()
    } catch (error) {
      const apiError = toApiError(error)
      // 404: no active user with that id; 422: malformed id.
      if (apiError.status === 404 || apiError.fieldErrors.user_id) {
        setError(personField, {
          type: 'server',
          message: apiError.fieldErrors.user_id ?? apiError.message,
        })
      } else {
        setFormError(apiError.message)
      }
    } finally {
      onBusyChange(false)
    }
  })

  return (
    <ModalForm
      onSubmit={onSubmit}
      footer={
        <>
          <Button onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            Add member
          </Button>
        </>
      }
    >
      {formError && <Alert tone="error">{formError}</Alert>}

      <FormField
        label="Person"
        htmlFor="member-person"
        error={errors.person?.message}
        hint={
          candidates.isLoading
            ? 'Loading people from your other workspaces…'
            : suggestions.length === 0
              ? "No one from your other workspaces to suggest. Choose “Enter a user ID”."
              : 'People from your other workspaces, or enter a user ID.'
        }
        required
      >
        <Select
          id="member-person"
          invalid={Boolean(errors.person)}
          autoFocus
          {...register('person')}
        >
          <option value="" disabled>
            Select a person…
          </option>
          {suggestions.length > 0 && (
            <optgroup label="From your other workspaces">
              {suggestions.map((candidate) => (
                <option key={candidate.id} value={candidate.id}>
                  {candidate.name} ({candidate.email})
                </option>
              ))}
            </optgroup>
          )}
          <option value={MANUAL_ENTRY}>Enter a user ID…</option>
        </Select>
      </FormField>

      {isManual && (
        <FormField
          label="User ID"
          htmlFor="member-user-id"
          error={errors.manual_user_id?.message}
          hint="They can copy their user ID from the button next to their name in the top bar."
          required
        >
          <Input
            id="member-user-id"
            placeholder="e.g. 3f2a1c9e-4b7d-4e2a-9c1f-8a6b5d4e3f21"
            autoComplete="off"
            spellCheck={false}
            style={{ fontFamily: 'var(--font-mono)' }}
            invalid={Boolean(errors.manual_user_id)}
            autoFocus
            {...register('manual_user_id')}
          />
        </FormField>
      )}

      <FormField label="Role" htmlFor="member-role" error={errors.role?.message} required>
        <Select id="member-role" invalid={Boolean(errors.role)} {...register('role')}>
          {WORKSPACE_ROLES.map((role) => (
            <option key={role} value={role}>
              {ROLE_DESCRIPTIONS[role]}
            </option>
          ))}
        </Select>
      </FormField>
    </ModalForm>
  )
}
