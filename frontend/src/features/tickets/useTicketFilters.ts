import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import {
  DEFAULT_TICKET_FILTERS,
  filtersFromParams,
  filtersToParams,
  type TicketFilters,
} from './ticketFilters'

/** Ticket list filters stored in the URL query, so they survive reloads and back navigation. */
export function useTicketFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useMemo(() => filtersFromParams(searchParams), [searchParams])

  const updateFilters = useCallback(
    (changes: Partial<TicketFilters>) => {
      setSearchParams((current) => filtersToParams({ ...filtersFromParams(current), ...changes }), {
        // Typing in the search box should not add a history entry per keystroke.
        replace: true,
      })
    },
    [setSearchParams],
  )

  // Clears filters but keeps the chosen sort order.
  const resetFilters = useCallback(
    () =>
      setSearchParams(
        (current) =>
          filtersToParams({ ...DEFAULT_TICKET_FILTERS, sort: filtersFromParams(current).sort }),
        { replace: true },
      ),
    [setSearchParams],
  )

  return { filters, updateFilters, resetFilters }
}
