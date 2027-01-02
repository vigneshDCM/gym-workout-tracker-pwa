/** iOS can ignore `user-scalable=no`, so its pinch gesture events are cancelled too. */
export function disableZoom(): void {
  const cancel = (event: Event) => event.preventDefault()
  document.addEventListener('gesturestart', cancel, { passive: false })
  document.addEventListener('gesturechange', cancel, { passive: false })
}
