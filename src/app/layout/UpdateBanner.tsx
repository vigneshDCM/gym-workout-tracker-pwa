import { useEffect, useState } from 'react'
import { Banner } from '../../shared/components/Banner'
import { applyAppUpdate, subscribeToUpdates } from '../pwa'

export function UpdateBanner() {
  const [ready, setReady] = useState(false)

  useEffect(() => subscribeToUpdates(setReady), [])

  if (!ready) return null

  return (
    <Banner tone="warn" actionLabel="Update" onAction={applyAppUpdate}>
      Update available
    </Banner>
  )
}
