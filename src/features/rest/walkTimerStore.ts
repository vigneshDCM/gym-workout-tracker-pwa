import { useMemo, useSyncExternalStore } from 'react'
import { STORAGE_KEYS } from '../../data/keys'
import { parseTimer, type WalkTimer } from '../../domain/walkTimer'

const listeners = new Set<() => void>()

function readRawTimer(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.walkTimer)
  } catch {
    return null
  }
}

export function getWalkTimer(): WalkTimer | null {
  return parseTimer(readRawTimer())
}

/** Returns false if the phone could not store it. */
export function setWalkTimer(timer: WalkTimer | null): boolean {
  try {
    if (timer) localStorage.setItem(STORAGE_KEYS.walkTimer, JSON.stringify(timer))
    else localStorage.removeItem(STORAGE_KEYS.walkTimer)
  } catch {
    return false
  }
  for (const listener of listeners) listener()
  return true
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

export function useWalkTimer(): WalkTimer | null {
  const raw = useSyncExternalStore(subscribe, readRawTimer)
  return useMemo(() => parseTimer(raw), [raw])
}
