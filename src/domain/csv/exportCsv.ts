import Papa from 'papaparse'
import type { Exercise, RestActivity, WorkoutSet } from '../../data/types'
import { restKindLabel } from '../restActivities'
import { CSV_ACTIVITY_COLUMNS, CSV_HEADER, CSV_MUSCLES_COLUMN, CSV_TYPE_COLUMN } from './csvTypes'
import { sanitizeCsvCell } from './sanitizeCsv'

export function exportSetsToCsv(
  exercises: Exercise[],
  sets: WorkoutSet[],
  activities: RestActivity[] = [],
): string {
  const exerciseById = new Map(exercises.map((exercise) => [exercise.id, exercise]))
  const setRows = [...sets]
    .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt))
    .map((set) => {
      const exercise = exerciseById.get(set.exerciseId)
      return {
        set_id: sanitizeCsvCell(set.id),
        date: set.date,
        exercise: sanitizeCsvCell(exercise?.name ?? 'Unknown'),
        muscle_group: sanitizeCsvCell(exercise?.muscleGroup ?? 'core'),
        set_number: String(set.setNumber),
        reps: String(set.reps),
        weight_kg: String(set.weightKg),
        created_at: set.createdAt,
        [CSV_MUSCLES_COLUMN]: exercise?.muscles?.join(';') ?? '',
        [CSV_TYPE_COLUMN]: 'set',
      }
    })
  const activityRows = [...activities]
    .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt))
    .map((activity) => ({
      set_id: sanitizeCsvCell(activity.id),
      date: activity.date,
      exercise: restKindLabel(activity.kind),
      created_at: activity.createdAt,
      [CSV_TYPE_COLUMN]: activity.kind,
      minutes: String(activity.minutes),
      distance_km: activity.distanceKm === undefined ? '' : String(activity.distanceKm),
      stretches: activity.stretches?.join(';') ?? '',
    }))

  return Papa.unparse(
    {
      fields: [...CSV_HEADER, CSV_MUSCLES_COLUMN, CSV_TYPE_COLUMN, ...CSV_ACTIVITY_COLUMNS],
      data: [...setRows, ...activityRows],
    },
    { newline: '\n' },
  )
}
