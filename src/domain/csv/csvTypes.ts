import type { Exercise, MuscleGroup, WorkoutSet } from '../../data/types'

export const CSV_HEADER = [
  'set_id',
  'date',
  'exercise',
  'muscle_group',
  'set_number',
  'reps',
  'weight_kg',
  'created_at',
] as const

/** Optional on import, so files exported before it existed still load. */
export const CSV_MUSCLES_COLUMN = 'muscles'

export interface CsvRowError {
  row: number
  message: string
}

export interface ParsedCsvSet {
  set: WorkoutSet
  exerciseName: string
  muscleGroup: MuscleGroup
}

export interface CsvPreview {
  sets: ParsedCsvSet[]
  exercises: Exercise[]
  rowCount: number
}

export type CsvParseResult =
  | { ok: true; preview: CsvPreview }
  | { ok: false; errors: CsvRowError[] }
