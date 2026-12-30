import { describe, expect, it } from 'vitest'
import type { WorkoutSet } from '../data/types'
import {
  bestSetAtWeight,
  bestSetForExercise,
  isNewBestAtWeight,
} from './bestReps'

function set(partial: Partial<WorkoutSet> & Pick<WorkoutSet, 'id' | 'reps' | 'weightKg' | 'date'>): WorkoutSet {
  return {
    exerciseId: 'bench',
    setNumber: 1,
    createdAt: `${partial.date}T10:00:00.000Z`,
    ...partial,
  }
}

const today = '2026-12-30'

describe('best reps', () => {
  const sets: WorkoutSet[] = [
    set({ id: 'a', date: '2026-12-20', reps: 8, weightKg: 60 }),
    set({ id: 'b', date: '2026-12-22', reps: 10, weightKg: 50 }),
    set({ id: 'c', date: '2026-12-22', reps: 10, weightKg: 55 }),
    set({ id: 'd', date: today, reps: 12, weightKg: 40 }),
    set({ id: 'e', date: '2026-12-18', reps: 6, weightKg: 70, exerciseId: 'squat' }),
  ]

  it('picks the highest reps on a previous day, then heavier weight', () => {
    const best = bestSetForExercise(sets, 'bench', today)
    expect(best?.id).toBe('c')
    expect(best?.reps).toBe(10)
    expect(best?.weightKg).toBe(55)
    expect(best?.date).toBe('2026-12-22')
  })

  it('ignores today and other exercises', () => {
    const best = bestSetForExercise(sets, 'bench', today)
    expect(best?.date).not.toBe(today)
    expect(best?.exerciseId).toBe('bench')
  })

  it('updates best-at-weight when the selected weight changes', () => {
    expect(bestSetAtWeight(sets, 'bench', today, 60)?.reps).toBe(8)
    expect(bestSetAtWeight(sets, 'bench', today, 50)?.reps).toBe(10)
    expect(bestSetAtWeight(sets, 'bench', today, 80)).toBeNull()
  })

  it('flags a new best only when reps beat the previous best at that weight', () => {
    const previous = bestSetAtWeight(sets, 'bench', today, 60)
    expect(isNewBestAtWeight(previous, 8)).toBe(false)
    expect(isNewBestAtWeight(previous, 9)).toBe(true)
    expect(isNewBestAtWeight(null, 12)).toBe(false)
  })
})
