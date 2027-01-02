import type { Pace, WeightEntry, WeightGoal } from '../data/types'
import { addDays, calendarDaysBetween } from './dates'

/** Share of body weight lost each week. Gaining uses half, to limit fat gain. */
export const WEEKLY_RATE: Record<Pace, number> = { easy: 0.0025, steady: 0.005, fast: 0.0075 }

const MAX_WEEKLY_KG = 0.9
/** The rest of the weight lost is mostly water and lean tissue. */
const FAT_SHARE_OF_LOSS = 0.75
const MIN_HEALTHY_BMI = 18.5
const ADULT_AGE = 18
/** Lower end of the healthy range for young adults. */
const LOW_BODY_FAT = { male: 8, female: 21 }

const TREND_DAYS = 28
const TREND_MIN_SPAN_DAYS = 14
const TREND_MIN_ENTRIES = 3
/** Slower than this is normal day-to-day change, not a trend. */
const TREND_MIN_KG_PER_WEEK = 0.05

export function sortedWeights(weights: WeightEntry[]): WeightEntry[] {
  return [...weights].sort((a, b) => a.date.localeCompare(b.date))
}

export function latestWeight(weights: WeightEntry[]): WeightEntry | null {
  return sortedWeights(weights).at(-1) ?? null
}

export function bmi(weightKg: number, heightCm: number): number {
  return weightKg / (heightCm / 100) ** 2
}

export function isLossGoal(goal: Pick<WeightGoal, 'goalKg' | 'startKg'>): boolean {
  return goal.goalKg < goal.startKg
}

export function isGoalReached(goal: WeightGoal, currentKg: number): boolean {
  return isLossGoal(goal) ? currentKg <= goal.goalKg : currentKg >= goal.goalKg
}

/** Why a goal cannot be saved, or null when it is fine. */
export function goalProblem(goal: WeightGoal, today: string): string | null {
  if (!(goal.goalKg >= 20 && goal.goalKg <= 400)) return 'Goal weight must be from 20 to 400 kg.'
  if (!(goal.heightCm >= 120 && goal.heightCm <= 230)) return 'Height must be from 120 to 230 cm.'
  const thisYear = Number(today.slice(0, 4))
  if (!Number.isInteger(goal.birthYear) || goal.birthYear < 1900 || goal.birthYear > thisYear) {
    return 'Enter your birth year, for example 1995.'
  }
  if (thisYear - goal.birthYear < ADULT_AGE) return 'Weight goals are for adults aged 18 or over.'
  if (goal.goalKg === goal.startKg) return 'Your goal is the same as your current weight.'
  if (isLossGoal(goal) && bmi(goal.goalKg, goal.heightCm) < MIN_HEALTHY_BMI) {
    const lowest = Math.ceil(MIN_HEALTHY_BMI * (goal.heightCm / 100) ** 2 * 10) / 10
    return `That goal is underweight for your height. Choose ${lowest} kg or more.`
  }
  return null
}

/** Deurenberg et al. 1991, for adults. Typically within about 4 points of a measured value. */
function bodyFatFromBmi(goal: WeightGoal, weightKg: number, year: number): number {
  const sex = goal.sex === 'male' ? 1 : 0
  const pct =
    1.2 * bmi(weightKg, goal.heightCm) + 0.23 * (year - goal.birthYear) - 10.8 * sex - 5.4
  return Math.min(60, Math.max(5, pct))
}

export interface BodyFat {
  pct: number
  fatKg: number
}

/**
 * Starts from the last measured value, or a BMI estimate at the goal's start, then counts
 * weight change since. This keeps weekly figures in step with the plan.
 */
export function currentBodyFat(
  goal: WeightGoal,
  weights: WeightEntry[],
  currentKg: number,
): BodyFat {
  const reading = sortedWeights(weights)
    .filter((entry) => entry.bodyFatPct !== undefined)
    .at(-1)
  const anchorKg = reading?.weightKg ?? goal.startKg
  const anchorPct =
    reading?.bodyFatPct ??
    bodyFatFromBmi(goal, goal.startKg, Number(goal.startDate.slice(0, 4)))
  const fatKg = Math.max(
    0,
    (anchorKg * anchorPct) / 100 + FAT_SHARE_OF_LOSS * (currentKg - anchorKg),
  )
  return { pct: (fatKg / currentKg) * 100, fatKg }
}

