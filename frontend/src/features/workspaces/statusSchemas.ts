import { z } from 'zod'

// Mirrors TicketStatusCreate: category is free-form and upper-cased by the backend.
export const statusSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Status name is required')
    .max(50, 'Status name must be at most 50 characters'),
  category: z
    .string()
    .trim()
    .toUpperCase()
    .min(1, 'Category is required')
    .max(30, 'Category must be at most 30 characters'),
  position: z
    .number('Enter a position')
    .int('Position must be a whole number')
    .min(1, 'Position must be 1 or greater'),
})

export type StatusValues = z.infer<typeof statusSchema>

/** Suggested categories; the backend accepts any value. */
export const COMMON_STATUS_CATEGORIES = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'BLOCKED', 'DONE']
