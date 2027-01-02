import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { STRETCHES, type RestActivity, type RestKind, type Stretch } from '../../data/types'
import { isRestKind } from '../../data/validate'
import { formatDisplayDate, localDateString } from '../../domain/dates'
import { latestActivity, restKindLabel, STRETCH_GUIDE } from '../../domain/restActivities'
import { startTimer, stopTimer, timerMinutes } from '../../domain/walkTimer'
import { BackButton } from '../../shared/components/BackButton'
import { useGym } from '../../shared/hooks/gymContext'
import { Stopwatch } from './Stopwatch'
import { askToNotify, syncWalkNotification } from './walkNotification'
import { setWalkTimer, useWalkTimer } from './walkTimerStore'

const QUICK_MINUTES: Record<RestKind, readonly number[]> = {
  walk: [15, 30, 45, 60],
  stretch: [5, 10, 15, 20],
}

const DEFAULT_MINUTES: Record<RestKind, number> = { walk: 30, stretch: 10 }

const STORE_ERROR = 'Could not save the stopwatch. Storage may be full.'
const TOO_SHORT = 'Not saved. A walk must be at least 1 minute.'

export function RestActivityPage() {
  const { kind, activityId } = useParams()
  const gym = useGym()
  const existing = gym.activities.find((item) => item.id === activityId && item.kind === kind)

  if (!isRestKind(kind) || (activityId && !existing)) {
    return (
      <div className="p-4">
        <p>Activity not found.</p>
        <div className="mt-4">
          <BackButton to="/" />
        </div>
      </div>
    )
  }

  return <ActivityForm key={`${kind}-${activityId ?? 'new'}`} kind={kind} existing={existing} />
}

interface ActivityFormProps {
  kind: RestKind
  existing: RestActivity | undefined
}

