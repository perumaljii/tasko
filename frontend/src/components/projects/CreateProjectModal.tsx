import { useState, type ChangeEvent } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  projectSchema,
  suggestProjectKey,
  type ProjectValues,
} from '../../features/projects/projectSchemas'
import { toApiError } from '../../services/apiError'
import { projectService } from '../../services/projectService'
import type { Project } from '../../types/api'
import { applyApiErrors } from '../../utils/forms'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { FormField } from '../ui/FormField'
import { Input, Textarea } from '../ui/Input'
import { Modal, ModalForm } from '../ui/Modal'

export interface CreateProjectModalProps {
  workspaceId: string
  open: boolean
  onClose: () => void
  onCreated: (project: Project) => void
}

export function CreateProjectModal({ workspaceId, open, onClose, onCreated }: CreateProjectModalProps) {
  const [isBusy, setIsBusy] = useState(false)

  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={!isBusy}
      title="Create project"
      description="Projects hold the tickets your team works on."
    >
      <CreateProjectForm
        workspaceId={workspaceId}
        onCancel={onClose}
        onCreated={onCreated}
        onBusyChange={setIsBusy}
      />
    </Modal>
  )
}

interface CreateProjectFormProps {
  workspaceId: string
  onCancel: () => void
  onCreated: (project: Project) => void
  onBusyChange: (busy: boolean) => void
}

function CreateProjectForm({ workspaceId, onCancel, onCreated, onBusyChange }: CreateProjectFormProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    getFieldState,
    formState: { errors, isSubmitting },
  } = useForm<ProjectValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: { name: '', project_key: '', description: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    onBusyChange(true)
    try {
      const project = await projectService.create({
        workspace_id: workspaceId,
        name: values.name,
        project_key: values.project_key,
        description: values.description || null,
      })
      onCreated(project)
    } catch (error) {
      const apiError = toApiError(error)
      // A 409 here means the key is already taken in this workspace.
      if (apiError.status === 409) {
        setError('project_key', { type: 'server', message: apiError.message })
      } else {
        setFormError(applyApiErrors(error, setError, ['name', 'project_key', 'description']))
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
            Create project
          </Button>
        </>
      }
    >
      {formError && <Alert tone="error">{formError}</Alert>}

      <FormField label="Name" htmlFor="project-name" error={errors.name?.message} required>
        <Input
          id="project-name"
          placeholder="e.g. Website Redesign"
          invalid={Boolean(errors.name)}
          autoFocus
          {...register('name', {
            onChange: (event: ChangeEvent<HTMLInputElement>) => {
              // Keep suggesting a key until the user edits it themselves.
              if (!getFieldState('project_key').isDirty) {
                setValue('project_key', suggestProjectKey(event.target.value))
              }
            },
          })}
        />
      </FormField>

      <FormField
        label="Key"
        htmlFor="project-key"
        error={errors.project_key?.message}
        hint="Up to 10 letters or numbers, starting with a letter. Must be unique in this workspace."
        required
      >
        <Input
          id="project-key"
          placeholder="e.g. WEB"
          maxLength={10}
          autoComplete="off"
          spellCheck={false}
          style={{ textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}
          invalid={Boolean(errors.project_key)}
          {...register('project_key')}
        />
      </FormField>

      <FormField
        label="Description"
        htmlFor="project-description"
        error={errors.description?.message}
      >
        <Textarea
          id="project-description"
          placeholder="What is this project about?"
          rows={3}
          invalid={Boolean(errors.description)}
          {...register('description')}
        />
      </FormField>
    </ModalForm>
  )
}
