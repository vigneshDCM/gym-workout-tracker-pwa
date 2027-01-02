/**
 * Only timestamps are stored, so the time stays right while the app is in the background or killed.
 * All values are milliseconds.
 */
export interface WalkTimer {
  startedAt: number
  /** Time walked before the last stop. */
  walkedMs: number
  /** When the clock was last started, or null while it is stopped. */
  runningSince: number | null
}

export function startTimer(timer: WalkTimer | null, now: number): WalkTimer {
  if (!timer) return { startedAt: now, walkedMs: 0, runningSince: now }
  return timer.runningSince === null ? { ...timer, runningSince: now } : timer
}

export function stopTimer(timer: WalkTimer, now: number): WalkTimer {
  return { ...timer, walkedMs: elapsedMs(timer, now), runningSince: null }
}

export function elapsedMs(timer: WalkTimer, now: number): number {
  const running = timer.runningSince === null ? 0 : Math.max(0, now - timer.runningSince)
  return timer.walkedMs + running
}

/** Full minutes walked, as on the clock. 0 in the first minute, which is too short to log. */
export function timerMinutes(timer: WalkTimer, now: number): number {
  return Math.floor(elapsedMs(timer, now) / 60_000)
}

/** 04:09, or 1:04:09 from one hour. */
export function formatClock(ms: number): string {
  const total = Math.floor(ms / 1000)
  const hours = Math.floor(total / 3600)
  const pad = (value: number) => String(value).padStart(2, '0')
  const rest = `${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`
  return hours > 0 ? `${hours}:${rest}` : rest
}

export function parseTimer(raw: string | null): WalkTimer | null {
  if (raw === null) return null
  try {
    const value = JSON.parse(raw) as Partial<WalkTimer> | null
    const isTime = (item: unknown): item is number =>
      typeof item === 'number' && Number.isFinite(item) && item >= 0
    if (!value || !isTime(value.startedAt) || !isTime(value.walkedMs)) return null
    if (value.runningSince !== null && !isTime(value.runningSince)) return null
    return {
      startedAt: value.startedAt,
      walkedMs: value.walkedMs,
      runningSince: value.runningSince,
    }
  } catch {
    return null
  }
}
