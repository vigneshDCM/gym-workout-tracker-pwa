import type { Result, StorageError } from './types'

export interface KeyValueStore {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export function createMemoryStore(initial: Record<string, string> = {}): KeyValueStore {
  const data = { ...initial }
  return {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key]! : null
    },
    setItem(key, value) {
      data[key] = value
    },
    removeItem(key) {
      delete data[key]
    },
  }
}

function unavailable(message: string): StorageError {
  return { kind: 'unavailable', message }
}

function quota(message: string): StorageError {
  return { kind: 'quota', message }
}

export function getLocalStorage(): Result<KeyValueStore> {
  try {
    const storage = globalThis.localStorage
    const probe = '__gym_probe__'
    storage.setItem(probe, '1')
    storage.removeItem(probe)
    return { ok: true, value: storage }
  } catch {
    return {
      ok: false,
      error: unavailable('Local storage is unavailable in this browser.'),
    }
  }
}

export function readRaw(store: KeyValueStore, key: string): Result<string | null> {
  try {
    return { ok: true, value: store.getItem(key) }
  } catch {
    return {
      ok: false,
      error: unavailable('Could not read saved gym data.'),
    }
  }
}

export function writeRaw(store: KeyValueStore, key: string, value: string): Result<void> {
  try {
    store.setItem(key, value)
    return { ok: true, value: undefined }
  } catch (error) {
    const isQuota =
      error instanceof DOMException &&
      (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')
    if (isQuota) {
      return {
        ok: false,
        error: quota('Could not save. Storage is full. Existing data was kept.'),
      }
    }
    return {
      ok: false,
      error: unavailable('Could not save gym data. Existing data was kept.'),
    }
  }
}

export function parseJson(raw: string, key: string): Result<unknown> {
  try {
    return { ok: true, value: JSON.parse(raw) as unknown }
  } catch {
    return {
      ok: false,
      error: {
        kind: 'corrupt',
        message: `Saved data for ${key} is corrupted. Existing data was kept.`,
      },
    }
  }
}
