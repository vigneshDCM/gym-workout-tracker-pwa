import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { getGymRepository } from '../../data/repository'
import type { Result } from '../../data/types'
import { GymContext, type GymContextValue } from './gymContext'

export function GymProvider({ children }: { children: ReactNode }) {
  const repo = getGymRepository()
  const [snapshot, setSnapshot] = useState(() => repo.getSnapshot())
  const [saveError, setSaveError] = useState<string | null>(
    snapshot.loadError?.message ?? null,
  )

  const refresh = useCallback(() => {
    setSnapshot({ ...repo.getSnapshot() })
  }, [repo])

  const capture = useCallback(
    <T,>(result: Result<T>): Result<T> => {
      if (!result.ok) {
        setSaveError(result.error.message)
        return result
      }
      setSaveError(null)
      refresh()
      return result
    },
    [refresh],
  )

  const value = useMemo<GymContextValue>(
    () => ({
      exercises: snapshot.exercises,
      sets: snapshot.sets,
      meta: snapshot.meta,
      loadError: snapshot.loadError,
      saveError,
      clearSaveError: () => setSaveError(null),
      addExercise: (name, muscleGroup, muscles) =>
        capture(repo.addExercise({ name, muscleGroup, muscles })),
      updateExercise: (id, name, muscleGroup, muscles) =>
        capture(repo.updateExercise(id, { name, muscleGroup, muscles })),
      moveToBuiltIn: (customId, builtInId) => capture(repo.moveToBuiltIn(customId, builtInId)),
      addSet: (input) => capture(repo.addSet(input)),
      updateSet: (id, patch) => capture(repo.updateSet(id, patch)),
      deleteSet: (id) => capture(repo.deleteSet(id)),
      restoreSet: (set) => capture(repo.restoreSet(set)),
      replaceAll: (exercises, sets) => capture(repo.replaceAll(exercises, sets)),
      mergeImport: (exercises, sets) => capture(repo.mergeImport(exercises, sets)),
      replaceImport: (exercises, sets) => capture(repo.replaceImport(exercises, sets)),
      markExported: () => capture(repo.markExported()),
      dismissInstallHint: () => capture(repo.dismissInstallHint()),
    }),
    [capture, repo, saveError, snapshot],
  )

  return <GymContext.Provider value={value}>{children}</GymContext.Provider>
}
