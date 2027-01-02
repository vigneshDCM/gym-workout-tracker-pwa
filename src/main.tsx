import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { disableZoom } from './app/disableZoom'
import { watchPortraitOrientation } from './app/orientation'
import { lockPortraitOrientation, persistStorage, registerAppServiceWorker } from './app/pwa'
import { watchWalkNotification } from './features/rest/walkNotification'

if ('standalone' in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone)) {
  document.documentElement.classList.add('ios-standalone')
}

registerAppServiceWorker()
void persistStorage()
void lockPortraitOrientation()
watchPortraitOrientation()
disableZoom()
watchWalkNotification()
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') void lockPortraitOrientation()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
