import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { persistStorage, registerAppServiceWorker } from './app/pwa'

if ('standalone' in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone)) {
  document.documentElement.classList.add('ios-standalone')
}

registerAppServiceWorker()
void persistStorage()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
