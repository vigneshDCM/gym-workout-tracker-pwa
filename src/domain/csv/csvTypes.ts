import type { BodyData, Exercise, MuscleGroup, RestActivity, WorkoutSet } from '../../data/types'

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

/** Also optional on import. Type is set, walk, stretch, weight or goal; a file without it holds only sets. */
export const CSV_TYPE_COLUMN = 'type'
export const CSV_ACTIVITY_COLUMNS = ['minutes', 'distance_km', 'stretches'] as const

/** On a goal row, weight_kg is the goal weight and date is when the goal was set. */
export const CSV_BODY_COLUMNS = [
  'body_fat_pct',
  'start_weight_kg',
  'sex',
  'birth_year',
  'height_cm',
  'pace',
] as const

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
  /** Null when the file was exported before rest day activities existed. */
  activities: RestActivity[] | null
  /** Null when the file was exported before the weight tracker existed. */
  body: BodyData | null
  rowCount: number
}

export type CsvParseResult =
  | { ok: true; preview: CsvPreview }
  | { ok: false; errors: CsvRowError[] }