export interface PlanWeek {
  week: number
  date: string
  weightKg: number
  /** Only for goals to lose: how much of a gain is fat varies too much to predict. */
  bodyFatPct: number | null
  fatLostKg: number | null
}

/** Each week moves by a share of that week's weight, so loss slows as weight drops. */
export function planWeeks(
  goal: WeightGoal,
  currentKg: number,
  startFatKg: number,
  today: string,
): PlanWeek[] {
  const weeks: PlanWeek[] = []
  if (isGoalReached(goal, currentKg)) return weeks

  const losing = isLossGoal(goal)
  const rate = WEEKLY_RATE[goal.pace] * (losing ? 1 : 0.5)
  let weightKg = currentKg
  let fatKg = startFatKg

  while (weightKg !== goal.goalKg) {
    const fullStep = Math.min(weightKg * rate, MAX_WEEKLY_KG)
    const remaining = Math.abs(goal.goalKg - weightKg)
    const last = remaining <= fullStep
    const step = last ? remaining : fullStep
    const fatLostKg = Math.min(fatKg, step * FAT_SHARE_OF_LOSS)

    weightKg = last ? goal.goalKg : weightKg + (losing ? -step : step)
    fatKg -= fatLostKg
    const days = weeks.length * 7 + (last ? Math.ceil((step / fullStep) * 7) : 7)
    weeks.push({
      week: weeks.length + 1,
      date: addDays(today, days),
      weightKg,
      bodyFatPct: losing ? (fatKg / weightKg) * 100 : null,
      fatLostKg: losing ? fatLostKg : null,
    })
  }
  return weeks
}

export function isLowBodyFat(goal: WeightGoal, pct: number): boolean {
  return pct < LOW_BODY_FAT[goal.sex]
}

/** From 0 to 1, measured from the weight when the goal was set. */
export function goalProgress(goal: WeightGoal, currentKg: number): number {
  const done = (goal.startKg - currentKg) / (goal.startKg - goal.goalKg)
  return Math.min(1, Math.max(0, done))
}

/** Best-fit kg per week over the last 4 weeks, or null when there is too little to go on. */
export function weeklyTrend(weights: WeightEntry[], today: string): number | null {
  const from = addDays(today, -TREND_DAYS)
  const points = sortedWeights(weights)
    .filter((entry) => entry.date >= from && entry.date <= today)
    .map((entry) => ({ x: calendarDaysBetween(from, entry.date) ?? 0, y: entry.weightKg }))
  const first = points[0]
  const last = points.at(-1)
  if (!first || !last || points.length < TREND_MIN_ENTRIES) return null
  if (last.x - first.x < TREND_MIN_SPAN_DAYS) return null

  const meanX = points.reduce((sum, point) => sum + point.x, 0) / points.length
  const meanY = points.reduce((sum, point) => sum + point.y, 0) / points.length
  const covariance = points.reduce((sum, { x, y }) => sum + (x - meanX) * (y - meanY), 0)
  const variance = points.reduce((sum, { x }) => sum + (x - meanX) ** 2, 0)
  return (covariance / variance) * 7
}

/** When the goal is reached at the user's own recent rate, or null if not heading there. */
export function trendGoalDate(
  goal: WeightGoal,
  currentKg: number,
  kgPerWeek: number,
  today: string,
): string | null {
  const towardGoal = isLossGoal(goal) ? -kgPerWeek : kgPerWeek
  if (towardGoal < TREND_MIN_KG_PER_WEEK) return null
  return addDays(today, Math.ceil((Math.abs(goal.goalKg - currentKg) / towardGoal) * 7))
}

export function isLosingTooFast(currentKg: number, kgPerWeek: number): boolean {
  return -kgPerWeek > currentKg * 0.01
}
