export const MUSCLE_GROUPS = [
  'chest',
  'back',
  'shoulders',
  'arms',
  'legs',
  'core',
] as const

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number]

export const MUSCLES_BY_GROUP = {
  chest: ['upper-chest', 'mid-chest'],
  back: ['traps', 'upper-back', 'lats', 'lower-back'],
  shoulders: ['front-delts', 'side-delts', 'rear-delts'],
  arms: ['biceps', 'triceps', 'forearms'],
  legs: ['quads', 'hamstrings', 'glutes', 'calves'],
  core: ['abs', 'obliques'],
} as const satisfies Record<MuscleGroup, readonly string[]>

export type Muscle = (typeof MUSCLES_BY_GROUP)[MuscleGroup][number]

export const MUSCLES: readonly Muscle[] = MUSCLE_GROUPS.flatMap(
  (group): readonly Muscle[] => MUSCLES_BY_GROUP[group],
)

export interface Exercise {
  id: string
  name: string
  muscleGroup: MuscleGroup
  /** Picked for custom exercises only. Missing means every muscle in the group. */
  muscles?: Muscle[] | undefined
  createdAt: string
}

export interface WorkoutSet {
  id: string
  exerciseId: string
  date: string
  setNumber: number
  reps: number
  weightKg: number
  createdAt: string
}

export const REST_KINDS = ['walk', 'stretch'] as const

export type RestKind = (typeof REST_KINDS)[number]

/** Saved in users' data. Never change or remove one. */
export const STRETCHES = [
  'neck',
  'chest',
  'shoulders',
  'triceps',
  'upper-back',
  'lower-back',
  'hip-flexors',
  'glutes',
  'hamstrings',
  'quads',
  'inner-thighs',
  'calves',
] as const

export type Stretch = (typeof STRETCHES)[number]

/** A walk or stretching session. Kept apart from sets, so it never counts as a gym workout. */
export interface RestActivity {
  id: string
  kind: RestKind
  date: string
  minutes: number
  /** Walks only. */
  distanceKm?: number | undefined
  /** Stretching only. */
  stretches?: Stretch[] | undefined
  createdAt: string
}

/** One weigh-in. There is at most one per date. */
export interface WeightEntry {
  id: string
  date: string
  weightKg: number
  /** Measured by the user, for example on a smart scale. */
  bodyFatPct?: number | undefined
  createdAt: string
}

export const SEXES = ['male', 'female'] as const

export type Sex = (typeof SEXES)[number]

export const PACES = ['easy', 'steady', 'fast'] as const

export type Pace = (typeof PACES)[number]

export interface WeightGoal {
  goalKg: number
  /** Weight and date when this goal was set. Progress is measured from here. */
  startKg: number
  startDate: string
  sex: Sex
  birthYear: number
  heightCm: number
  pace: Pace
}

export interface BodyData {
  weights: WeightEntry[]
  goal: WeightGoal | null
}

export interface GymMeta {
  lastExportAt: string | null
  seeded: boolean
  installHintDismissed: boolean
}

export type StorageErrorKind = 'corrupt' | 'quota' | 'unavailable' | 'validation'

export interface StorageError {
  kind: StorageErrorKind
  message: string
}

export type Result<T> = { ok: true; value: T } | { ok: false; error: StorageError }
