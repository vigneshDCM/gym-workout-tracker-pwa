import { isValidLocalDate } from '../domain/dates'
import {
  MUSCLE_GROUPS,
  MUSCLES,
  PACES,
  REST_KINDS,
  SEXES,
  STRETCHES,
  type BodyData,
  type Exercise,
  type GymMeta,
  type Muscle,
  type MuscleGroup,
  type Pace,
  type RestActivity,
  type RestKind,
  type Sex,
  type Stretch,
  type WeightEntry,
  type WeightGoal,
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

export const MAX_ACTIVITY_MINUTES = 24 * 60

export function isRestKind(value: unknown): value is RestKind {
  return typeof value === 'string' && (REST_KINDS as readonly string[]).includes(value)
}

export function isStretch(value: unknown): value is Stretch {
  return typeof value === 'string' && (STRETCHES as readonly string[]).includes(value)
}

export function isActivityMinutes(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= MAX_ACTIVITY_MINUTES
  )
}

export function isDistanceKm(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

export function isRestActivity(value: unknown): value is RestActivity {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Record<string, unknown>
  return (
    isNonEmptyString(item.id) &&
    isRestKind(item.kind) &&
    typeof item.date === 'string' &&
    isValidLocalDate(item.date) &&
    isActivityMinutes(item.minutes) &&
    (item.distanceKm === undefined || isDistanceKm(item.distanceKm)) &&
    (item.stretches === undefined ||
      (Array.isArray(item.stretches) && item.stretches.every(isStretch))) &&
    isIsoTimestamp(item.createdAt)
  )
}

export function isRestActivityList(value: unknown): value is RestActivity[] {
  return Array.isArray(value) && value.every(isRestActivity)
}

function isNumberBetween(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max
}

export function isBodyWeight(value: unknown): value is number {
  return isNumberBetween(value, 20, 400)
}

export function isBodyFatPct(value: unknown): value is number {
  return isNumberBetween(value, 3, 70)
}

export function isHeightCm(value: unknown): value is number {
  return isNumberBetween(value, 120, 230)
}

export function isBirthYear(value: unknown): value is number {
  return isNumberBetween(value, 1900, 2100) && Number.isInteger(value)
}

export function isSex(value: unknown): value is Sex {
  return typeof value === 'string' && (SEXES as readonly string[]).includes(value)
}

export function isPace(value: unknown): value is Pace {
  return typeof value === 'string' && (PACES as readonly string[]).includes(value)
}

export function isWeightEntry(value: unknown): value is WeightEntry {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Record<string, unknown>
  return (
    isNonEmptyString(item.id) &&
    typeof item.date === 'string' &&
    isValidLocalDate(item.date) &&
    isBodyWeight(item.weightKg) &&
    (item.bodyFatPct === undefined || isBodyFatPct(item.bodyFatPct)) &&
    isIsoTimestamp(item.createdAt)
  )
}

export function isWeightGoal(value: unknown): value is WeightGoal {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Record<string, unknown>
  return (
    isBodyWeight(item.goalKg) &&
    isBodyWeight(item.startKg) &&
    typeof item.startDate === 'string' &&
    isValidLocalDate(item.startDate) &&
    isSex(item.sex) &&
    isBirthYear(item.birthYear) &&
    isHeightCm(item.heightCm) &&
    isPace(item.pace)
  )
}

export function isBodyData(value: unknown): value is BodyData {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Record<string, unknown>
  return (
    Array.isArray(item.weights) &&
    item.weights.every(isWeightEntry) &&
    (item.goal === null || isWeightGoal(item.goal))
  )
}

export function emptyBody(): BodyData {
  return { weights: [], goal: null }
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
