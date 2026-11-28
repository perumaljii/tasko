import { useCallback, useEffect, useMemo, useState } from 'react'
import { isAbortError, toApiError, type ApiError } from '../services/apiError'

export type Fetcher<T> = (signal: AbortSignal) => Promise<T>

interface Snapshot<T> {
  fetcher: Fetcher<T> | null
  version: number
  data: T | undefined
  error: ApiError | null
}

export interface AsyncResource<T> {
  data: T | undefined
  error: ApiError | null
  /** True until the current request settles. Previous data stays available while reloading. */
  isLoading: boolean
  reload: () => void
  /** Locally update loaded data after a successful mutation, without refetching. */
  setData: (updater: (current: T) => T) => void
}

/**
 * Runs `fetcher` whenever its identity changes (wrap it in useCallback) and
 * aborts the in-flight request on change or unmount.
 */
export function useAsync<T>(fetcher: Fetcher<T>): AsyncResource<T> {
  const [version, setVersion] = useState(0)
  const [snapshot, setSnapshot] = useState<Snapshot<T>>({
    fetcher: null,
    version: -1,
    data: undefined,
    error: null,
  })

  useEffect(() => {
    const controller = new AbortController()

    fetcher(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) {
          setSnapshot({ fetcher, version, data, error: null })
        }
      },
      (error: unknown) => {
        if (controller.signal.aborted || isAbortError(error)) return
        setSnapshot({ fetcher, version, data: undefined, error: toApiError(error) })
      },
    )

    return () => controller.abort()
  }, [fetcher, version])

  const reload = useCallback(() => setVersion((current) => current + 1), [])

  const setData = useCallback((updater: (current: T) => T) => {
    setSnapshot((previous) =>
      previous.data === undefined ? previous : { ...previous, data: updater(previous.data) },
    )
  }, [])

  // Derived rather than stored, so a new request never shows the previous resource's data.
  const isCurrentResource = snapshot.fetcher === fetcher
  const isLoading = !isCurrentResource || snapshot.version !== version
  const data = isCurrentResource ? snapshot.data : undefined
  const error = isLoading ? null : snapshot.error

  // Stable identity so the resource can be passed through context without extra renders.
  return useMemo(
    () => ({ data, error, isLoading, reload, setData }),
    [data, error, isLoading, reload, setData],
  )
}
