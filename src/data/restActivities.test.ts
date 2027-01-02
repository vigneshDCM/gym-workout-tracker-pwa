import { expect, it } from 'vitest'
import { weeklyActivityTotals } from '../domain/restActivities'
import { STORAGE_KEYS } from './keys'
import { GymRepository } from './repository'
import { createMemoryStore } from './storage'
import type { RestActivity, WorkoutSet } from './types'

const walk: RestActivity = {
  id: 'walk-1',
  kind: 'walk',
  date: '2026-12-28',
  minutes: 30,
  distanceKm: 2.1,
  createdAt: '2026-12-28T10:00:00.000Z',
}

const set: WorkoutSet = {
  id: 'set-1',
  exerciseId: 'seed-bench-press',
  date: '2026-12-28',
  setNumber: 1,
  reps: 8,
  weightKg: 40,
  createdAt: '2026-12-28T10:00:00.000Z',
}

it('loads data saved before activities existed, and keeps new ones after a reload', () => {
  const store = createMemoryStore()
  const repo = new GymRepository(store)
  store.removeItem(STORAGE_KEYS.activities)
  expect(new GymRepository(store).getSnapshot()).toMatchObject({ activities: [], loadError: null })

  const added = repo.addActivity({ kind: 'stretch', date: '2026-12-28', minutes: 10 })
  expect(added.ok).toBe(true)
  const { activities, loadError } = new GymRepository(store).getSnapshot()
  expect(loadError).toBeNull()
  expect(activities).toMatchObject([{ kind: 'stretch', minutes: 10 }])
})

it('merges by id, and replaces only when the file holds activities', () => {
  const repo = new GymRepository(createMemoryStore())
  const activities = () => repo.getSnapshot().activities
  repo.mergeImport([], [], [walk])
  repo.mergeImport([], [], [walk, { ...walk, id: 'walk-2' }])
  expect(activities().map((item) => item.id)).toEqual(['walk-1', 'walk-2'])
  repo.replaceImport([], [], null)
  expect(activities()).toHaveLength(2)
  repo.replaceImport([], [], [])
  expect(activities()).toEqual([])
})

it('puts activities back when an import cannot save the sets', () => {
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
  repo.mergeImport([], [], [walk])
  full = true
  expect(repo.replaceImport([], [set], []).ok).toBe(false)
  expect(repo.getSnapshot().activities).toEqual([walk])
  expect(new GymRepository(inner).getSnapshot().activities).toEqual([walk])
})

it('totals one week of walking and stretching', () => {
  const totals = weeklyActivityTotals(
    [
      walk,
      { ...walk, id: 'b', date: '2027-01-03', distanceKm: 0.2 },
      { ...walk, id: 'c', date: '2027-01-04' },
      { ...walk, id: 'd', kind: 'stretch', minutes: 15, distanceKm: undefined },
    ],
    { start: '2026-12-28', end: '2027-01-03' },
  )
  expect(totals).toEqual({ walkMinutes: 60, walkKm: 2.3, stretchMinutes: 15 })
})
