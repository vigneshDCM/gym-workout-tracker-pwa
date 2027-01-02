import { describe, expect, it } from 'vitest'
import type { WeightEntry, WeightGoal } from '../data/types'
import {
  currentBodyFat,
  goalProblem,
  goalProgress,
  planWeeks,
  trendGoalDate,
  weeklyTrend,
} from './bodyWeight'

const today = '2027-01-02'

const goal: WeightGoal = {
  goalKg: 75,
  startKg: 80,
  startDate: today,
  sex: 'male',
  birthYear: 1997,
  heightCm: 175,
  pace: 'steady',
}

function entry(date: string, weightKg: number, bodyFatPct?: number): WeightEntry {
  return { id: date, date, weightKg, bodyFatPct, createdAt: `${date}T06:00:00.000Z` }
}

describe('planWeeks', () => {
  it('ends on the goal, and loses less as weight drops', () => {
    const weeks = planWeeks(goal, 80, 20, today)
    expect(weeks[0]).toMatchObject({ week: 1, date: '2027-01-09', weightKg: 79.6 })
    expect(weeks[0]?.fatLostKg).toBeCloseTo(0.3)
    expect(weeks[0]?.bodyFatPct).toBeCloseTo((19.7 / 79.6) * 100)
    expect(weeks).toHaveLength(13)
    expect(weeks.at(-1)?.weightKg).toBe(75)
    const fatLost = weeks.reduce((sum, week) => sum + (week.fatLostKg ?? 0), 0)
    expect(fatLost).toBeCloseTo(5 * 0.75)
    expect(79.6 - weeks[1]!.weightKg).toBeLessThan(0.4)
  })

  it('never plans more than 0.9 kg a week', () => {
    const weeks = planWeeks({ ...goal, startKg: 200, pace: 'fast' }, 200, 90, today)
    expect(weeks[0]?.weightKg).toBeCloseTo(199.1)
  })

  it('plans a slower gain, without body fat figures', () => {
    const weeks = planWeeks({ ...goal, goalKg: 82 }, 80, 20, today)
    expect(weeks[0]).toMatchObject({ weightKg: 80.2, bodyFatPct: null, fatLostKg: null })
    expect(weeks.at(-1)?.weightKg).toBe(82)
  })

  it('is empty once the goal is reached or passed', () => {
    expect(planWeeks(goal, 75, 15, today)).toEqual([])
    expect(planWeeks(goal, 74, 15, today)).toEqual([])
  })
})

describe('currentBodyFat', () => {
  it('estimates from BMI, age and sex when nothing was measured', () => {
    const result = currentBodyFat(goal, [entry(today, 80)], 80)
    // 1.2 × 26.12 + 0.23 × 30 − 10.8 − 5.4
    expect(result.pct).toBeCloseTo(22.05, 1)
  })

  it('carries the last measured value forward to the current weight', () => {
    const weights = [entry('2026-12-01', 82, 25), entry(today, 80)]
    const result = currentBodyFat(goal, weights, 80)
    expect(result.fatKg).toBeCloseTo(20.5 - 1.5)
  })
})

describe('goalProblem', () => {
  it('accepts a healthy goal', () => {
    expect(goalProblem(goal, today)).toBeNull()
  })

  it.each([
    [{ goalKg: 50 }, /underweight.*56.7 kg/],
    [{ goalKg: 80 }, /same as/],
    [{ goalKg: Number.NaN }, /Goal weight/],
    [{ heightCm: 1.75 }, /Height/],
    [{ birthYear: 30 }, /birth year/],
    [{ birthYear: 2012 }, /adults/],
  ])('rejects %o', (patch, message) => {
    expect(goalProblem({ ...goal, ...patch }, today)).toMatch(message)
  })

  it('lets an underweight user set a goal to gain', () => {
    expect(goalProblem({ ...goal, startKg: 50, goalKg: 55 }, today)).toBeNull()
  })
})

describe('weeklyTrend', () => {
  it('needs 3 entries over 2 weeks', () => {
    expect(weeklyTrend([entry('2026-12-12', 81), entry(today, 80)], today)).toBeNull()
    const close = [entry('2026-12-31', 81), entry('2027-01-01', 80.5), entry(today, 80)]
    expect(weeklyTrend(close, today)).toBeNull()
  })

  it('gives the recent rate and the date it leads to', () => {
    const weights = [
      entry('2026-10-01', 95),
      entry('2026-12-19', 81),
      entry('2026-12-26', 80.5),
      entry(today, 80),
    ]
    const trend = weeklyTrend(weights, today)
    expect(trend).toBeCloseTo(-0.5)
    expect(trendGoalDate(goal, 80, -0.5, today)).toBe('2027-03-13')
    expect(trendGoalDate(goal, 80, 0.3, today)).toBeNull()
  })
})

it('measures progress from the starting weight', () => {
  expect(goalProgress(goal, 79)).toBeCloseTo(0.2)
  expect(goalProgress(goal, 81)).toBe(0)
  expect(goalProgress(goal, 74)).toBe(1)
})
