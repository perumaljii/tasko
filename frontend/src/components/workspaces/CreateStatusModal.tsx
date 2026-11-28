import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  COMMON_STATUS_CATEGORIES,
  statusSchema,
  type StatusValues,
} from '../../features/workspaces/statusSchemas'
import { toApiError } from '../../services/apiError'
import { statusService } from '../../services/statusService'
import type { TicketStatus } from '../../types/api'
import { applyApiErrors } from '../../utils/forms'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { FormField } from '../ui/FormField'
import { Input } from '../ui/Input'
import { Modal, ModalForm } from '../ui/Modal'

export interface CreateStatusModalProps {
  workspaceId: string
  /** Pre-filled position, e.g. one after the current last status. */
  nextPosition: number
  open: boolean
  onClose: () => void
  onCreated: (status: TicketStatus) => void
}

export function CreateStatusModal({ open, onClose, ...formProps }: CreateStatusModalProps) {
  const [isBusy, setIsBusy] = useState(false)

  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={!isBusy}
      title="Add ticket status"
      description="Statuses are shared by every project in this workspace."
    >
      <CreateStatusForm {...formProps} onCancel={onClose} onBusyChange={setIsBusy} />
    </Modal>
  )
}

type CreateStatusFormProps = Omit<CreateStatusModalProps, 'open' | 'onClose'> & {
  onCancel: () => void
  onBusyChange: (busy: boolean) => void
}

function CreateStatusForm({
  workspaceId,
  nextPosition,
  onCreated,
  onCancel,
  onBusyChange,
}: CreateStatusFormProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<StatusValues>({
    resolver: zodResolver(statusSchema),
    defaultValues: { name: '', category: '', position: nextPosition },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    onBusyChange(true)
    try {
      onCreated(await statusService.create(workspaceId, values))
    } catch (error) {
      const apiError = toApiError(error)
      // A 409 here means a status with this name already exists in the workspace.
      if (apiError.status === 409) {
        setError('name', { type: 'server', message: apiError.message })
      } else {
        setFormError(applyApiErrors(error, setError, ['name', 'category', 'position']))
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
            Add status
          </Button>
        </>
      }
    >
      {formError && <Alert tone="error">{formError}</Alert>}

      <FormField label="Name" htmlFor="status-name" error={errors.name?.message} required>
        <Input
          id="status-name"
          placeholder="e.g. In Progress"
          invalid={Boolean(errors.name)}
          autoFocus
          {...register('name')}
        />
      </FormField>

      <FormField
        label="Category"
        htmlFor="status-category"
        error={errors.category?.message}
        hint="Groups similar statuses, e.g. TODO, IN_PROGRESS or DONE."
        required
      >
        <Input
          id="status-category"
          list="status-category-options"
          placeholder="e.g. IN_PROGRESS"
          autoComplete="off"
          style={{ textTransform: 'uppercase' }}
          invalid={Boolean(errors.category)}
          {...register('category')}
        />
        <datalist id="status-category-options">
          {COMMON_STATUS_CATEGORIES.map((category) => (
            <option key={category} value={category} />
          ))}
        </datalist>
      </FormField>

      <FormField
        label="Position"
        htmlFor="status-position"
        error={errors.position?.message}
        hint="Order on the board; lower numbers come first."
        required
      >
        <Input
          id="status-position"
          type="number"
          min={1}
          step={1}
          invalid={Boolean(errors.position)}
          {...register('position', { valueAsNumber: true })}
        />
      </FormField>
    </ModalForm>
  )
}
