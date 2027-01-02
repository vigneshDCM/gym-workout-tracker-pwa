import { describe, expect, it } from 'vitest'
import type { BodyData, Exercise, RestActivity, WorkoutSet } from '../../data/types'
import { exportSetsToCsv } from './exportCsv'
import { parseGymCsv } from './importCsv'
import { sanitizeCsvCell } from './sanitizeCsv'

const exercises: Exercise[] = [
  {
    id: 'ex-1',
    name: 'Bench, Press "Heavy"',
    muscleGroup: 'chest',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
]

const sets: WorkoutSet[] = [
  {
    id: 'set-1',
    exerciseId: 'ex-1',
    date: '2026-12-28',
    setNumber: 1,
    reps: 8,
    weightKg: 60,
    createdAt: '2026-12-28T10:00:00.000Z',
  },
  {
    id: 'set-2',
    exerciseId: 'ex-1',
    date: '2026-12-28',
    setNumber: 2,
    reps: 6,
    weightKg: 62.5,
    createdAt: '2026-12-28T10:05:00.000Z',
  },
]

describe('CSV round-trip', () => {
  it('exports and reimports sets, including commas and quotes in names', () => {
    const csv = exportSetsToCsv(exercises, sets)
    expect(csv.split('\n')[0]).toBe(
      'set_id,date,exercise,muscle_group,set_number,reps,weight_kg,created_at,muscles,type,minutes,distance_km,stretches,body_fat_pct,start_weight_kg,sex,birth_year,height_cm,pace',
    )

    const parsed = parseGymCsv(csv, [])
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.preview.rowCount).toBe(2)
    expect(parsed.preview.sets[0]?.exerciseName).toBe('Bench, Press "Heavy"')
    expect(parsed.preview.sets.map((item) => item.set.reps)).toEqual([8, 6])
    expect(parsed.preview.sets[1]?.set.weightKg).toBe(62.5)
  })

  it('matches existing exercises case-insensitively', () => {
    const csv = exportSetsToCsv(exercises, sets).replace('Bench, Press "Heavy"', 'bench, press "heavy"')
    const parsed = parseGymCsv(csv, exercises)
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.preview.exercises).toHaveLength(0)
    expect(parsed.preview.sets[0]?.set.exerciseId).toBe('ex-1')
  })

  it('reports row numbers and writes nothing when validation fails', () => {
    const csv = [
      'set_id,date,exercise,muscle_group,set_number,reps,weight_kg,created_at',
      'set-1,2026-12-28,Squat,legs,1,5,100,2026-12-28T10:00:00.000Z',
      'set-2,not-a-date,Squat,legs,2,5,100,2026-12-28T10:00:00.000Z',
    ].join('\n')
    const parsed = parseGymCsv(csv, [])
    expect(parsed.ok).toBe(false)
    if (parsed.ok) return
    expect(parsed.errors.some((error) => error.row === 3)).toBe(true)
  })

  it('prefixes spreadsheet formula cells on export', () => {
    expect(sanitizeCsvCell('=1+1')).toBe("'=1+1")
    expect(sanitizeCsvCell('+cmd')).toBe("'+cmd")
    const csv = exportSetsToCsv(
      [{ ...exercises[0]!, name: '=Hack' }],
      sets,
    )
    expect(csv).toContain("'=Hack")
  })

  it('keeps picked muscles, and rejects unknown ones', () => {
    const csv = exportSetsToCsv([{ ...exercises[0]!, muscles: ['upper-chest', 'triceps'] }], sets)
    const parsed = parseGymCsv(csv, [])
    expect(parsed.ok && parsed.preview.exercises[0]?.muscles).toEqual(['upper-chest', 'triceps'])
    expect(parseGymCsv(csv.replaceAll('triceps', 'wings'), []).ok).toBe(false)
  })

  it('imports files exported before the muscles column existed', () => {
    const csv = [
      'set_id,date,exercise,muscle_group,set_number,reps,weight_kg,created_at',
      'set-1,2026-12-28,Hip Thrust,legs,1,5,100,2026-12-28T10:00:00.000Z',
    ].join('\n')
    const parsed = parseGymCsv(csv, [])
    expect(parsed.ok).toBe(true)
    if (!parsed.ok) return
    expect(parsed.preview.exercises[0]?.muscles).toBeUndefined()
    expect(parsed.preview.activities).toBeNull()
  })

  it('keeps body weights and the goal, and rejects bad rows', () => {
    const body: BodyData = {
      weights: [
        { id: 'w-1', date: '2026-12-20', weightKg: 82.4, createdAt: '2026-12-20T06:00:00.000Z' },
        {
          id: 'w-2',
          date: '2026-12-27',
          weightKg: 81.9,
          bodyFatPct: 24.5,
          createdAt: '2026-12-27T06:00:00.000Z',
        },
      ],
      goal: {
        goalKg: 75,
        startKg: 82.4,
        startDate: '2026-12-20',
        sex: 'male',
        birthYear: 1992,
        heightCm: 175,
        pace: 'steady',
      },
    }
    const csv = exportSetsToCsv(exercises, sets, [], body)
    const parsed = parseGymCsv(csv, [])
    expect(parsed.ok && parsed.preview.body).toEqual(body)
    expect(parsed.ok && parsed.preview.rowCount).toBe(2)

    expect(parseGymCsv(csv.replace('24.5', '95'), []).ok).toBe(false)
    expect(parseGymCsv(csv.replace('steady', 'crash'), []).ok).toBe(false)
    expect(parseGymCsv(csv.replace('2026-12-27,Body', '2026-12-20,Body'), []).ok).toBe(false)

    const older = parseGymCsv(csv.replace(',body_fat_pct', ',other'), [])
    expect(older.ok && older.preview.body).toBeNull()
  })

  it('keeps walks and stretching apart from sets, and rejects bad rows', () => {
    const activities: RestActivity[] = [
      {
        id: 'walk-1',
        kind: 'walk',
        date: '2026-12-29',
        minutes: 30,
        distanceKm: 2.5,
        createdAt: '2026-12-29T10:00:00.000Z',
      },
      {
        id: 'stretch-1',
        kind: 'stretch',
        date: '2026-12-29',
        minutes: 10,
        stretches: ['calves', 'hip-flexors'],
        createdAt: '2026-12-29T11:00:00.000Z',
      },
    ]
    const csv = exportSetsToCsv(exercises, sets, activities)
    const parsed = parseGymCsv(csv, [])
    expect(parsed.ok && parsed.preview.activities).toEqual(activities)
    expect(parsed.ok && parsed.preview.rowCount).toBe(2)
    expect(parsed.ok && parsed.preview.exercises).toHaveLength(1)

    expect(parseGymCsv(csv.replace('hip-flexors', 'wings'), []).ok).toBe(false)
    expect(parseGymCsv(csv.replace(',walk,30,', ',walk,0,'), []).ok).toBe(false)
    expect(parseGymCsv(csv.replace(',walk,30,', ',swim,30,'), []).ok).toBe(false)
  })
})
