import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { watchPortraitOrientation } from './app/orientation'
import { lockPortraitOrientation, persistStorage, registerAppServiceWorker } from './app/pwa'

if ('standalone' in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone)) {
  document.documentElement.classList.add('ios-standalone')
}

registerAppServiceWorker()
void persistStorage()
void lockPortraitOrientation()
watchPortraitOrientation()
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') void lockPortraitOrientation()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
