import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, expect, it, vi } from 'vitest'
import { GymProvider } from '../../shared/hooks/GymProvider'
import { AppShell } from './AppShell'

vi.mock('../pwa', () => ({
  applyAppUpdate: vi.fn(),
  isStandaloneDisplay: () => true,
  subscribeToUpdates: () => () => {},
}))

beforeEach(() => {
  window.scrollTo = vi.fn() as typeof window.scrollTo
})

it('starts each tab at the top after leaving a scrolled log page', () => {
  render(
    <GymProvider>
      <MemoryRouter initialEntries={['/log/bench']}>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/log/:exerciseId" element={<p>Log page</p>} />
            <Route path="/" element={<p>Today page</p>} />
            <Route path="/settings" element={<p>Settings page</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </GymProvider>,
  )

  for (const tab of ['Today', 'Settings']) {
    screen.getByRole('main').scrollTop = 400
    vi.mocked(window.scrollTo).mockClear()
    fireEvent.click(screen.getByRole('link', { name: tab }))

    expect(screen.getByText(`${tab} page`)).toBeInTheDocument()
    expect(screen.getByRole('main').scrollTop).toBe(0)
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0)
  }
})
