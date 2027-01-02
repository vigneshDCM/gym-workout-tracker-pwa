import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import { calendarDaysBetween, formatShortDate } from '../../domain/dates'
import { formatKg } from '../../shared/lib/format'

export interface ChartPoint {
  date: string
  weightKg: number
}

interface WeightChartProps {
  logged: ChartPoint[]
  /** Starts at the current weight. Empty without a goal. */
  forecast: ChartPoint[]
  goalKg: number | null
}

const WIDTH = 340
const HEIGHT = 200
const PLOT = { left: 32, right: 330, top: 10, bottom: 176 }
const LOGGED_COLOR = '#65a30d'
const FORECAST_COLOR = '#0ea5e9'
const SURFACE = '#18181b'

/** Whole-kg gridlines, about four of them. */
function yTicks(min: number, max: number): number[] {
  const step = [1, 2, 5, 10, 20, 50].find((size) => (max - min) / size <= 4) ?? 100
  const first = Math.floor(min / step) * step
  const count = Math.max(1, Math.ceil((max - first) / step))
  return Array.from({ length: count + 1 }, (_, index) => first + index * step)
}

export function WeightChart({ logged, forecast, goalKg }: WeightChartProps) {
  const points = [
    ...logged.map((point) => ({ ...point, kind: 'Logged' })),
    ...forecast.slice(1).map((point) => ({ ...point, kind: 'Forecast' })),
  ]
  const [selected, setSelected] = useState<number | null>(null)
  const start = points[0]?.date ?? ''
  const end = points.at(-1)?.date ?? ''
  const totalDays = Math.max(1, calendarDaysBetween(start, end) ?? 1)

  const values = points.map((point) => point.weightKg)
  if (goalKg !== null) values.push(goalKg)
  const ticks = yTicks(Math.min(...values), Math.max(...values))
  const low = ticks[0] ?? 0
  const high = ticks.at(-1) ?? 1

  const x = (date: string) =>
    PLOT.left + ((calendarDaysBetween(start, date) ?? 0) / totalDays) * (PLOT.right - PLOT.left)
  const y = (kg: number) =>
    PLOT.bottom - ((kg - low) / (high - low)) * (PLOT.bottom - PLOT.top)
  const line = (items: ChartPoint[]) =>
    items.map((point) => `${x(point.date).toFixed(1)},${y(point.weightKg).toFixed(1)}`).join(' ')

  const lastLogged = logged.length - 1
  const index = Math.min(selected ?? lastLogged, points.length - 1)
  const active = points[index]
  if (!active) return null

  // offsetX stays correct when the whole app is rotated to force portrait.
  function onPointer(event: PointerEvent<HTMLDivElement>) {
    const target = event.nativeEvent.offsetX * (WIDTH / event.currentTarget.offsetWidth)
    let nearest = 0
    points.forEach((point, position) => {
      const best = points[nearest]
      if (best && Math.abs(x(point.date) - target) < Math.abs(x(best.date) - target)) {
        nearest = position
      }
    })
    setSelected(nearest)
  }

  function onKeyDown(event: KeyboardEvent) {
    const moves: Record<string, number> = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: points.length - 1,
    }
    const next = moves[event.key]
    if (next === undefined) return
    event.preventDefault()
    setSelected(Math.min(points.length - 1, Math.max(0, next)))
  }

  const readout = `${formatKg(active.weightKg)}, ${active.kind.toLowerCase()}, ${formatShortDate(active.date)}`

  return (
    <div>
      <p className="text-sm text-zinc-400">
        <span className="text-base font-semibold text-zinc-50">{formatKg(active.weightKg)}</span>
        {` · ${active.kind} · ${formatShortDate(active.date)}`}
      </p>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Weight chart"
        aria-valuemin={0}
        aria-valuemax={points.length - 1}
        aria-valuenow={index}
        aria-valuetext={readout}
        onPointerDown={onPointer}
        onPointerMove={onPointer}
        onPointerLeave={() => setSelected(null)}
        onKeyDown={onKeyDown}
        className="mt-2 touch-pan-y rounded-xl select-none focus-visible:outline-2 focus-visible:outline-lime-300"
      >
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="pointer-events-none block w-full"
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={PLOT.left}
                x2={PLOT.right}
                y1={y(tick)}
                y2={y(tick)}
                className="stroke-zinc-800"
              />
              <text
                x={PLOT.left - 6}
                y={y(tick) + 4}
                textAnchor="end"
                className="fill-zinc-400 text-[11px] tabular-nums"
              >
                {tick}
              </text>
            </g>
          ))}
          {goalKg !== null ? (
            <line
              x1={PLOT.left}
              x2={PLOT.right}
              y1={y(goalKg)}
              y2={y(goalKg)}
              strokeWidth="1.5"
              strokeDasharray="6 4"
              className="stroke-zinc-400"
            />
          ) : null}
          <line
            x1={x(active.date)}
            x2={x(active.date)}
            y1={PLOT.top}
            y2={PLOT.bottom}
            className="stroke-zinc-600"
          />
          <g fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points={line(forecast)} stroke={FORECAST_COLOR} />
            <polyline points={line(logged)} stroke={LOGGED_COLOR} />
          </g>
          <circle
            cx={x(active.date)}
            cy={y(active.weightKg)}
            r="5"
            fill={active.kind === 'Logged' ? LOGGED_COLOR : FORECAST_COLOR}
            stroke={SURFACE}
            strokeWidth="2"
          />
          <text x={PLOT.left} y={HEIGHT - 6} className="fill-zinc-400 text-[11px]">
            {formatShortDate(start)}
          </text>
          <text
            x={PLOT.right}
            y={HEIGHT - 6}
            textAnchor="end"
            className="fill-zinc-400 text-[11px]"
          >
            {formatShortDate(end)}
          </text>
        </svg>
      </div>
      {goalKg !== null ? (
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-zinc-300">
          <LegendItem label="Logged" color={LOGGED_COLOR} />
          {forecast.length > 1 ? <LegendItem label="Forecast" color={FORECAST_COLOR} /> : null}
          <LegendItem label={`Goal ${formatKg(goalKg)}`} color="#a1a1aa" dashed />
        </ul>
      ) : null}
    </div>
  )
}

interface LegendItemProps {
  label: string
  color: string
  dashed?: boolean
}

function LegendItem({ label, color, dashed = false }: LegendItemProps) {
  return (
    <li className="flex items-center gap-2">
      <svg aria-hidden="true" width="16" height="4">
        <line
          x2="16"
          y1="2"
          y2="2"
          stroke={color}
          strokeWidth="2"
          strokeDasharray={dashed ? '6 4' : undefined}
        />
      </svg>
      {label}
    </li>
  )
}
