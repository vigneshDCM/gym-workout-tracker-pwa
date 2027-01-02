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

  it('has unique built-in ids and names', () => {
    const seeds = seedExercises()
    expect(new Set(seeds.map((item) => item.id)).size).toBe(seeds.length)
    expect(new Set(seeds.map((item) => item.name.toLowerCase())).size).toBe(seeds.length)
  })

  it('adds new built-in exercises to saved data without duplicating custom ones', () => {
    const custom = { id: 'mine', name: 'goblet squat', muscleGroup: 'legs', createdAt: '2026-12-01' }
    const bench = seedExercises().find((item) => item.id === 'seed-bench-press')
    const set = {
      id: 'set-1',
      exerciseId: 'mine',
      date: '2026-12-30',
      setNumber: 1,
      reps: 8,
      weightKg: 20,
      createdAt: '2026-12-30',
    }
    const store = createMemoryStore({
      [STORAGE_KEYS.exercises]: JSON.stringify([bench, custom]),
      [STORAGE_KEYS.sets]: JSON.stringify([set]),
    })
    const { exercises, sets, loadError } = new GymRepository(store).getSnapshot()
    expect(loadError).toBeNull()
    expect(exercises.slice(0, 2)).toEqual([bench, custom])
    expect(exercises.filter((item) => item.name.toLowerCase() === 'goblet squat')).toEqual([custom])
    expect(exercises).toHaveLength(seedExercises().length)
    expect(sets).toEqual([set])
    expect(new GymRepository(store).getSnapshot().exercises).toEqual(exercises)
  })

  it('keeps saved exercises usable when new built-ins cannot be saved', () => {
    const saved = seedExercises().slice(0, 3)
    const inner = createMemoryStore({ [STORAGE_KEYS.exercises]: JSON.stringify(saved) })
    const repo = new GymRepository({
      getItem: (key) => inner.getItem(key),
      removeItem: (key) => inner.removeItem(key),
      setItem: (key, value) => {
        if (key === STORAGE_KEYS.exercises) throw new DOMException('quota', 'QuotaExceededError')
        inner.setItem(key, value)
      },
    })
    expect(repo.getSnapshot().loadError).toBeNull()
    expect(repo.getSnapshot().exercises).toEqual(saved)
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

  describe('moveToBuiltIn', () => {
    const custom = { id: 'mine', name: 'goblet squat', muscleGroup: 'legs', createdAt: '2026-12-01' }
    const makeSet = (id: string, exerciseId: string, date: string, setNumber: number, time: string) => ({
      id,
      exerciseId,
      date,
      setNumber,
      reps: 8,
      weightKg: 20,
      createdAt: `${date}T${time}:00.000Z`,
    })
    const makeStore = (exercises: unknown[], sets: unknown[]) =>
      createMemoryStore({
        [STORAGE_KEYS.exercises]: JSON.stringify(exercises),
        [STORAGE_KEYS.sets]: JSON.stringify(sets),
      })

    it('moves sets to a built-in hidden by the same name, and survives a reload', () => {
      const store = makeStore([custom], [makeSet('a', 'mine', '2026-12-30', 1, '10:00')])
      const repo = new GymRepository(store)
      expect(repo.getSnapshot().exercises.some((e) => e.id === 'seed-goblet-squat')).toBe(false)

      expect(repo.moveToBuiltIn('mine', 'seed-goblet-squat').ok).toBe(true)
      const { exercises, sets } = new GymRepository(store).getSnapshot()
      expect(exercises.some((e) => e.id === 'mine')).toBe(false)
      expect(exercises.filter((e) => e.id === 'seed-goblet-squat')).toHaveLength(1)
      expect(exercises).toHaveLength(seedExercises().length)
      expect(sets).toEqual([makeSet('a', 'seed-goblet-squat', '2026-12-30', 1, '10:00')])
    })

    it('renumbers sets only on days when both were logged', () => {
      const repo = new GymRepository(
        makeStore(
          [custom],
          [
            makeSet('a', 'mine', '2026-12-30', 1, '10:00'),
            makeSet('b', 'seed-squat', '2026-12-30', 1, '09:00'),
            makeSet('c', 'mine', '2026-12-29', 3, '10:00'),
            makeSet('d', 'seed-bench-press', '2026-12-30', 1, '08:00'),
          ],
        ),
      )
      expect(repo.moveToBuiltIn('mine', 'seed-squat').ok).toBe(true)
      expect(
        repo.getSnapshot().sets.map((s) => [s.id, s.exerciseId, s.setNumber]),
      ).toEqual([
        ['a', 'seed-squat', 2],
        ['b', 'seed-squat', 1],
        ['c', 'seed-squat', 3],
        ['d', 'seed-bench-press', 1],
      ])
    })

    it('refuses built-in sources, custom targets and names held by another custom exercise', () => {
      const other = { ...custom, id: 'other', name: 'My Squat' }
      const repo = new GymRepository(makeStore([custom, other], []))
      expect(repo.moveToBuiltIn('seed-squat', 'seed-bench-press').ok).toBe(false)
      expect(repo.moveToBuiltIn('mine', 'other').ok).toBe(false)
      expect(repo.moveToBuiltIn('other', 'seed-goblet-squat').ok).toBe(false)
    })

    it('changes nothing when the sets cannot be saved', () => {
      const inner = makeStore([custom], [makeSet('a', 'mine', '2026-12-30', 1, '10:00')])
      const repo = new GymRepository(quotaStore(inner))
      const before = repo.getSnapshot()
      const saved = inner.getItem(STORAGE_KEYS.exercises)
      expect(repo.moveToBuiltIn('mine', 'seed-goblet-squat').ok).toBe(false)
      expect(repo.getSnapshot()).toBe(before)
      expect(inner.getItem(STORAGE_KEYS.exercises)).toBe(saved)
    })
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
