import { describe, expect, it } from 'vitest'
import {
  calendarDaysBetween,
  exportFilename,
  isExportStale,
  isValidLocalDate,
  localDateFromIso,
  localDateString,
} from './dates'

describe('localDateString', () => {
  it('uses the local calendar date rather than UTC', () => {
    const localEvening = new Date(2026, 11, 30, 23, 30, 0)
    expect(localDateString(localEvening)).toBe('2026-12-30')
  })

  it('pads month and day', () => {
    expect(localDateString(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})

describe('isValidLocalDate', () => {
  it('accepts real calendar dates', () => {
    expect(isValidLocalDate('2026-02-28')).toBe(true)
    expect(isValidLocalDate('2024-02-29')).toBe(true)
  })

  it('rejects impossible or malformed dates', () => {
    expect(isValidLocalDate('2026-02-29')).toBe(false)
    expect(isValidLocalDate('2026-13-01')).toBe(false)
    expect(isValidLocalDate('12-30-2026')).toBe(false)
    expect(isValidLocalDate('2026-12-30T00:00:00.000Z')).toBe(false)
  })
})

describe('export reminder', () => {
  it('treats a missing export as stale', () => {
    expect(isExportStale(null, '2026-12-30')).toBe(true)
  })

  it('is fresh within 7 days and stale after that', () => {
    expect(isExportStale('2026-12-23T10:00:00.000Z', '2026-12-30')).toBe(false)
    expect(isExportStale('2026-12-22T10:00:00.000Z', '2026-12-30')).toBe(true)
  })

  it('counts calendar days between local dates', () => {
    expect(calendarDaysBetween('2026-12-23', '2026-12-30')).toBe(7)
  })

  it('builds the backup filename from the local date', () => {
    expect(exportFilename('2026-12-30')).toBe('gym-backup-2026-12-30.csv')
  })

  it('reads a local date from an ISO timestamp', () => {
    const iso = new Date(2026, 11, 30, 8, 0, 0).toISOString()
    expect(localDateFromIso(iso)).toBe('2026-12-30')
  })
})
