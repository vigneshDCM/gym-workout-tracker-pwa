import { useEffect, useState } from 'react'
import { elapsedMs, formatClock, type WalkTimer } from '../../domain/walkTimer'
import { notificationState, type NotificationState } from './walkNotification'

const NOTIFICATION_HINT: Record<NotificationState, string> = {
  granted: 'You can close the app. The clock keeps counting and a notification stays on your phone.',
  default: 'You can close the app. The clock keeps counting.',
  denied:
    'The clock keeps counting if you close the app. To see it as a notification, allow notifications for this app in your phone settings.',
  unsupported:
    'The clock keeps counting if you close the app. For a notification on iPhone, add the app to your Home Screen.',
}

interface StopwatchProps {
  timer: WalkTimer | null
  onStart: () => void
  onStop: () => void
  onReset: () => void
}

export function Stopwatch({ timer, onStart, onStop, onReset }: StopwatchProps) {
  const running = timer !== null && timer.runningSince !== null
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [running])

  return (
    <section aria-label="Stopwatch" className="mt-4 rounded-3xl bg-zinc-900 p-4 text-center">
      <p
        role="timer"
        className={`text-5xl font-semibold tabular-nums ${running ? 'text-lime-300' : ''}`}
      >
        {formatClock(timer ? elapsedMs(timer, now) : 0)}
      </p>
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={running ? onStop : onStart}
          className={`h-12 flex-1 rounded-2xl font-semibold ${
            running ? 'bg-rose-500 text-white' : 'bg-zinc-800 text-lime-300'
          }`}
        >
          {running ? 'Stop' : timer ? 'Resume' : 'Start'}
        </button>
        {timer && !running ? (
          <button
            type="button"
            onClick={onReset}
            className="h-12 flex-1 rounded-2xl bg-zinc-800 font-medium text-zinc-200"
          >
            Reset
          </button>
        ) : null}
      </div>
      {running ? (
        <p className="mt-3 text-sm text-zinc-400">{NOTIFICATION_HINT[notificationState()]}</p>
      ) : null}
    </section>
  )
}
