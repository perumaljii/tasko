import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  workspaceSchema,
  type WorkspaceValues,
} from '../../features/workspaces/workspaceSchemas'
import { workspaceService } from '../../services/workspaceService'
import type { Workspace } from '../../types/api'
import { applyApiErrors } from '../../utils/forms'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { FormField } from '../ui/FormField'
import { Input } from '../ui/Input'
import { Modal, ModalForm } from '../ui/Modal'

export interface CreateWorkspaceModalProps {
  open: boolean
  onClose: () => void
  onCreated: (workspace: Workspace) => void
}

export function CreateWorkspaceModal({ open, onClose, onCreated }: CreateWorkspaceModalProps) {
  const [isBusy, setIsBusy] = useState(false)

  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={!isBusy}
      title="Create workspace"
      description="Workspaces group your team's projects. You'll be its Admin."
    >
      <CreateWorkspaceForm onCancel={onClose} onCreated={onCreated} onBusyChange={setIsBusy} />
    </Modal>
  )
}

interface CreateWorkspaceFormProps {
  onCancel: () => void
  onCreated: (workspace: Workspace) => void
  onBusyChange: (busy: boolean) => void
}

function CreateWorkspaceForm({ onCancel, onCreated, onBusyChange }: CreateWorkspaceFormProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<WorkspaceValues>({
    resolver: zodResolver(workspaceSchema),
    defaultValues: { name: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    onBusyChange(true)
    try {
      onCreated(await workspaceService.create(values))
    } catch (error) {
      setFormError(applyApiErrors(error, setError, ['name']))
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
            Create workspace
          </Button>
        </>
      }
    >
      {formError && <Alert tone="error">{formError}</Alert>}
      <FormField label="Name" htmlFor="workspace-name" error={errors.name?.message} required>
        <Input
          id="workspace-name"
          placeholder="e.g. Acme Engineering"
          invalid={Boolean(errors.name)}
          autoFocus
          {...register('name')}
        />
      </FormField>
    </ModalForm>
  )
}
