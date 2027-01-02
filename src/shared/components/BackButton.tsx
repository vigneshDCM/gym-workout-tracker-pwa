import { Link, useLocation, useNavigate } from 'react-router-dom'

const BACK_CLASS =
  'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-zinc-800/90 text-lime-300'

interface BackButtonProps {
  /** Where to go when the app was opened on this page and there is nothing to go back to. */
  to?: string
  onClick?: () => void
}

export function BackButton({ to, onClick }: BackButtonProps) {
  const navigate = useNavigate()
  const isFirstEntry = useLocation().key === 'default'

  if (to) {
    return (
      <Link
        to={to}
        aria-label="Back"
        className={BACK_CLASS}
        onClick={(event) => {
          if (isFirstEntry) return
          event.preventDefault()
          navigate(-1)
        }}
      >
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
