import { elapsedMs, type WalkTimer } from '../../domain/walkTimer'
import { getWalkTimer } from './walkTimerStore'

/** Also used in public/walk-timer-sw.js. */
const TAG = 'walk-timer'

export type NotificationState = NotificationPermission | 'unsupported'

export function notificationState(): NotificationState {
  if (!('Notification' in window) || !('serviceWorker' in navigator)) return 'unsupported'
  return Notification.permission
}

/** Must be called straight from a tap: iOS ignores the request otherwise. */
export async function askToNotify(): Promise<void> {
  if (notificationState() === 'default') await Notification.requestPermission()
  await syncWalkNotification()
}

/**
 * A web app cannot update a notification once it is suspended, so the text gives clock times
 * that stay true instead of a running count.
 */
export function walkNotificationBody(timer: WalkTimer, now: number): string {
  const time = (ms: number) =>
    new Date(ms).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
  const minutes = Math.floor(elapsedMs(timer, now) / 60_000)
  const started = `Started at ${time(timer.startedAt)}`
  return minutes < 1 ? started : `${started} · ${minutes} min walked by ${time(now)}`
}

/**
 * Shows the notification while the clock runs and removes it otherwise. It is there from the start
 * of the walk, because iOS may not tell the app anything before it is swiped away.
 */
export async function syncWalkNotification(refresh = true): Promise<void> {
  if (notificationState() !== 'granted') return
  try {
    const registration = await navigator.serviceWorker.ready
    const shown = await registration.getNotifications({ tag: TAG })
    const timer = getWalkTimer()
    if (!timer || timer.runningSince === null) {
      for (const notification of shown) notification.close()
      return
    }
    if (shown.length > 0 && !refresh) return
    await registration.showNotification('Walk in progress', {
      body: walkNotificationBody(timer, Date.now()),
      tag: TAG,
      icon: '/icon-192.png',
      silent: true,
      requireInteraction: true,
    })
  } catch {
    // The clock works without the notification.
  }
}

export function watchWalkNotification(): void {
  void syncWalkNotification(false)
  document.addEventListener('visibilitychange', () => {
    void syncWalkNotification(document.visibilityState === 'hidden')
  })
}
