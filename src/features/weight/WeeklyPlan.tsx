import type { PlanWeek } from '../../domain/bodyWeight'
import { formatShortDate } from '../../domain/dates'
import { usePageState } from '../../shared/hooks/pageMemory'

const FIRST_WEEKS = 8

export function WeeklyPlan({ weeks }: { weeks: PlanWeek[] }) {
  const [showAll, setShowAll] = usePageState('all-weeks', false)
  const shown = showAll ? weeks : weeks.slice(0, FIRST_WEEKS)
  const hasBodyFat = weeks[0]?.bodyFatPct !== null

  return (
    <section className="mt-4 rounded-3xl bg-zinc-900 p-4">
      <h2 className="font-medium">Week by week</h2>
      {hasBodyFat ? (
        <p className="mt-1 text-sm text-zinc-400">Estimates. Fat lost is for that week alone.</p>
      ) : null}
      <table className="mt-3 w-full text-right text-sm tabular-nums">
        <thead className="text-zinc-400">
          <tr>
            <th scope="col" className="pb-2 text-left font-normal">
              By
            </th>
            <th scope="col" className="pb-2 font-normal">
              Weight
            </th>
            {hasBodyFat ? (
              <>
                <th scope="col" className="pb-2 font-normal">
                  Body fat
                </th>
                <th scope="col" className="pb-2 font-normal">
                  Fat lost
                </th>
              </>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {shown.map((week) => (
            <tr key={week.week} className="border-t border-zinc-800">
              <th scope="row" className="py-2 text-left font-normal text-zinc-300">
                {formatShortDate(week.date)}
              </th>
              <td className="py-2 font-medium">{week.weightKg.toFixed(1)} kg</td>
              {week.bodyFatPct !== null && week.fatLostKg !== null ? (
                <>
                  <td className="py-2">{week.bodyFatPct.toFixed(1)}%</td>
                  <td className="py-2">{week.fatLostKg.toFixed(2)} kg</td>
                </>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
      {weeks.length > FIRST_WEEKS ? (
        <button
          type="button"
          onClick={() => setShowAll(!showAll)}
          className="mt-3 flex h-11 w-full items-center justify-center rounded-2xl bg-zinc-800 font-medium"
        >
          {showAll ? 'Show fewer' : `Show all ${weeks.length} weeks`}
        </button>
      ) : null}
    </section>
  )
}
