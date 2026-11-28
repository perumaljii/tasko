import { z } from 'zod'

// Mirrors WorkspaceCreate: 2–150 characters after trimming.
export const workspaceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Workspace name must contain at least 2 characters')
    .max(150, 'Workspace name must be at most 150 characters'),
})

export type WorkspaceValues = z.infer<typeof workspaceSchema>
