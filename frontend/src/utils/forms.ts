import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { toApiError } from '../services/apiError'

/**
 * Maps FastAPI validation errors onto matching form fields and returns the
 * message to show at form level (null when every error was attached to a field).
 */
export function applyApiErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
): string | null {
  const apiError = toApiError(error)
  const known = new Set<string>(fields)
  let unmatched = Object.keys(apiError.fieldErrors).length === 0

  for (const [field, message] of Object.entries(apiError.fieldErrors)) {
    if (known.has(field)) {
      setError(field as Path<T>, { type: 'server', message })
    } else {
      unmatched = true
    }
  }

  return unmatched ? apiError.message : null
}
