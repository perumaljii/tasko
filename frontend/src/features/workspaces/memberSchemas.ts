import { z } from 'zod'
import { WORKSPACE_ROLES } from '../../types/api'

/** Select value meaning "I'll paste a user ID instead of picking someone". */
export const MANUAL_ENTRY = '__manual__'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Mirrors WorkspaceMemberCreate: a user id plus one of the three roles.
export const workspaceMemberSchema = z
  .object({
    person: z.string().min(1, 'Choose a person'),
    manual_user_id: z.string().trim(),
    role: z.enum(WORKSPACE_ROLES, 'Choose a role'),
  })
  .refine((values) => values.person !== MANUAL_ENTRY || UUID_PATTERN.test(values.manual_user_id), {
    message: 'Enter a valid user ID (e.g. 3f2a1c9e-…)',
    path: ['manual_user_id'],
  })

export type WorkspaceMemberValues = z.infer<typeof workspaceMemberSchema>

export function selectedUserId(values: WorkspaceMemberValues) {
  return values.person === MANUAL_ENTRY ? values.manual_user_id : values.person
}
