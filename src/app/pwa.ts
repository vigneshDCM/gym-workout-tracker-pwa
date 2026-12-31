import { registerSW } from 'virtual:pwa-register'

type UpdateListener = (ready: boolean) => void

let updateReady = false
let updateSW: ((reload?: boolean) => Promise<void>) | undefined
const listeners = new Set<UpdateListener>()

function emit() {
  for (const listener of listeners) listener(updateReady)
}

export function subscribeToUpdates(listener: UpdateListener): () => void {
  listeners.add(listener)
  listener(updateReady)
  return () => {
    listeners.delete(listener)
  }
}

export function applyAppUpdate(): void {
  void updateSW?.(true)
}

export function registerAppServiceWorker(): void {
  updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      updateReady = true
      emit()
    },
  })
}

export function isStandaloneDisplay(): boolean {
  const media = window.matchMedia('(display-mode: standalone)').matches
  const iosStandalone = 'standalone' in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
  return media || iosStandalone
}

export async function persistStorage(): Promise<void> {
  try {
    await navigator.storage?.persist?.()
  } catch {
    // Persistence is best-effort.
  }
}

export async function lockPortraitOrientation(): Promise<void> {
  const orientation = screen.orientation
  if (!orientation || typeof orientation.lock !== 'function') return

  try {
    await orientation.lock('portrait')
  } catch {
    // Safari and desktop browsers reject orientation lock.
  }
}
