import { describe, expect, it } from 'vitest'
import type { Exercise, MuscleGroup, WorkoutSet } from '../data/types'
import { weekRange, weeklySetCounts } from './weeklyMuscles'

function exercise(id: string, muscleGroup: MuscleGroup): Exercise {
  return { id, name: id, muscleGroup, createdAt: '2026-01-01T00:00:00.000Z' }
}

function setOn(date: string, exerciseId: string): WorkoutSet {
  return {
    id: `${date}-${exerciseId}`,
    exerciseId,
    date,
    setNumber: 1,
    reps: 8,
    weightKg: 40,
    createdAt: `${date}T08:00:00.000Z`,
  }
}

describe('weekRange', () => {
  it('runs Monday to Sunday, across a year boundary', () => {
    const week = { start: '2026-12-28', end: '2027-01-03' }
    expect(weekRange('2026-12-28')).toEqual(week)
    expect(weekRange('2026-12-31')).toEqual(week)
    expect(weekRange('2027-01-03')).toEqual(week)
    expect(weekRange('2027-01-04').start).toBe('2027-01-04')
  })
})

describe('weeklySetCounts', () => {
  it('counts sets per muscle inside the week only', () => {
    const counts = weeklySetCounts(
      [exercise('seed-bench-press', 'chest'), exercise('seed-deadlift', 'back'), exercise('custom', 'core')],
      [
        setOn('2026-12-27', 'custom'),
        setOn('2026-12-28', 'seed-bench-press'),
        setOn('2027-01-03', 'seed-deadlift'),
        setOn('2027-01-04', 'custom'),
        setOn('2026-12-30', 'missing'),
      ],
      weekRange('2026-12-31'),
    )
    expect(Object.fromEntries(counts)).toEqual({
      'mid-chest': 1,
      'lower-back': 1,
      glutes: 1,
      hamstrings: 1,
      traps: 1,
    })
  })

  it('counts a custom exercise for every muscle in its group', () => {
    const counts = weeklySetCounts(
      [exercise('custom', 'core')],
      [setOn('2026-12-30', 'custom')],
      weekRange('2026-12-31'),
    )
    expect(Object.fromEntries(counts)).toEqual({ abs: 1, obliques: 1 })
  })

  it('counts only the picked muscles of a custom exercise', () => {
    const counts = weeklySetCounts(
      [{ ...exercise('custom', 'legs'), muscles: ['glutes'] }],
      [setOn('2026-12-30', 'custom')],
      weekRange('2026-12-31'),
    )
    expect(Object.fromEntries(counts)).toEqual({ glutes: 1 })
  })
})
