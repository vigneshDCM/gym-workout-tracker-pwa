import { targetMuscles } from '../data/seed'
import type { Exercise, Muscle, WorkoutSet } from '../data/types'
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

/** Sets per muscle in the week. A set counts once for each muscle its exercise targets. */
export function weeklySetCounts(
  exercises: Exercise[],
  sets: WorkoutSet[],
  week: WeekRange,
): Map<Muscle, number> {
  const musclesById = new Map(exercises.map((exercise) => [exercise.id, targetMuscles(exercise)]))
  const counts = new Map<Muscle, number>()
  for (const set of sets) {
    if (set.date < week.start || set.date > week.end) continue
    for (const muscle of musclesById.get(set.exerciseId) ?? []) {
      counts.set(muscle, (counts.get(muscle) ?? 0) + 1)
    }
  }
  return counts
}
