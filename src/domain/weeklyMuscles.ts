import { MUSCLE_GROUPS, type Exercise, type MuscleGroup, type WorkoutSet } from '../data/types'
import { localDateString, parseLocalDate } from './dates'

export interface WeekRange {
  start: string
  end: string
}

/** Monday to Sunday week containing the given date. */
export function weekRange(date: string): WeekRange {
  const start = parseLocalDate(date)
  if (!start) return { start: date, end: date }
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7))
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6)
  return { start: localDateString(start), end: localDateString(end) }
}

export function weeklySetCounts(
  exercises: Exercise[],
  sets: WorkoutSet[],
  week: WeekRange,
): Record<MuscleGroup, number> {
  const groupById = new Map(exercises.map((exercise) => [exercise.id, exercise.muscleGroup]))
  const counts = Object.fromEntries(MUSCLE_GROUPS.map((group) => [group, 0])) as Record<
    MuscleGroup,
    number
  >
  for (const set of sets) {
    if (set.date < week.start || set.date > week.end) continue
    const group = groupById.get(set.exerciseId)
    if (group) counts[group] += 1
  }
  return counts
}
