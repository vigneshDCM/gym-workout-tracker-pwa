import { useMemo } from 'react'
import {
  attendanceStats,
  formatMonthTitle,
  monthGrid,
  shiftMonth,
} from '../../domain/attendance'
import { usePageState } from '../../shared/hooks/pageMemory'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const

interface AttendanceCalendarProps {
  attended: string[]
  /** Days with a walk or stretching, marked with a dot and not counted as attendance. */
  restDates: string[]
  today: string
  selectedDate: string
  onSelectDate: (date: string) => void
}

export function AttendanceCalendar({
  attended,
  restDates,
  today,
  selectedDate,
  onSelectDate,
}: AttendanceCalendarProps) {
  const [year, setYear] = usePageState('year', () => Number(today.slice(0, 4)))
  const [monthIndex, setMonthIndex] = usePageState('month', () => Number(today.slice(5, 7)) - 1)
  const attendedSet = useMemo(() => new Set(attended), [attended])
  const restSet = useMemo(() => new Set(restDates), [restDates])
  const cells = useMemo(() => monthGrid(year, monthIndex), [year, monthIndex])
  const stats = attendanceStats(attended, today, year, monthIndex)

  function go(delta: number) {
    const next = shiftMonth(year, monthIndex, delta)
    setYear(next.year)
    setMonthIndex(next.monthIndex)
  }

  return (
    <section className="mt-4 rounded-3xl bg-zinc-900 p-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => go(-1)}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-800 text-lg text-lime-300"
        >
          ‹
        </button>
        <h2 className="text-base font-semibold">{formatMonthTitle(year, monthIndex)}</h2>
        <button
          type="button"
          aria-label="Next month"
          onClick={() => go(1)}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-800 text-lg text-lime-300"
        >
          ›
        </button>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        <Stat label="This month" value={`${stats.monthCount}`} />
        <Stat label="Streak" value={`${stats.currentStreak}`} />
        <Stat label="Total days" value={`${stats.totalCount}`} />
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] text-zinc-400">
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((cell, index) => {
          if (!cell.date || cell.day === null) {
            return <span key={`empty-${index}`} className="h-11" />
          }

          const isAttended = attendedSet.has(cell.date)
          const isRest = restSet.has(cell.date)
          const isToday = cell.date === today
          const isSelected = cell.date === selectedDate

          return (
            <button
              key={cell.date}
              type="button"
              aria-label={`${cell.date}${isAttended ? ', attended' : ''}${isRest ? ', walking or stretching' : ''}`}
              aria-pressed={isSelected}
              onClick={() => onSelectDate(cell.date!)}
              className={`flex h-11 flex-col items-center justify-center rounded-2xl text-sm ${
                isSelected
                  ? 'bg-lime-400 font-semibold text-zinc-950'
                  : isAttended
                    ? 'bg-lime-400/15 font-medium text-lime-300'
                    : 'text-zinc-200'
              } ${isToday && !isSelected ? 'ring-1 ring-lime-300/70' : ''}`}
            >
              {cell.day}
              {isRest ? (
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-sky-800' : 'bg-sky-400'}`}
                />
              ) : null}
            </button>
          )
        })}
      </div>
    </section>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-zinc-950 px-2 py-2">
      <p className="text-lg font-semibold">{value}</p>
      <p className="text-[11px] text-zinc-400">{label}</p>
    </div>
  )
}
