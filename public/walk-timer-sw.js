// Loaded by the generated service worker (see `importScripts` in vite.config.ts).
// Tapping the walk notification opens the Log walk page, without reloading an app that is open.
self.addEventListener('notificationclick', (event) => {
  if (event.notification.tag !== 'walk-timer') return
  event.notification.close()
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      const open = windows[0]
      if (!open) return self.clients.openWindow('/rest/walk')
      open.postMessage({ type: 'open-walk-timer' })
      return open.focus()
    })(),
  )
})
