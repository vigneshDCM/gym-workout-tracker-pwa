import { Link } from 'react-router-dom'
import type { WeightGoal } from '../../data/types'
import {
  goalProgress,
  isLosingTooFast,
  isLossGoal,
  isLowBodyFat,
  trendGoalDate,
  type BodyFat,
  type PlanWeek,
} from '../../domain/bodyWeight'
import { formatShortDate } from '../../domain/dates'
import { formatKg } from '../../shared/lib/format'

interface GoalSummaryProps {
  goal: WeightGoal
  currentKg: number
  bodyFat: BodyFat
  weeks: PlanWeek[]
  trend: number | null
  today: string
}

export function GoalSummary({
  goal,
  currentKg,
  bodyFat,
  weeks,
  trend,
  today,
}: GoalSummaryProps) {
  const progress = Math.round(goalProgress(goal, currentKg) * 100)
  const last = weeks.at(-1)
  const losing = isLossGoal(goal)
  const fatToLose = weeks.reduce((sum, week) => sum + (week.fatLostKg ?? 0), 0)

  return (
    <section className="mt-4 rounded-3xl bg-zinc-900 p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-medium">Goal: {formatKg(goal.goalKg)}</h2>
        <Link
          to="/weight/goal"
          className="flex h-11 items-center rounded-full bg-zinc-800 px-4 text-sm font-medium text-lime-300"
        >
          Edit goal
        </Link>
      </div>

      {last ? (
        <>
          <p className="mt-3 text-2xl font-semibold">{formatShortDate(last.date)}</p>
          <p className="text-sm text-zinc-400">
            Expected goal date, about {weeks.length} {weeks.length === 1 ? 'week' : 'weeks'} away
          </p>
        </>
      ) : (
        <p className="mt-3 text-lg font-semibold text-lime-300">
          Goal reached. Edit it to set a new one.
        </p>
      )}

      <div
        role="progressbar"
        aria-label="Progress to goal"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-4 h-2 overflow-hidden rounded-full bg-lime-400/20"
      >
        <div className="h-full rounded-full bg-lime-400" style={{ width: `${progress}%` }} />
      </div>
      <p className="mt-2 text-sm text-zinc-400">
        {progress}% of the way from {formatKg(goal.startKg)}
      </p>

      {losing ? (
        <dl className="mt-4 grid grid-cols-3 gap-2">
          <Figure label="Body fat now (est.)" value={`${bodyFat.pct.toFixed(1)}%`} />
          {last && last.bodyFatPct !== null ? (
            <>
              <Figure label="At goal (est.)" value={`${last.bodyFatPct.toFixed(1)}%`} />
              <Figure label="Fat to lose (est.)" value={formatKg(fatToLose)} />
            </>
          ) : null}
        </dl>
      ) : null}

      {last ? (
        <TrendNote goal={goal} currentKg={currentKg} trend={trend} today={today} />
      ) : null}
      {last && last.bodyFatPct !== null && isLowBodyFat(goal, last.bodyFatPct) ? (
        <p className="mt-3 text-sm text-amber-200">
          This goal may leave you with less body fat than is healthy. Consider a higher goal
          weight.
        </p>
      ) : null}
    </section>
  )
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col justify-between rounded-2xl bg-zinc-950 p-3">
      <dt className="text-xs text-zinc-400">{label}</dt>
      <dd className="mt-1 text-lg font-semibold">{value}</dd>
    </div>
  )
}

type TrendNoteProps = Pick<GoalSummaryProps, 'goal' | 'currentKg' | 'trend' | 'today'>

function TrendNote({ goal, currentKg, trend, today }: TrendNoteProps) {
  if (trend === null) {
    return (
      <p className="mt-4 text-sm text-zinc-400">
        Log your weight at least 3 times over 2 weeks to also see a date based on your own
        progress.
      </p>
    )
  }

  const date = trendGoalDate(goal, currentKg, trend, today)
  const rate = `${trend > 0 ? '+' : '−'}${Math.abs(trend).toFixed(2)} kg a week`
  return (
    <div className="mt-4 text-sm text-zinc-300">
      <p>
        Your last 4 weeks: {rate}.{' '}
        {date
          ? `At this rate you reach your goal around ${formatShortDate(date)}.`
          : 'You are not moving toward your goal yet.'}
      </p>
      {isLosingTooFast(currentKg, trend) ? (
        <p className="mt-2 text-amber-200">
          You are losing more than 1% of your weight a week. Slowing down helps you keep muscle.
        </p>
      ) : null}
    </div>
  )
}
