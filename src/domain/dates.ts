const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export function localDateString(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function isValidLocalDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false
  const [yearText, monthText, dayText] = value.split('-')
  const year = Number(yearText)
  const month = Number(monthText)
  const day = Number(dayText)
  const parsed = new Date(year, month - 1, day)
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  )
}

export function parseLocalDate(value: string): Date | null {
  if (!isValidLocalDate(value)) return null
  const [yearText, monthText, dayText] = value.split('-')
  return new Date(Number(yearText), Number(monthText) - 1, Number(dayText))
}

export function formatDisplayDate(value: string): string {
  const parsed = parseLocalDate(value)
  if (!parsed) return value
  return parsed.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

/** For tight spaces. The year is shown only when it is not this year. */
export function formatShortDate(value: string, today: string = localDateString()): string {
  const parsed = parseLocalDate(value)
  if (!parsed) return value
  return parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    ...(value.slice(0, 4) === today.slice(0, 4) ? {} : { year: 'numeric' }),
  })
}

export function calendarDaysBetween(fromDate: string, toDate: string): number | null {
  const from = parseLocalDate(fromDate)
  const to = parseLocalDate(toDate)
  if (!from || !to) return null
  const ms = to.getTime() - from.getTime()
  return Math.round(ms / 86_400_000)
}

export function addDays(date: string, days: number): string {
  const parsed = parseLocalDate(date)
  if (!parsed) return date
  parsed.setDate(parsed.getDate() + days)
  return localDateString(parsed)
}

export function localDateFromIso(iso: string): string | null {
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) return null
  return localDateString(parsed)
}

export function isExportStale(
  lastExportAt: string | null,
  today: string,
  maxAgeDays = 7,
): boolean {
  if (!lastExportAt) return true
  const exportDate = localDateFromIso(lastExportAt)
  if (!exportDate) return true
  const days = calendarDaysBetween(exportDate, today)
  if (days === null) return true
  return days > maxAgeDays
}

export function exportFilename(today: string = localDateString()): string {
  return `gym-backup-${today}.csv`
}
