import axios from 'axios'

/** Field name → message, taken from FastAPI 422 validation details. */
export type FieldErrors = Record<string, string>

/** Normalized error thrown by every API service call. */
export class ApiError extends Error {
  readonly status: number | null
  readonly fieldErrors: FieldErrors

  constructor(message: string, status: number | null, fieldErrors: FieldErrors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }

  get isUnauthorized() {
    return this.status === 401
  }

  get isForbidden() {
    return this.status === 403
  }

  get isNotFound() {
    return this.status === 404
  }
}

interface ValidationIssue {
  loc?: (string | number)[]
  msg?: string
}

const STATUS_FALLBACK_MESSAGES: Record<number, string> = {
  400: 'The request could not be processed.',
  401: 'Your session has expired. Please sign in again.',
  403: 'You do not have permission to do that.',
  404: 'The requested resource was not found.',
  409: 'This conflicts with existing data.',
  422: 'Some fields are invalid.',
  500: 'The server encountered an error. Please try again later.',
}

function cleanValidationMessage(message: string) {
  // Pydantic prefixes custom validator messages with "Value error, ".
  return message.replace(/^Value error, /, '')
}

/** FastAPI returns `detail` either as a string or as a list of validation issues. */
function parseDetail(detail: unknown): { message: string | null; fieldErrors: FieldErrors } {
  if (typeof detail === 'string') {
    return { message: detail, fieldErrors: {} }
  }

  if (Array.isArray(detail)) {
    const fieldErrors: FieldErrors = {}
    const messages: string[] = []

    for (const issue of detail as ValidationIssue[]) {
      if (!issue?.msg) continue
      const message = cleanValidationMessage(issue.msg)
      const field = issue.loc?.at(-1)
      if (typeof field === 'string' && issue.loc?.[0] === 'body') {
        fieldErrors[field] ??= message
      }
      messages.push(message)
    }

    return { message: messages[0] ?? null, fieldErrors }
  }

  return { message: null, fieldErrors: {} }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error

  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return new ApiError('Unable to reach the server. Check your connection and try again.', null)
    }

    const { status, data } = error.response
    const { message, fieldErrors } = parseDetail((data as { detail?: unknown } | undefined)?.detail)
    const fallback = STATUS_FALLBACK_MESSAGES[status] ?? `Request failed with status ${status}.`
    return new ApiError(message ?? fallback, status, fieldErrors)
  }

  return new ApiError('An unexpected error occurred.', null)
}

export function getErrorMessage(error: unknown): string {
  return toApiError(error).message
}

export function isAbortError(error: unknown): boolean {
  return axios.isCancel(error) || (error instanceof DOMException && error.name === 'AbortError')
}
