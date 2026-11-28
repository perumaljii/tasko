const dateFormatter = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
})

const dateTimeFormatter = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

const relativeFormatter = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 60 * 60],
  ['month', 30 * 24 * 60 * 60],
  ['week', 7 * 24 * 60 * 60],
  ['day', 24 * 60 * 60],
  ['hour', 60 * 60],
  ['minute', 60],
]

/** Parses a YYYY-MM-DD date as a local calendar date (not UTC midnight). */
export function parseCalendarDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function formatDate(isoDateTime: string) {
  return dateFormatter.format(new Date(isoDateTime))
}

export function formatCalendarDate(isoDate: string) {
  return dateFormatter.format(parseCalendarDate(isoDate))
}

export function formatDateTime(isoDateTime: string) {
  return dateTimeFormatter.format(new Date(isoDateTime))
}

export function formatRelativeTime(isoDateTime: string, now = Date.now()) {
  const seconds = (new Date(isoDateTime).getTime() - now) / 1000
  for (const [unit, unitSeconds] of RELATIVE_UNITS) {
    if (Math.abs(seconds) >= unitSeconds) {
      return relativeFormatter.format(Math.round(seconds / unitSeconds), unit)
    }
  }
  return 'just now'
}

export function isOverdue(isoDate: string, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return parseCalendarDate(isoDate) < today
}

export function fullName(person: { first_name: string; last_name: string }) {
  return `${person.first_name} ${person.last_name}`.trim()
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const letters = parts.length > 1 ? [parts[0][0], parts.at(-1)![0]] : [parts[0]?.[0] ?? '?']
  return letters.join('').toUpperCase()
}

/** A compact, stable reference for UUID-only resources (the API has no ticket numbers). */
export function shortId(uuid: string) {
  return uuid.replace(/-/g, '').slice(0, 7).toUpperCase()
}

export function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`
}
