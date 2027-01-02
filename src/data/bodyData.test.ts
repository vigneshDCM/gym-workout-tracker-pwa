import { expect, it } from 'vitest'
import { addDays, localDateString } from '../domain/dates'
import { STORAGE_KEYS } from './keys'
import { GymRepository } from './repository'
import { createMemoryStore } from './storage'
import type { BodyData, WorkoutSet } from './types'

const today = localDateString()
const yesterday = addDays(today, -1)
const profile = { sex: 'female', birthYear: 1990, heightCm: 165, pace: 'steady' } as const

const imported: BodyData = {
  weights: [
    { id: 'w-1', date: yesterday, weightKg: 70, createdAt: '2026-12-28T10:00:00.000Z' },
  ],
  goal: { ...profile, goalKg: 62, startKg: 70, startDate: yesterday },
}

it('loads data saved before the weight tracker existed, and keeps new entries', () => {
  const store = createMemoryStore()
  const repo = new GymRepository(store)
  expect(repo.getSnapshot()).toMatchObject({ body: { weights: [], goal: null }, loadError: null })
  expect(repo.saveWeight({ date: today, weightKg: 70 }).ok).toBe(true)
  expect(repo.saveWeightGoal({ ...profile, goalKg: 62 }).ok).toBe(true)
  expect(new GymRepository(store).getSnapshot().body).toMatchObject({
    weights: [{ weightKg: 70 }],
    goal: { goalKg: 62, startKg: 70, startDate: today },
  })
})

it('holds one weight per date, also when an entry is moved to another date', () => {
  const repo = new GymRepository(createMemoryStore())
  const weights = () => repo.getSnapshot().body.weights
  repo.saveWeight({ date: today, weightKg: 70 })
  repo.saveWeight({ date: today, weightKg: 69.5 })
  expect(weights()).toMatchObject([{ weightKg: 69.5 }])
  const older = repo.saveWeight({ date: yesterday, weightKg: 71 })
  if (!older.ok) throw new Error('not saved')
  repo.saveWeight({ date: today, weightKg: 71 }, older.value.id)
  expect(weights()).toMatchObject([{ id: older.value.id, date: today, weightKg: 71 }])
})

it('rejects future dates and impossible values', () => {
  const repo = new GymRepository(createMemoryStore())
  expect(repo.saveWeight({ date: addDays(today, 1), weightKg: 70 }).ok).toBe(false)
  expect(repo.saveWeight({ date: today, weightKg: Number.NaN }).ok).toBe(false)
  expect(repo.saveWeight({ date: today, weightKg: 70, bodyFatPct: 90 }).ok).toBe(false)
  expect(repo.saveWeightGoal({ ...profile, goalKg: 62 }).ok).toBe(false)
})

it('restarts progress only when the goal weight changes', () => {
  const repo = new GymRepository(createMemoryStore())
  repo.saveWeight({ date: yesterday, weightKg: 70 })
  repo.saveWeightGoal({ ...profile, goalKg: 62 })
  repo.saveWeight({ date: today, weightKg: 69 })
  repo.saveWeightGoal({ ...profile, goalKg: 62, pace: 'fast' })
  expect(repo.getSnapshot().body.goal).toMatchObject({ startKg: 70, pace: 'fast' })
  repo.saveWeightGoal({ ...profile, goalKg: 60 })
  expect(repo.getSnapshot().body.goal).toMatchObject({ startKg: 69 })
})

it('merges without overwriting, and replaces only when the file holds body data', () => {
  const repo = new GymRepository(createMemoryStore())
  const body = () => repo.getSnapshot().body
  repo.saveWeight({ date: yesterday, weightKg: 71 })
  repo.mergeImport([], [], null, imported)
  expect(body()).toMatchObject({ weights: [{ weightKg: 71 }], goal: { goalKg: 62 } })
  repo.replaceImport([], [], null, null)
  expect(body().weights).toMatchObject([{ weightKg: 71 }])
  repo.replaceImport([], [], [], imported)
  expect(body()).toEqual(imported)
})

it('puts body data back when an import cannot save the sets', () => {
  const inner = createMemoryStore()
  let full = false
  const store = {
    ...inner,
    setItem(key: string, value: string) {
      if (full && key === STORAGE_KEYS.sets) throw new DOMException('quota', 'QuotaExceededError')
      inner.setItem(key, value)
    },
  }
  const repo = new GymRepository(store)
  repo.mergeImport([], [], null, imported)
  full = true
  const sets: WorkoutSet[] = []
  expect(repo.replaceImport([], sets, [], { weights: [], goal: null }).ok).toBe(false)
  expect(new GymRepository(inner).getSnapshot().body).toEqual(imported)
})
