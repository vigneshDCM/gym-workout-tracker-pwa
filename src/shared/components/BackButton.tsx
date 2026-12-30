import { Link } from 'react-router-dom'

const BACK_CLASS =
  'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-zinc-800/90 text-lime-300'

interface BackButtonProps {
  to?: string
  onClick?: () => void
}

export function BackButton({ to, onClick }: BackButtonProps) {
  if (to) {
    return (
      <Link to={to} aria-label="Back" className={BACK_CLASS}>
        <BackArrow />
      </Link>
    )
  }

  return (
    <button type="button" aria-label="Back" onClick={onClick} className={BACK_CLASS}>
      <BackArrow />
    </button>
  )
}

function BackArrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 5 8 12l7 7" />
    </svg>
  )
}
