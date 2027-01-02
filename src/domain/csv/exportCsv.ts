import Papa from 'papaparse'
import type { BodyData, Exercise, RestActivity, WorkoutSet } from '../../data/types'
import { restKindLabel } from '../restActivities'
import {
  CSV_ACTIVITY_COLUMNS,
  CSV_BODY_COLUMNS,
  CSV_HEADER,
  CSV_MUSCLES_COLUMN,
  CSV_TYPE_COLUMN,
} from './csvTypes'
import { sanitizeCsvCell } from './sanitizeCsv'

export function exportSetsToCsv(
  exercises: Exercise[],
  sets: WorkoutSet[],
  activities: RestActivity[] = [],
  body: BodyData = { weights: [], goal: null },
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

  const weightRows = [...body.weights]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((entry) => ({
      set_id: sanitizeCsvCell(entry.id),
      date: entry.date,
      exercise: 'Body weight',
      weight_kg: String(entry.weightKg),
      created_at: entry.createdAt,
      [CSV_TYPE_COLUMN]: 'weight',
      body_fat_pct: entry.bodyFatPct === undefined ? '' : String(entry.bodyFatPct),
    }))
  const goalRows = body.goal
    ? [
        {
          set_id: 'weight-goal',
          date: body.goal.startDate,
          exercise: 'Weight goal',
          weight_kg: String(body.goal.goalKg),
          created_at: `${body.goal.startDate}T00:00:00.000Z`,
          [CSV_TYPE_COLUMN]: 'goal',
          start_weight_kg: String(body.goal.startKg),
          sex: body.goal.sex,
          birth_year: String(body.goal.birthYear),
          height_cm: String(body.goal.heightCm),
          pace: body.goal.pace,
        },
      ]
    : []

  return Papa.unparse(
    {
      fields: [
        ...CSV_HEADER,
        CSV_MUSCLES_COLUMN,
        CSV_TYPE_COLUMN,
        ...CSV_ACTIVITY_COLUMNS,
        ...CSV_BODY_COLUMNS,
      ],
      data: [...setRows, ...activityRows, ...weightRows, ...goalRows],
    },
    { newline: '\n' },
  )
}
