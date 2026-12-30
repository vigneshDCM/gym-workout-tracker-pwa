export const MUSCLE_GROUPS = [
  'chest',
  'back',
  'shoulders',
  'arms',
  'legs',
  'core',
] as const

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number]

export interface Exercise {
  id: string
  name: string
  muscleGroup: MuscleGroup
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
