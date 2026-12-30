import { isStandaloneDisplay } from '../pwa'
import { Banner } from '../../shared/components/Banner'
import { useGym } from '../../shared/hooks/gymContext'

export function InstallHint() {
  const { meta, dismissInstallHint } = useGym()

  if (isStandaloneDisplay() || meta.installHintDismissed) return null

  return (
    <Banner tone="info" onDismiss={() => dismissInstallHint()}>
      Install: tap Share, then Add to Home Screen.
    </Banner>
  )
}
