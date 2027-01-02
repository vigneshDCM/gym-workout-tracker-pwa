import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { getGymRepository, resetGymRepositoryForTests } from '../../data/repository'
import { createMemoryStore } from '../../data/storage'
import { formatClock, parseTimer } from '../../domain/walkTimer'
import { GymProvider } from '../../shared/hooks/GymProvider'
import { TodayPage } from '../today/TodayPage'
import { RestActivityPage } from './RestActivityPage'
import { syncWalkNotification } from './walkNotification'
import { getWalkTimer } from './walkTimerStore'

beforeEach(() => {
  localStorage.clear()
  resetGymRepositoryForTests(createMemoryStore())
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2027, 0, 2, 23, 50))
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  Reflect.deleteProperty(navigator, 'serviceWorker')
})

function open() {
  return render(
    <GymProvider>
      <MemoryRouter initialEntries={['/', '/rest/walk']}>
        <Routes>
          <Route path="/" element={<TodayPage />} />
          <Route path="/rest/:kind" element={<RestActivityPage />} />
        </Routes>
      </MemoryRouter>
    </GymProvider>,
  )
}

const tap = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const pass = (minutes: number) => act(() => vi.advanceTimersByTime(minutes * 60_000))
const activities = () => getGymRepository().getSnapshot().activities

it('keeps counting while the app is closed and saves on the day the walk started', () => {
  const app = open()
  tap('Start')
  pass(5)
  expect(screen.getByRole('timer')).toHaveTextContent('05:00')
  app.unmount()
  vi.setSystemTime(Date.now() + 20 * 60_000)

  open()
  expect(screen.getByRole('timer')).toHaveTextContent('25:00')
  tap('Stop and save')
  expect(activities()).toMatchObject([{ kind: 'walk', minutes: 25, date: '2027-01-02' }])
  expect(getWalkTimer()).toBeNull()
})

it('leaves out stopped time, fills in the minutes and can be reset', () => {
  open()
  tap('Start')
  pass(3)
  tap('Stop')
  pass(10)
  tap('Resume')
  pass(4)
  tap('Stop')
  expect(screen.getByLabelText('Minutes')).toHaveValue('7')
  tap('Reset')
  expect(screen.getByRole('timer')).toHaveTextContent('00:00')
  expect(screen.getByLabelText('Minutes')).toHaveValue('30')
  expect(getWalkTimer()).toBeNull()
})

it('does not log a walk under a minute, and counts only full minutes', () => {
  open()
  tap('Start')
  pass(0.25)
  tap('Stop and save')
  expect(screen.getByRole('alert')).toHaveTextContent('at least 1 minute')
  expect(getWalkTimer()?.runningSince).not.toBeNull()
  tap('Stop')
  expect(screen.getByLabelText('Minutes')).toHaveValue('0')
  tap('Save')
  expect(activities()).toEqual([])
  tap('Resume')
  pass(1.5)
  tap('Stop and save')
  expect(activities()).toMatchObject([{ minutes: 1 }])
})

it('shows the notification while running and removes it on stop', async () => {
  const close = vi.fn()
  const shown: { close: () => void }[] = []
  const showNotification = vi.fn(async () => void shown.push({ close }))
  const requestPermission = vi.fn(async () => {
    notification.permission = 'granted'
  })
  const notification = { permission: 'default', requestPermission }
  vi.stubGlobal('Notification', notification)
  Object.defineProperty(navigator, 'serviceWorker', {
    configurable: true,
    value: { ready: Promise.resolve({ getNotifications: async () => shown, showNotification }) },
  })

  open()
  tap('Start')
  await act(() => vi.advanceTimersByTimeAsync(0))
  expect(requestPermission).toHaveBeenCalledOnce()
  expect(showNotification).toHaveBeenCalledOnce()

  pass(12)
  await syncWalkNotification(false)
  expect(showNotification).toHaveBeenCalledOnce()
  await syncWalkNotification()
  expect(showNotification).toHaveBeenLastCalledWith(
    'Walk in progress',
    expect.objectContaining({ body: expect.stringContaining('12 min walked by') }),
  )

  tap('Stop')
  await act(() => vi.advanceTimersByTimeAsync(0))
  expect(close).toHaveBeenCalled()
})

it('formats the clock and ignores damaged saved data', () => {
  expect(formatClock(249_999)).toBe('04:09')
  expect(formatClock(3_849_000)).toBe('1:04:09')
  expect(parseTimer('{bad')).toBeNull()
  expect(parseTimer('{"startedAt":1,"walkedMs":0}')).toBeNull()
})
