import Papa from 'papaparse'
import type { Exercise, WorkoutSet } from '../../data/types'
import { CSV_HEADER, CSV_MUSCLES_COLUMN } from './csvTypes'
import { sanitizeCsvCell } from './sanitizeCsv'

export function exportSetsToCsv(exercises: Exercise[], sets: WorkoutSet[]): string {
  const exerciseById = new Map(exercises.map((exercise) => [exercise.id, exercise]))
  const rows = [...sets]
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
      }
    })

  return Papa.unparse(
    {
      fields: [...CSV_HEADER, CSV_MUSCLES_COLUMN],
      data: rows,
    },
    { newline: '\n' },
  )
}
