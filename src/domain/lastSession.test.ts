import { describe, expect, it } from 'vitest'
import type { WorkoutSet } from '../data/types'
import {
  lastSessionSets,
  nextSetNumber,
  placeholderForSet,
  prefillFromLastSession,
  todaySetsForExercise,
  visibleSetRowCount,
} from './lastSession'

function set(
  partial: Partial<WorkoutSet> & Pick<WorkoutSet, 'id' | 'date' | 'setNumber' | 'reps' | 'weightKg'>,
): WorkoutSet {
  return {
    exerciseId: 'bench',
    createdAt: `${partial.date}T10:00:00.000Z`,
    ...partial,
  }
}

const today = '2026-12-30'

describe('last session', () => {
  const sets: WorkoutSet[] = [
    set({ id: '1', date: '2026-12-20', setNumber: 1, reps: 8, weightKg: 60 }),
    set({ id: '2', date: '2026-12-28', setNumber: 2, reps: 6, weightKg: 65 }),
    set({ id: '3', date: '2026-12-28', setNumber: 1, reps: 8, weightKg: 65 }),
    set({ id: '4', date: today, setNumber: 1, reps: 8, weightKg: 67.5 }),
    set({ id: '5', date: '2026-12-28', setNumber: 1, reps: 5, weightKg: 100, exerciseId: 'squat' }),
  ]

  it('returns every set from the most recent previous day, ordered by set number', () => {
    const last = lastSessionSets(sets, 'bench', today)
    expect(last.map((item) => item.id)).toEqual(['3', '2'])
    expect(last.every((item) => item.date === '2026-12-28')).toBe(true)
  })

  it('prefills the matching set number from last session', () => {
    const last = lastSessionSets(sets, 'bench', today)
    expect(prefillFromLastSession(last, 1)).toEqual({ reps: 8, weightKg: 65 })
    expect(prefillFromLastSession(last, 2)).toEqual({ reps: 6, weightKg: 65 })
  })

  it('falls back to the last set when last session had fewer sets', () => {
    const last = lastSessionSets(sets, 'bench', today)
    expect(prefillFromLastSession(last, 3)).toEqual({ reps: 6, weightKg: 65 })
  })

  it('uses defaults when there is no previous session', () => {
    expect(prefillFromLastSession([], 1)).toEqual({ reps: 8, weightKg: 20 })
  })

  it('computes the next set number from today only', () => {
    const loggedToday = todaySetsForExercise(sets, 'bench', today)
    expect(loggedToday).toHaveLength(1)
    expect(nextSetNumber(loggedToday)).toBe(2)
    expect(nextSetNumber([])).toBe(1)
  })

  it('uses last-session values as placeholders, then the previous best', () => {
    const last = lastSessionSets(sets, 'bench', today)
    const best = { ...sets[0]!, reps: 10, weightKg: 55 }
    expect(placeholderForSet(last, 1, best)).toEqual({ reps: 8, weightKg: 65 })
    expect(placeholderForSet(last, 3, best)).toEqual({ reps: 10, weightKg: 55 })
    expect(placeholderForSet([], 1, best)).toEqual({ reps: 10, weightKg: 55 })
    expect(placeholderForSet([], 1, null)).toBeNull()
  })

  it('shows at least three set rows, and one extra after those are filled', () => {
    expect(visibleSetRowCount([], [])).toBe(3)
    expect(visibleSetRowCount([], lastSessionSets(sets, 'bench', today))).toBe(3)
    const threeToday = [
      set({ id: 't1', date: today, setNumber: 1, reps: 8, weightKg: 60 }),
      set({ id: 't2', date: today, setNumber: 2, reps: 8, weightKg: 60 }),
      set({ id: 't3', date: today, setNumber: 3, reps: 8, weightKg: 60 }),
    ]
    expect(visibleSetRowCount(threeToday, [])).toBe(4)
  })
})
