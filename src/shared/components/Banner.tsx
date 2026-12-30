interface BannerProps {
  tone?: 'warn' | 'error' | 'info'
  children: string
  onDismiss?: () => void
  actionLabel?: string
  onAction?: () => void
}

const TONE: Record<NonNullable<BannerProps['tone']>, string> = {
  warn: 'bg-amber-500/15 text-amber-100 border-amber-400/30',
  error: 'bg-rose-500/15 text-rose-100 border-rose-400/30',
  info: 'bg-sky-500/15 text-sky-100 border-sky-400/30',
}

export function Banner({
  tone = 'info',
  children,
  onDismiss,
  actionLabel,
  onAction,
}: BannerProps) {
  return (
    <div className={`mx-3 mt-3 rounded-2xl border px-3 py-3 text-sm ${TONE[tone]}`}>
      <div className="flex items-start gap-2">
        <p className="flex-1 leading-5">{children}</p>
        {actionLabel && onAction ? (
          <button
            type="button"
            className="min-h-11 min-w-11 shrink-0 rounded-xl px-3 font-medium"
            onClick={onAction}
          >
            {actionLabel}
          </button>
        ) : null}
        {onDismiss ? (
          <button
            type="button"
            aria-label="Dismiss"
            className="min-h-11 min-w-11 shrink-0 rounded-xl text-lg"
            onClick={onDismiss}
          >
            ×
          </button>
        ) : null}
      </div>
    </div>
  )
}
