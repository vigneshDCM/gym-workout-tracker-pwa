import { NavLink } from 'react-router-dom'

const TABS = [
  { to: '/', label: 'Today', icon: TodayIcon },
  { to: '/history', label: 'History', icon: HistoryIcon },
  { to: '/weight', label: 'Weight', icon: WeightIcon },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
] as const

export function BottomTabBar() {
  return (
    <>
      <div
        aria-hidden="true"
        className="tab-bar-fade pointer-events-none fixed inset-x-0 bottom-0 z-10"
      />
      <nav
        aria-label="Main"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center px-[var(--tab-bar-inset)] pb-[max(var(--tab-bar-lift),var(--safe-area-bottom))]"
      >
        <ul className="tab-bar-glass pointer-events-auto flex h-[var(--tab-bar-height)] w-full max-w-lg items-stretch rounded-full p-1">
          {TABS.map((tab) => {
            const Icon = tab.icon
            return (
              <li key={tab.to} className="min-w-0 flex-1">
                <NavLink
                  to={tab.to}
                  end={tab.to === '/'}
                  className={({ isActive }) =>
                    `flex h-full min-h-11 flex-col items-center justify-center gap-0.5 rounded-full px-1 text-[11px] font-medium leading-none ${
                      isActive
                        ? 'bg-black/40 text-lime-300'
                        : 'text-zinc-100'
                    }`
                  }
                >
                  <Icon />
                  {tab.label}
                </NavLink>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}

function TodayIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="4" y="5" width="16" height="15" rx="2.5" />
      <path d="M8 3.5v3M16 3.5v3M4 10h16" />
    </svg>
  )
}

function HistoryIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4.5l3 1.8" />
    </svg>
  )
}

function WeightIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M7.5 13a4.5 4.5 0 0 1 9 0ZM12 13l1.5-2.5" />
    </svg>
  )
}

function SettingsIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z" />
      <path d="M19.4 13.1v-2.2l-1.8-.4a6.7 6.7 0 0 0-.6-1.4l1-1.6-1.6-1.6-1.6 1a6.7 6.7 0 0 0-1.4-.6L13.1 4.6h-2.2l-.4 1.8a6.7 6.7 0 0 0-1.4.6l-1.6-1-1.6 1.6 1 1.6a6.7 6.7 0 0 0-.6 1.4l-1.8.4v2.2l1.8.4c.1.5.3 1 .6 1.4l-1 1.6 1.6 1.6 1.6-1c.4.3.9.5 1.4.6l.4 1.8h2.2l.4-1.8c.5-.1 1-.3 1.4-.6l1.6 1 1.6-1.6-1-1.6c.3-.4.5-.9.6-1.4l1.8-.4Z" />
    </svg>
  )
}
