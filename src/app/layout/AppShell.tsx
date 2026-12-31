import { useLayoutEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useGym } from '../../shared/hooks/gymContext'
import { Banner } from '../../shared/components/Banner'
import { BottomTabBar } from './BottomTabBar'
import { InstallHint } from './InstallHint'
import { UpdateBanner } from './UpdateBanner'

export function AppShell() {
  const { saveError, loadError, clearSaveError } = useGym()
  const { pathname } = useLocation()

  // iOS can leave the window panned after the keyboard closes with its input unmounted.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const message = saveError ?? loadError?.message ?? null

  return (
    <div className="app-shell mx-auto flex max-w-lg flex-col bg-zinc-950 pt-[var(--safe-area-top)]">
      <UpdateBanner />
      <InstallHint />
      {message ? (
        <Banner tone="error" onDismiss={clearSaveError}>
          {message}
        </Banner>
      ) : null}
      {/* A new scroller per route: iOS can keep the old scroll offset and paint short pages off-screen. */}
      <main key={pathname} className="tab-bar-clearance flex-1 overflow-y-auto">
        <Outlet />
      </main>
      <BottomTabBar />
    </div>
  )
}
