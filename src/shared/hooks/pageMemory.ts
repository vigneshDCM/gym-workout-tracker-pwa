import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type SetStateAction,
} from 'react'
import { useLocation } from 'react-router-dom'

/**
 * What each history entry looked like, until the app reloads. Going back returns to the same
 * entry and so to the same state; opening a page from a link makes a new entry that starts fresh.
 */
const memory = new Map<string, unknown>()

const memoryKey = (entryKey: string, name: string) => `${entryKey}/${name}`

export function clearPageMemory() {
  memory.clear()
}

/** useState that is restored when the user comes back to the page. Names are unique per page. */
export function usePageState<T>(name: string, initial: T | (() => T)) {
  const key = memoryKey(useLocation().key, name)
  const [value, setValue] = useState<T>(() => {
    if (memory.has(key)) return memory.get(key) as T
    return initial instanceof Function ? initial() : initial
  })

  // Tapping the current tab changes the history entry without remounting the page.
  useEffect(() => {
    memory.set(key, value)
  }, [key, value])

  // Saved here as well, because navigating right after a change can skip the effect.
  const update = useCallback(
    (action: SetStateAction<T>) => {
      const next =
        action instanceof Function ? action(memory.has(key) ? (memory.get(key) as T) : value) : action
      memory.set(key, next)
      setValue(next)
    },
    [key, value],
  )

  return [value, update] as const
}

/** Spread on a scrolling element to restore its offset when the user comes back to the page. */
export function useScrollMemory<E extends HTMLElement>(
  name: string,
  axis: 'scrollTop' | 'scrollLeft',
) {
  const key = memoryKey(useLocation().key, name)
  const ref = useRef<E>(null)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const saved = memory.get(key)
    if (typeof saved === 'number') element[axis] = saved
    else memory.set(key, element[axis])
  }, [axis, key])

  const onScroll = useCallback(() => {
    if (ref.current) memory.set(key, ref.current[axis])
  }, [axis, key])

  return { ref, onScroll }
}
