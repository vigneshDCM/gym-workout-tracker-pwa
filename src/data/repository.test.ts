import { describe, expect, it } from 'vitest'
import { STORAGE_KEYS } from './keys'
import { GymRepository } from './repository'
import { seedExercises } from './seed'
import { createMemoryStore, type KeyValueStore } from './storage'

function quotaStore(inner: KeyValueStore): KeyValueStore {
  return {
    getItem: (key) => inner.getItem(key),
    removeItem: (key) => inner.removeItem(key),
    setItem: (key, value) => {
      if (key === STORAGE_KEYS.sets && inner.getItem(STORAGE_KEYS.sets) !== null) {
        throw new DOMException('quota', 'QuotaExceededError')
      }
      inner.setItem(key, value)
    },
  }
}

describe('GymRepository', () => {
  it('seeds exercises when storage is empty', () => {
    const repo = new GymRepository(createMemoryStore())
    const snapshot = repo.getSnapshot()
    expect(snapshot.loadError).toBeNull()
    expect(snapshot.exercises).toHaveLength(seedExercises().length)
    expect(snapshot.sets).toEqual([])
  })

  it('does not overwrite corrupted data', () => {
    const store = createMemoryStore({
      [STORAGE_KEYS.exercises]: '{not json',
      [STORAGE_KEYS.sets]: '[]',
    })
    const repo = new GymRepository(store)
    expect(repo.getSnapshot().loadError?.kind).toBe('corrupt')
    const save = repo.addSet({
      exerciseId: 'seed-bench-press',
      date: '2026-12-30',
      setNumber: 1,
      reps: 8,
      weightKg: 60,
    })
    expect(save.ok).toBe(false)
    expect(store.getItem(STORAGE_KEYS.exercises)).toBe('{not json')
  })

  it('keeps existing sets when a save hits quota', () => {
    const inner = createMemoryStore()
    const seeded = new GymRepository(inner)
    const first = seeded.addSet({
      exerciseId: 'seed-bench-press',
      date: '2026-12-30',
      setNumber: 1,
      reps: 8,
      weightKg: 60,
    })
    expect(first.ok).toBe(true)
    const before = inner.getItem(STORAGE_KEYS.sets)

    const repo = new GymRepository(quotaStore(inner))
    const second = repo.addSet({
      exerciseId: 'seed-bench-press',
      date: '2026-12-30',
      setNumber: 2,
      reps: 8,
      weightKg: 60,
    })
    expect(second.ok).toBe(false)
    if (!second.ok) expect(second.error.kind).toBe('quota')
    expect(inner.getItem(STORAGE_KEYS.sets)).toBe(before)
  })

  it('updates a custom exercise name and muscle group', () => {
    const repo = new GymRepository(createMemoryStore())
    const added = repo.addExercise({ name: 'Cable Fly', muscleGroup: 'chest' })
    expect(added.ok).toBe(true)
    if (!added.ok) return

    const updated = repo.updateExercise(added.value.id, {
      name: 'Cable Crossover Fly',
      muscleGroup: 'shoulders',
    })
    expect(updated.ok).toBe(true)
    if (!updated.ok) return
    expect(updated.value.name).toBe('Cable Crossover Fly')
    expect(updated.value.muscleGroup).toBe('shoulders')
    expect(updated.value.id).toBe(added.value.id)
    expect(repo.getSnapshot().exercises.find((item) => item.id === added.value.id)?.name).toBe(
      'Cable Crossover Fly',
    )
  })

  it('rejects editing a built-in exercise', () => {
    const repo = new GymRepository(createMemoryStore())
    const result = repo.updateExercise('seed-bench-press', {
      name: 'Flat Bench',
      muscleGroup: 'chest',
    })
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.error.message).toBe('Built-in exercises cannot be edited.')
    expect(repo.getSnapshot().exercises.find((item) => item.id === 'seed-bench-press')?.name).toBe(
      'Bench Press',
    )
  })

  it('rejects a custom exercise rename that collides with another name', () => {
    const repo = new GymRepository(createMemoryStore())
    const added = repo.addExercise({ name: 'Cable Fly', muscleGroup: 'chest' })
    expect(added.ok).toBe(true)
    if (!added.ok) return

    const result = repo.updateExercise(added.value.id, {
      name: 'bench press',
      muscleGroup: 'chest',
    })
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.error.message).toBe('An exercise with this name already exists.')
  })
})
