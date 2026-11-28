import { z } from 'zod'

// Mirrors ProjectCreate: the key is upper-cased by the backend and must match [A-Z][A-Z0-9]{0,9}.
export const projectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Project name is required')
    .max(150, 'Project name must be at most 150 characters'),
  project_key: z
    .string()
    .trim()
    .toUpperCase()
    .min(1, 'Project key is required')
    .max(10, 'Project key must be at most 10 characters')
    .regex(/^[A-Z][A-Z0-9]*$/, 'Start with a letter and use only letters and numbers'),
  description: z.string().trim(),
})

export type ProjectValues = z.infer<typeof projectSchema>

/** Suggests a key from the project name: initials for multi-word names, else a prefix. */
export function suggestProjectKey(name: string) {
  const words = name
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
  const raw = words.length > 1 ? words.map((word) => word[0]).join('') : (words[0] ?? '')
  return raw.replace(/^[^A-Z]+/, '').slice(0, words.length > 1 ? 6 : 4)
}
