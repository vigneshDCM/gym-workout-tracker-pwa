import { createContext, useContext } from 'react'
import type { ActivityInput } from '../../data/repository'
import type {
  Exercise,
  GymMeta,
  Muscle,
  MuscleGroup,
  RestActivity,
  Result,
  StorageError,
  WorkoutSet,
} from '../../data/types'

export interface GymContextValue {
  exercises: Exercise[]
  sets: WorkoutSet[]
  activities: RestActivity[]
  meta: GymMeta
  loadError: StorageError | null
  saveError: string | null
  clearSaveError: () => void
  addExercise: (name: string, muscleGroup: MuscleGroup, muscles: Muscle[]) => Result<Exercise>
  updateExercise: (
    id: string,
    name: string,
    muscleGroup: MuscleGroup,
    muscles: Muscle[],
  ) => Result<Exercise>
  moveToBuiltIn: (customId: string, builtInId: string) => Result<Exercise>
  addSet: (input: {
    exerciseId: string
    date: string
    setNumber: number
    reps: number
    weightKg: number
  }) => Result<WorkoutSet>
  updateSet: (id: string, patch: { reps?: number; weightKg?: number }) => Result<WorkoutSet>
  deleteSet: (id: string) => Result<WorkoutSet>
  restoreSet: (set: WorkoutSet) => Result<WorkoutSet>
  replaceAll: (exercises: Exercise[], sets: WorkoutSet[]) => Result<unknown>
  addActivity: (input: ActivityInput) => Result<RestActivity>
  updateActivity: (id: string, input: ActivityInput) => Result<RestActivity>
  deleteActivity: (id: string) => Result<RestActivity>
  mergeImport: (
    exercises: Exercise[],
    sets: WorkoutSet[],
    activities: RestActivity[] | null,
  ) => Result<unknown>
  replaceImport: (
    exercises: Exercise[],
    sets: WorkoutSet[],
    activities: RestActivity[] | null,
  ) => Result<unknown>
  markExported: () => Result<GymMeta>
  dismissInstallHint: () => Result<GymMeta>
}

export const GymContext = createContext<GymContextValue | null>(null)

export function useGym(): GymContextValue {
  const value = useContext(GymContext)
  if (!value) throw new Error('useGym must be used within GymProvider')
  return value
}
