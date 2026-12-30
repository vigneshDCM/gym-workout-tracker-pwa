import type { WorkoutSet } from '../data/types'

export function previousSetsForExercise(
  sets: WorkoutSet[],
  exerciseId: string,
  today: string,
): WorkoutSet[] {
  return sets.filter((set) => set.exerciseId === exerciseId && set.date < today)
}

function compareBest(a: WorkoutSet, b: WorkoutSet): number {
  if (a.reps !== b.reps) return b.reps - a.reps
  if (a.weightKg !== b.weightKg) return b.weightKg - a.weightKg
  if (a.date !== b.date) return b.date.localeCompare(a.date)
  return b.createdAt.localeCompare(a.createdAt)
}

export function findBestSet(sets: WorkoutSet[]): WorkoutSet | null {
  if (sets.length === 0) return null
  return [...sets].sort(compareBest)[0] ?? null
}

export function bestSetForExercise(
  sets: WorkoutSet[],
  exerciseId: string,
  today: string,
): WorkoutSet | null {
  return findBestSet(previousSetsForExercise(sets, exerciseId, today))
}

export function bestSetAtWeight(
  sets: WorkoutSet[],
  exerciseId: string,
  today: string,
  weightKg: number,
): WorkoutSet | null {
  const matching = previousSetsForExercise(sets, exerciseId, today).filter(
    (set) => set.weightKg === weightKg,
  )
  return findBestSet(matching)
}

export function isNewBestAtWeight(previousBest: WorkoutSet | null, reps: number): boolean {
  if (!previousBest) return false
  return reps > previousBest.reps
}
