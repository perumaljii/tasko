import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { Person } from '../../features/projects/projectContext'
import { assigneeOptions } from '../../features/tickets/assignees'
import {
  buildTicketCreate,
  emptyTicketFormValues,
  TICKET_FORM_FIELDS,
  ticketFormSchema,
  type TicketFormValues,
} from '../../features/tickets/ticketSchemas'
import type { AsyncResource } from '../../hooks/useAsync'
import { ticketService } from '../../services/ticketService'
import type { Project, ProjectMember, Ticket, TicketStatus } from '../../types/api'
import { applyApiErrors } from '../../utils/forms'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { Modal, ModalForm } from '../ui/Modal'
import { StatusesGate } from './StatusesGate'
import { TicketFormFields } from './TicketFormFields'

export interface CreateTicketModalProps {
  project: Project
  open: boolean
  onClose: () => void
  onCreated: (ticket: Ticket) => void
  statuses: AsyncResource<TicketStatus[]>
  projectMembers: AsyncResource<ProjectMember[]>
  people: ReadonlyMap<string, Person>
}

export function CreateTicketModal({ open, onClose, statuses, ...formProps }: CreateTicketModalProps) {
  const [isBusy, setIsBusy] = useState(false)

  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={!isBusy}
      size="lg"
      title="Create ticket"
      description={`New ticket in ${formProps.project.name}`}
    >
      <StatusesGate statuses={statuses} onClose={onClose}>
        {(loaded) => (
          <CreateTicketForm
            {...formProps}
            statuses={loaded}
            onCancel={onClose}
            onBusyChange={setIsBusy}
          />
        )}
      </StatusesGate>
    </Modal>
  )
}

type CreateTicketFormProps = Omit<CreateTicketModalProps, 'open' | 'onClose' | 'statuses'> & {
  statuses: TicketStatus[]
  onCancel: () => void
  onBusyChange: (busy: boolean) => void
}

function CreateTicketForm({
  project,
  statuses,
  onCreated,
  onCancel,
  onBusyChange,
  projectMembers,
  people,
}: CreateTicketFormProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TicketFormValues>({
    resolver: zodResolver(ticketFormSchema),
    // Statuses are ordered by position, so the first is the starting column (e.g. "To Do").
    defaultValues: emptyTicketFormValues(statuses[0].id),
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)
    onBusyChange(true)
    try {
      onCreated(await ticketService.create(buildTicketCreate(project.id, values)))
    } catch (error) {
      setFormError(applyApiErrors(error, setError, TICKET_FORM_FIELDS))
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
            Create ticket
          </Button>
        </>
      }
    >
      {formError && <Alert tone="error">{formError}</Alert>}
      <TicketFormFields
        idPrefix="new-ticket"
        register={register}
        errors={errors}
        statuses={statuses}
        assignees={assigneeOptions(projectMembers.data ?? [], people)}
        assigneesError={projectMembers.error?.message}
      />
    </ModalForm>
  )
}
