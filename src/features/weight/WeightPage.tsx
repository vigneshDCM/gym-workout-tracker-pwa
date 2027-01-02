import { Link } from 'react-router-dom'
import {
  currentBodyFat,
  isLossGoal,
  planWeeks,
  sortedWeights,
  weeklyTrend,
} from '../../domain/bodyWeight'
import { addDays, formatDisplayDate, localDateString } from '../../domain/dates'
import { useGym } from '../../shared/hooks/gymContext'
import { usePageState } from '../../shared/hooks/pageMemory'
import { formatKg } from '../../shared/lib/format'
import { GoalSummary } from './GoalSummary'
import { WeeklyPlan } from './WeeklyPlan'
import { WeightChart } from './WeightChart'

const CHART_DAYS = 180
const FIRST_ENTRIES = 7

export function WeightPage() {
  const { body } = useGym()
  const [showAll, setShowAll] = usePageState('all-entries', false)
  const today = localDateString()
  const entries = sortedWeights(body.weights)
  const latest = entries.at(-1)
  const { goal } = body

  const header = (
    <>
      <h1 className="text-2xl font-semibold">Weight</h1>
      <Link
        to="/weight/log"
        className="mt-4 flex h-14 items-center justify-center rounded-2xl bg-lime-400 text-lg font-semibold text-zinc-950"
      >
        Log weight
      </Link>
    </>
  )

  if (!latest) {
    return (
      <div className="px-3 pt-4 pb-6">
        {header}
        <p className="mt-6 rounded-3xl bg-zinc-900 px-4 py-6 text-zinc-400">
          Log your weight, then set a goal to see when you can reach it and how much body fat you
          can lose each week.
        </p>
      </div>
    )
  }

  const currentKg = latest.weightKg
  const bodyFat = goal ? currentBodyFat(goal, entries, currentKg) : null
  const weeks = goal && bodyFat ? planWeeks(goal, currentKg, bodyFat.fatKg, today) : []
  const chartFrom = addDays(today, -CHART_DAYS)
  const recent = entries.filter((entry) => entry.date >= chartFrom)
  const logged = recent.length > 0 ? recent : [latest]
  const newestFirst = [...entries].reverse()

  return (
    <div className="px-3 pt-4 pb-6">
      {header}

      <section className="mt-4 rounded-3xl bg-zinc-900 p-4">
        <h2 className="text-sm text-zinc-400">Latest weight</h2>
        <p className="mt-1 text-3xl font-semibold">{formatKg(currentKg)}</p>
        <p className="text-sm text-zinc-400">{formatDisplayDate(latest.date)}</p>
        {goal ? null : (
          <Link
            to="/weight/goal"
            className="mt-4 flex h-12 items-center justify-center rounded-2xl bg-zinc-800 font-medium text-lime-300"
          >
            Set a goal weight
          </Link>
        )}
      </section>

      {goal && bodyFat ? (
        <GoalSummary
          goal={goal}
          currentKg={currentKg}
          bodyFat={bodyFat}
          weeks={weeks}
          trend={weeklyTrend(entries, today)}
          today={today}
        />
      ) : null}

      {logged.length + weeks.length > 1 ? (
        <section className="mt-4 rounded-3xl bg-zinc-900 p-4">
          <h2 className="mb-2 font-medium">Weight over time</h2>
          <WeightChart
            logged={logged}
            forecast={weeks.length > 0 ? [latest, ...weeks] : []}
            goalKg={goal?.goalKg ?? null}
          />
        </section>
      ) : null}

      {weeks.length > 0 ? <WeeklyPlan weeks={weeks} /> : null}

      {goal ? (
        <p className="mt-3 px-4 text-sm text-zinc-400">
          {isLossGoal(goal)
            ? 'These are estimates, not medical advice. About three quarters of weight lost is counted as fat; lifting and enough protein can raise that.'
            : 'These are estimates, not medical advice.'}
        </p>
      ) : null}

      <section className="mt-4 rounded-3xl bg-zinc-900 p-4">
        <h2 className="font-medium">Entries</h2>
        <ul className="mt-2 divide-y divide-zinc-800">
          {(showAll ? newestFirst : newestFirst.slice(0, FIRST_ENTRIES)).map((entry) => (
            <li key={entry.id}>
              <Link
                to={`/weight/log/${entry.id}`}
                className="flex min-h-12 items-center justify-between gap-3"
              >
                <span className="text-sm text-zinc-400">{formatDisplayDate(entry.date)}</span>
                <span className="font-medium">
                  {formatKg(entry.weightKg)}
                  {entry.bodyFatPct === undefined ? '' : ` · ${entry.bodyFatPct}% fat`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {entries.length > FIRST_ENTRIES ? (
          <button
            type="button"
            onClick={() => setShowAll(!showAll)}
            className="mt-3 flex h-11 w-full items-center justify-center rounded-2xl bg-zinc-800 font-medium"
          >
            {showAll ? 'Show fewer' : `Show all ${entries.length} entries`}
          </button>
        ) : null}
      </section>
    </div>
  )
}
