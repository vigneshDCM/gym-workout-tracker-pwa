import type { WorkoutSet } from '../data/types'

export function lastSessionSets(
  sets: WorkoutSet[],
  exerciseId: string,
  today: string,
): WorkoutSet[] {
  const previous = sets.filter((set) => set.exerciseId === exerciseId && set.date < today)
  if (previous.length === 0) return []

  let lastDate = previous[0]!.date
  for (const set of previous) {
    if (set.date > lastDate) lastDate = set.date
  }

  return previous
    .filter((set) => set.date === lastDate)
    .sort((a, b) => a.setNumber - b.setNumber || a.createdAt.localeCompare(b.createdAt))
}

export function todaySetsForExercise(
  sets: WorkoutSet[],
  exerciseId: string,
  today: string,
): WorkoutSet[] {
  return sets
    .filter((set) => set.exerciseId === exerciseId && set.date === today)
    .sort((a, b) => a.setNumber - b.setNumber || a.createdAt.localeCompare(b.createdAt))
}

export function nextSetNumber(todaySets: WorkoutSet[]): number {
  if (todaySets.length === 0) return 1
  return Math.max(...todaySets.map((set) => set.setNumber)) + 1
}

export function prefillFromLastSession(
  lastSets: WorkoutSet[],
  setNumber: number,
  fallback: { reps: number; weightKg: number } = { reps: 8, weightKg: 20 },
): { reps: number; weightKg: number } {
  const matching = lastSets.find((set) => set.setNumber === setNumber)
  if (matching) {
    return { reps: matching.reps, weightKg: matching.weightKg }
  }
  const last = lastSets[lastSets.length - 1]
  if (last) {
    return { reps: last.reps, weightKg: last.weightKg }
  }
  return fallback
}

export const DEFAULT_SET_ROWS = 3

export function placeholderForSet(
  lastSets: WorkoutSet[],
  setNumber: number,
  best: WorkoutSet | null,
): { reps: number; weightKg: number } | null {
  const matching = lastSets.find((set) => set.setNumber === setNumber)
  if (matching) {
    return { reps: matching.reps, weightKg: matching.weightKg }
  }
  if (best) {
    return { reps: best.reps, weightKg: best.weightKg }
  }
  const last = lastSets[lastSets.length - 1]
  if (last) {
    return { reps: last.reps, weightKg: last.weightKg }
  }
  return null
}

export function visibleSetRowCount(
  todaySets: WorkoutSet[],
  lastSets: WorkoutSet[],
): number {
  const logged = todaySets.length
  const minimum = Math.max(DEFAULT_SET_ROWS, lastSets.length, logged)
  return logged >= minimum ? logged + 1 : minimum
}
