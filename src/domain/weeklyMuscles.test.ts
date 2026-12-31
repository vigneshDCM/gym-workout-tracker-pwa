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
  it('counts sets per muscle group inside the week only', () => {
    const counts = weeklySetCounts(
      [exercise('bench', 'chest'), exercise('fly', 'chest'), exercise('squat', 'legs')],
      [
        setOn('2026-12-27', 'squat'),
        setOn('2026-12-28', 'bench'),
        setOn('2027-01-03', 'fly'),
        setOn('2027-01-04', 'squat'),
        setOn('2026-12-30', 'missing'),
      ],
      weekRange('2026-12-31'),
    )
    expect(counts).toEqual({ chest: 2, back: 0, shoulders: 0, arms: 0, legs: 0, core: 0 })
  })
})
