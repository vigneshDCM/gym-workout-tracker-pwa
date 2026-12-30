import { describe, expect, it } from 'vitest'
import type { WorkoutSet } from '../data/types'
import {
  attendanceStats,
  attendedDates,
  monthGrid,
  shiftMonth,
} from './attendance'

function setOn(date: string, id: string): WorkoutSet {
  return {
    id,
    exerciseId: 'bench',
    date,
    setNumber: 1,
    reps: 8,
    weightKg: 40,
    createdAt: `${date}T08:00:00.000Z`,
  }
}

describe('attendedDates', () => {
  it('counts a day once even with several sets', () => {
    expect(
      attendedDates([
        setOn('2026-12-28', 'a'),
        setOn('2026-12-30', 'b'),
        setOn('2026-12-28', 'c'),
      ]),
    ).toEqual(['2026-12-28', '2026-12-30'])
  })
})

describe('monthGrid', () => {
  it('starts December 2026 on Tuesday with Monday-first blanks', () => {
    const cells = monthGrid(2026, 11)
    expect(cells[0]).toEqual({ date: null, day: null })
    expect(cells[1]).toEqual({ date: '2026-12-01', day: 1 })
    expect(cells.filter((cell) => cell.date).length).toBe(31)
    expect(cells.length % 7).toBe(0)
  })
})

describe('shiftMonth', () => {
  it('rolls over year boundaries', () => {
    expect(shiftMonth(2026, 0, -1)).toEqual({ year: 2025, monthIndex: 11 })
    expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, monthIndex: 0 })
  })
})

describe('attendanceStats', () => {
  it('counts month days, total days, and a streak through yesterday', () => {
    const stats = attendanceStats(
      ['2026-11-30', '2026-12-28', '2026-12-29'],
      '2026-12-30',
      2026,
      11,
    )
    expect(stats).toEqual({
      monthCount: 2,
      totalCount: 3,
      currentStreak: 2,
    })
  })

  it('includes today in the streak when today is attended', () => {
    expect(
      attendanceStats(['2026-12-29', '2026-12-30'], '2026-12-30', 2026, 11)
        .currentStreak,
    ).toBe(2)
  })
})