function ActivityForm({ kind, existing }: ActivityFormProps) {
  const gym = useGym()
  const navigate = useNavigate()
  const savedTimer = useWalkTimer()
  const timer = kind === 'walk' && !existing ? savedTimer : null
  const running = timer !== null && timer.runningSince !== null
  const [timerError, setTimerError] = useState<string | null>(null)
  const suggestedMinutes = () =>
    String(
      (existing ?? latestActivity(gym.activities, kind))?.minutes ?? DEFAULT_MINUTES[kind],
    )
  const [minutes, setMinutes] = useState(() =>
    timer ? String(timerMinutes(timer, Date.now())) : suggestedMinutes(),
  )
  const [distance, setDistance] = useState(existing?.distanceKm?.toString() ?? '')
  const [stretches, setStretches] = useState<Stretch[]>(existing?.stretches ?? [])
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [openedOn] = useState(() => localDateString())
  // A timed walk belongs to the day it started, even if it ends after midnight.
  const date = existing?.date ?? (timer ? localDateString(new Date(timer.startedAt)) : openedOn)

  function toggle(stretch: Stretch) {
    setStretches((current) =>
      current.includes(stretch)
        ? current.filter((item) => item !== stretch)
        : [...current, stretch],
    )
  }

  function start() {
    const saved = setWalkTimer(startTimer(timer, Date.now()))
    setTimerError(saved ? null : STORE_ERROR)
    if (saved) void askToNotify()
  }

  /** Returns the minutes walked, which are also filled in to be checked before saving. */
  function stop(): string {
    if (!timer) return minutes
    const now = Date.now()
    const walked = String(timerMinutes(timer, now))
    setTimerError(setWalkTimer(stopTimer(timer, now)) ? null : STORE_ERROR)
    setMinutes(walked)
    void syncWalkNotification()
    return walked
  }

  function reset() {
    setWalkTimer(null)
    setTimerError(null)
    setMinutes(suggestedMinutes())
  }

  function save() {
    // Checked before stopping, so a tap made too early does not interrupt the walk.
    if (timer && (running ? timerMinutes(timer, Date.now()) : Number(minutes)) < 1) {
      setTimerError(TOO_SHORT)
      return
    }
    const input = {
      kind,
      date,
      minutes: Number(running ? stop() : minutes),
      distanceKm: kind === 'walk' ? parseDistance(distance) : undefined,
      stretches: stretches.length > 0 ? stretches : undefined,
    }
    const result = existing ? gym.updateActivity(existing.id, input) : gym.addActivity(input)
    if (!result.ok) return
    if (timer) setWalkTimer(null)
    navigate(-1)
  }

  function remove() {
    if (existing && gym.deleteActivity(existing.id).ok) navigate(-1)
  }

  return (
    <div className="px-3 pt-4 pb-6">
      <div className="flex items-center gap-2">
        <BackButton onClick={() => navigate(-1)} />
        <div className="pl-1">
          <h1 className="text-xl font-semibold">{restKindLabel(kind)}</h1>
          <p className="text-sm text-zinc-400">{formatDisplayDate(date)}</p>
        </div>
      </div>

      {kind === 'walk' && !existing ? (
        <Stopwatch timer={timer} onStart={start} onStop={stop} onReset={reset} />
      ) : null}
      {timerError ? (
        <p role="alert" className="mt-3 text-sm text-rose-300">
          {timerError}
        </p>
      ) : null}

      <section className="mt-4 rounded-3xl bg-zinc-900 p-4">
        {running ? null : (
          <>
            <label className="block text-sm text-zinc-400" htmlFor="activity-minutes">
              Minutes
            </label>
            <input
              id="activity-minutes"
              inputMode="numeric"
              pattern="[0-9]*"
              value={minutes}
              onChange={(event) => setMinutes(event.target.value)}
              className="mt-2 h-12 w-full rounded-2xl bg-zinc-950 px-4 text-center font-semibold outline-none ring-1 ring-zinc-700"
            />
            <div className="mt-3 grid grid-cols-4 gap-2">
              {QUICK_MINUTES[kind].map((value) => {
                const active = minutes === String(value)
                return (
                  <button
                    key={value}
                    type="button"
                    aria-label={`${value} minutes`}
                    aria-pressed={active}
                    onClick={() => setMinutes(String(value))}
                    className={`h-11 rounded-full text-sm ${
                      active ? 'bg-lime-400 text-zinc-950' : 'bg-zinc-800 text-zinc-200'
                    }`}
                  >
                    {value}
                  </button>
                )
              })}
            </div>
          </>
        )}

        {kind === 'walk' ? (
          <>
            <label className={`${running ? '' : 'mt-4 '}block text-sm text-zinc-400`} htmlFor="activity-distance">
              Distance in km (optional)
            </label>
            <input
              id="activity-distance"
              inputMode="decimal"
              value={distance}
              onChange={(event) => setDistance(event.target.value)}
              className="mt-2 h-12 w-full rounded-2xl bg-zinc-950 px-4 text-center font-semibold outline-none ring-1 ring-zinc-700"
            />
          </>
        ) : null}
      </section>

      {kind === 'stretch' ? (
        <fieldset className="mt-4 rounded-3xl bg-zinc-900 p-4">
          <legend className="sr-only">Stretches done</legend>
          <p className="font-medium">Stretches done</p>
          <p className="mt-1 text-sm text-zinc-400">
            Optional. Hold each for 15 to 30 seconds per side, without pain.
          </p>
          <div className="mt-3 space-y-2">
            {STRETCHES.map((stretch) => {
              const active = stretches.includes(stretch)
              return (
                <button
                  key={stretch}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggle(stretch)}
                  className={`flex min-h-14 w-full items-center gap-3 rounded-2xl px-4 py-2 text-left ${
                    active ? 'bg-lime-400/15' : 'bg-zinc-950'
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span className={`block font-medium ${active ? 'text-lime-300' : ''}`}>
                      {STRETCH_GUIDE[stretch].name}
                    </span>
                    <span className="block text-sm text-zinc-400">
                      {STRETCH_GUIDE[stretch].cue}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                      active ? 'bg-lime-400 text-zinc-950' : 'ring-1 ring-zinc-600'
                    }`}
                  >
                    {active ? '✓' : ''}
                  </span>
                </button>
              )
            })}
          </div>
        </fieldset>
      ) : null}

      <button
        type="button"
        onClick={save}
        className="mt-4 flex h-12 w-full items-center justify-center rounded-2xl bg-lime-400 font-semibold text-zinc-950"
      >
        {existing ? 'Save changes' : running ? 'Stop and save' : 'Save'}
      </button>
      {existing ? (
        <button
          type="button"
          onClick={() => (confirmDelete ? remove() : setConfirmDelete(true))}
          className={`mt-3 flex h-12 w-full items-center justify-center rounded-2xl font-medium ${
            confirmDelete ? 'bg-rose-500 text-white' : 'bg-zinc-800 text-rose-300'
          }`}
        >
          {confirmDelete ? 'Confirm delete' : 'Delete'}
        </button>
      ) : null}
    </div>
  )
}

/** Some phone keyboards only offer a comma as the decimal mark. */
function parseDistance(value: string): number | undefined {
  const text = value.trim().replace(',', '.')
  return text === '' ? undefined : Math.round(Number(text) * 100) / 100
}
