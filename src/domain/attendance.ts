import type { WorkoutSet } from '../data/types'
import { localDateString, parseLocalDate } from './dates'

export interface MonthCell {
  date: string | null
  day: number | null
}

export interface AttendanceStats {
  monthCount: number
  totalCount: number
  currentStreak: number
}

export function attendedDates(sets: WorkoutSet[]): string[] {
  return [...new Set(sets.map((set) => set.date))].sort()
}

export function monthGrid(year: number, monthIndex: number): MonthCell[] {
  const first = new Date(year, monthIndex, 1)
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const mondayOffset = (first.getDay() + 6) % 7
  const cells: MonthCell[] = []

  for (let i = 0; i < mondayOffset; i += 1) {
    cells.push({ date: null, day: null })
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      date: localDateString(new Date(year, monthIndex, day)),
      day,
    })
  }

  while (cells.length % 7 !== 0) {
    cells.push({ date: null, day: null })
  }

  return cells
}

export function shiftMonth(
  year: number,
  monthIndex: number,
  delta: number,
): { year: number; monthIndex: number } {
  const shifted = new Date(year, monthIndex + delta, 1)
  return { year: shifted.getFullYear(), monthIndex: shifted.getMonth() }
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const

export function formatMonthTitle(year: number, monthIndex: number): string {
  return `${MONTH_NAMES[monthIndex] ?? 'Month'} ${year}`
}

export function attendanceStats(
  dates: string[],
  today: string,
  year: number,
  monthIndex: number,
): AttendanceStats {
  const attended = new Set(dates)
  const monthPrefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}-`
  const monthCount = dates.filter((date) => date.startsWith(monthPrefix)).length

  return {
    monthCount,
    totalCount: attended.size,
    currentStreak: currentStreak(attended, today),
  }
}

function currentStreak(attended: Set<string>, today: string): number {
  const start = attended.has(today) ? today : previousDate(today)
  if (!start || !attended.has(start)) return 0

  let streak = 0
  let cursor: string | null = start
  while (cursor && attended.has(cursor)) {
    streak += 1
    cursor = previousDate(cursor)
  }
  return streak
}

function previousDate(value: string): string | null {
  const parsed = parseLocalDate(value)
  if (!parsed) return null
  parsed.setDate(parsed.getDate() - 1)
  return localDateString(parsed)
}
