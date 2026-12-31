const PHONE_SHORT_SIDE_MAX = 540

function isPhoneLandscape(): boolean {
  return window.innerWidth > window.innerHeight && Math.min(window.innerWidth, window.innerHeight) <= PHONE_SHORT_SIDE_MAX
}

function landscapeAngle(): 90 | 270 {
  const screenAngle = screen.orientation?.angle
  if (screenAngle === 270 || screenAngle === 90) return screenAngle

  const legacyAngle = (window as Window & { orientation?: number }).orientation
  if (legacyAngle === -90 || legacyAngle === 270) return 270
  if (legacyAngle === 90) return 90

  return 90
}

export function syncPortraitOrientation(): void {
  const root = document.documentElement

  if (!isPhoneLandscape()) {
    root.classList.remove('portrait-forced')
    delete root.dataset.orientationAngle
    return
  }

  root.classList.add('portrait-forced')
  root.dataset.orientationAngle = String(landscapeAngle())
}

export function watchPortraitOrientation(): void {
  const sync = () => syncPortraitOrientation()
  sync()
  window.addEventListener('resize', sync)
  window.addEventListener('orientationchange', sync)
  screen.orientation?.addEventListener('change', sync)
}
