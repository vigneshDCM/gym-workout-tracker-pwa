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
