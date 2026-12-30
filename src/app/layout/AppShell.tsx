import { Outlet } from 'react-router-dom'
import { useGym } from '../../shared/hooks/gymContext'
import { Banner } from '../../shared/components/Banner'
import { BottomTabBar } from './BottomTabBar'
import { InstallHint } from './InstallHint'
import { UpdateBanner } from './UpdateBanner'

export function AppShell() {
  const { saveError, loadError, clearSaveError } = useGym()
  const message = saveError ?? loadError?.message ?? null

  return (
    <div className="app-shell mx-auto flex max-w-lg flex-col bg-zinc-950 pt-[env(safe-area-inset-top)]">
      <UpdateBanner />
      <InstallHint />
      {message ? (
        <Banner tone="error" onDismiss={clearSaveError}>
          {message}
        </Banner>
      ) : null}
      <main className="tab-bar-clearance flex-1 overflow-y-auto">
        <Outlet />
      </main>
      <BottomTabBar />
    </div>
  )
}
