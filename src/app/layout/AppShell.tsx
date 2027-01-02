import { useEffect, useLayoutEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useGym } from '../../shared/hooks/gymContext'
import { useScrollMemory } from '../../shared/hooks/pageMemory'
import { Banner } from '../../shared/components/Banner'
import { BottomTabBar } from './BottomTabBar'
import { InstallHint } from './InstallHint'
import { UpdateBanner } from './UpdateBanner'

export function AppShell() {
  const { saveError, loadError, clearSaveError } = useGym()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const scroller = useScrollMemory<HTMLElement>('page-scroll', 'scrollTop')

  // iOS can leave the window panned after the keyboard closes with its input unmounted.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // Sent by public/walk-timer-sw.js when the walk notification is tapped.
  useEffect(() => {
    const worker = navigator.serviceWorker
    if (!worker) return
    const onMessage = (event: MessageEvent<{ type?: string } | null>) => {
      if (event.data?.type === 'open-walk-timer' && pathname !== '/rest/walk') navigate('/rest/walk')
    }
    worker.addEventListener('message', onMessage)
    return () => worker.removeEventListener('message', onMessage)
  }, [navigate, pathname])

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
      <main
        key={pathname}
        {...scroller}
        className="tab-bar-clearance flex-1 overflow-y-auto"
      >
        <Outlet />
      </main>
      <BottomTabBar />
    </div>
  )
}
