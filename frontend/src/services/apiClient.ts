import axios, { type AxiosError } from 'axios'
import { isAbortError, toApiError } from './apiError'
import { tokenStorage } from './tokenStorage'

// Validated in vite.config.ts, so a build cannot succeed without it.
const baseURL = import.meta.env.VITE_API_BASE_URL.trim().replace(/\/+$/, '')

export const apiClient = axios.create({
  baseURL,
  timeout: 20_000,
  headers: { 'Content-Type': 'application/json' },
})

type UnauthorizedHandler = () => void
let unauthorizedHandler: UnauthorizedHandler | null = null

/** Registered by the auth provider so an expired or revoked token ends the session. */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
  unauthorizedHandler = handler
}

apiClient.interceptors.request.use((config) => {
  const session = tokenStorage.get()
  if (session) {
    config.headers.Authorization = `Bearer ${session.accessToken}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    // Let callers recognize cancelled requests and ignore them.
    if (isAbortError(error)) return Promise.reject(error)

    const apiError = toApiError(error)
    const sentToken = Boolean(error.config?.headers?.Authorization)
    if (apiError.isUnauthorized && sentToken) {
      unauthorizedHandler?.()
    }
    return Promise.reject(apiError)
  },
)
