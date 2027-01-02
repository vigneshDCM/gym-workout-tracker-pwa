import { isValidLocalDate } from '../domain/dates'
import {
  MUSCLE_GROUPS,
  MUSCLES,
  type Exercise,
  type GymMeta,
  type Muscle,
  type MuscleGroup,
  type WorkoutSet,
} from './types'

export function isMuscleGroup(value: unknown): value is MuscleGroup {
  return typeof value === 'string' && (MUSCLE_GROUPS as readonly string[]).includes(value)
}

export function isMuscle(value: unknown): value is Muscle {
  return typeof value === 'string' && (MUSCLES as readonly string[]).includes(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isIsoTimestamp(value: unknown): value is string {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value))
}

export function isExercise(value: unknown): value is Exercise {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Record<string, unknown>
  return (
    isNonEmptyString(item.id) &&
    isNonEmptyString(item.name) &&
    isMuscleGroup(item.muscleGroup) &&
    (item.muscles === undefined ||
      (Array.isArray(item.muscles) && item.muscles.length > 0 && item.muscles.every(isMuscle))) &&
    isIsoTimestamp(item.createdAt)
  )
}

export function isWorkoutSet(value: unknown): value is WorkoutSet {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Record<string, unknown>
  return (
    isNonEmptyString(item.id) &&
    isNonEmptyString(item.exerciseId) &&
    typeof item.date === 'string' &&
    isValidLocalDate(item.date) &&
    typeof item.setNumber === 'number' &&
    Number.isInteger(item.setNumber) &&
    item.setNumber >= 1 &&
    typeof item.reps === 'number' &&
    Number.isInteger(item.reps) &&
    item.reps >= 1 &&
    typeof item.weightKg === 'number' &&
    Number.isFinite(item.weightKg) &&
    item.weightKg >= 0 &&
    isIsoTimestamp(item.createdAt)
  )
}

export function isExerciseList(value: unknown): value is Exercise[] {
  return Array.isArray(value) && value.every(isExercise)
}

export function isWorkoutSetList(value: unknown): value is WorkoutSet[] {
  return Array.isArray(value) && value.every(isWorkoutSet)
}

export function isGymMeta(value: unknown): value is GymMeta {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Record<string, unknown>
  const lastExportOk = item.lastExportAt === null || isIsoTimestamp(item.lastExportAt)
  const hintOk =
    item.installHintDismissed === undefined || typeof item.installHintDismissed === 'boolean'
  return lastExportOk && typeof item.seeded === 'boolean' && hintOk
}

export function defaultMeta(): GymMeta {
  return { lastExportAt: null, seeded: false, installHintDismissed: false }
}

export function normalizeMeta(meta: GymMeta): GymMeta {
  return {
    lastExportAt: meta.lastExportAt,
    seeded: meta.seeded,
    installHintDismissed: Boolean(meta.installHintDismissed),
  }
}
