import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { Person } from '../../features/projects/projectContext'
import { assigneeOptions } from '../../features/tickets/assignees'
import {
  buildTicketUpdate,
  TICKET_FORM_FIELDS,
  ticketFormSchema,
  ticketToFormValues,
  type TicketFormValues,
} from '../../features/tickets/ticketSchemas'
import type { AsyncResource } from '../../hooks/useAsync'
import { ticketService } from '../../services/ticketService'
import type { ProjectMember, Ticket, TicketStatus } from '../../types/api'
import { applyApiErrors } from '../../utils/forms'
import { Alert } from '../ui/Alert'
import { Button } from '../ui/Button'
import { Modal, ModalForm } from '../ui/Modal'
import { StatusesGate } from './StatusesGate'
import { TicketFormFields } from './TicketFormFields'

export interface EditTicketModalProps {
  ticket: Ticket
  open: boolean
  onClose: () => void
  onSaved: (ticket: Ticket) => void
  statuses: AsyncResource<TicketStatus[]>
  projectMembers: AsyncResource<ProjectMember[]>
  people: ReadonlyMap<string, Person>
}

export function EditTicketModal({ open, onClose, statuses, ...formProps }: EditTicketModalProps) {
  const [isBusy, setIsBusy] = useState(false)

  return (
    <Modal open={open} onClose={onClose} dismissible={!isBusy} size="lg" title="Edit ticket">
      <StatusesGate statuses={statuses} onClose={onClose}>
        {(loaded) => (
          <EditTicketForm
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

type EditTicketFormProps = Omit<EditTicketModalProps, 'open' | 'onClose' | 'statuses'> & {
  statuses: TicketStatus[]
  onCancel: () => void
  onBusyChange: (busy: boolean) => void
}

function EditTicketForm({
  ticket,
  statuses,
  onSaved,
  onCancel,
  onBusyChange,
  projectMembers,
  people,
}: EditTicketFormProps) {
  const [formError, setFormError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TicketFormValues>({
    resolver: zodResolver(ticketFormSchema),
    defaultValues: ticketToFormValues(ticket),
  })

  const onSubmit = handleSubmit(async (values) => {
    const update = buildTicketUpdate(ticket, values)
    if (Object.keys(update).length === 0) {
      onCancel()
      return
    }

    setFormError(null)
    onBusyChange(true)
    try {
      onSaved(await ticketService.update(ticket.id, update))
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
            Save changes
          </Button>
        </>
      }
    >
      {formError && <Alert tone="error">{formError}</Alert>}
      <TicketFormFields
        idPrefix="edit-ticket"
        register={register}
        errors={errors}
        statuses={statuses}
        assignees={assigneeOptions(projectMembers.data ?? [], people, ticket.assignee_id)}
        assigneesError={projectMembers.error?.message}
      />
    </ModalForm>
  )
}
