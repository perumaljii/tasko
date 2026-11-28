import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { PRIORITY_LABELS } from '../../features/tickets/ticketMeta'
import type { TicketFormValues } from '../../features/tickets/ticketSchemas'
import { TICKET_PRIORITIES, type TicketStatus } from '../../types/api'
import { FormField } from '../ui/FormField'
import { Input, Select, Textarea } from '../ui/Input'
import styles from './TicketForm.module.css'

export interface AssigneeOption {
  id: string
  name: string
}

export interface TicketFormFieldsProps {
  idPrefix: string
  register: UseFormRegister<TicketFormValues>
  errors: FieldErrors<TicketFormValues>
  statuses: TicketStatus[]
  /** Assignees must be project members (enforced by the backend). */
  assignees: AssigneeOption[]
  assigneesError?: string
}

/** Fields shared by the create and edit ticket forms. */
export function TicketFormFields({
  idPrefix,
  register,
  errors,
  statuses,
  assignees,
  assigneesError,
}: TicketFormFieldsProps) {
  const id = (field: string) => `${idPrefix}-${field}`

  return (
    <>
      <FormField label="Title" htmlFor={id('title')} error={errors.title?.message} required>
        <Input
          id={id('title')}
          placeholder="What needs to be done?"
          invalid={Boolean(errors.title)}
          autoFocus
          {...register('title')}
        />
      </FormField>

      <FormField label="Description" htmlFor={id('description')} error={errors.description?.message}>
        <Textarea
          id={id('description')}
          rows={5}
          placeholder="Add more detail…"
          invalid={Boolean(errors.description)}
          {...register('description')}
        />
      </FormField>

      <div className={styles.grid}>
        <FormField label="Status" htmlFor={id('status')} error={errors.status_id?.message} required>
          <Select id={id('status')} invalid={Boolean(errors.status_id)} {...register('status_id')}>
            {statuses.map((status) => (
              <option key={status.id} value={status.id}>
                {status.name}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Priority" htmlFor={id('priority')} error={errors.priority?.message} required>
          <Select id={id('priority')} invalid={Boolean(errors.priority)} {...register('priority')}>
            {TICKET_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {PRIORITY_LABELS[priority]}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField
          label="Assignee"
          htmlFor={id('assignee')}
          error={errors.assignee_id?.message ?? assigneesError}
        >
          <Select id={id('assignee')} invalid={Boolean(errors.assignee_id)} {...register('assignee_id')}>
            <option value="">Unassigned</option>
            {assignees.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Due date" htmlFor={id('due-date')} error={errors.due_date?.message}>
          <Input
            id={id('due-date')}
            type="date"
            invalid={Boolean(errors.due_date)}
            {...register('due_date')}
          />
        </FormField>
      </div>
    </>
  )
}
