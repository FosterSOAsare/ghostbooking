import { NavLink } from 'react-router'
import type { User } from '../../auth/ui/modal'

type ServerStatus = 'checking' | 'up' | 'down'

const statusDot: Record<ServerStatus, string> = {
  checking: 'bg-gray-300',
  up: 'bg-green-600',
  down: 'bg-primary',
}

const links = [
  { to: '/map', label: 'Map' },
  { to: '/bookings', label: 'Bookings' },
]

interface Props {
  status: ServerStatus
  user: User | null
  onSignIn: () => void
}

export function Header({ status, user, onSignIn }: Props) {
  return (
    <header className="border-b border-gray-100 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6">
        <span className="py-5 font-marcellus text-xl text-gray-900">Ghost Booking</span>

        <nav className="flex gap-8 self-stretch">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `eyebrow relative flex items-center transition-colors ${
                  isActive ? 'text-primary' : 'text-gray-500 hover:text-primary'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {link.label}
                  {isActive && <span className="absolute bottom-0 left-0 h-0.5 w-full bg-primary" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-6">
          <span className="eyebrow flex items-center gap-2 text-gray-500">
            <span className={`h-2 w-2 rounded-full ${statusDot[status]}`} />
            Server {status}
          </span>

          {/* People sign in before they can book, so everyone knows who booked what */}
          {user ? (
            <span className="flex items-center gap-2.5 border-l border-gray-200 pl-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold uppercase text-white">
                {user.username.charAt(0)}
              </span>
              <span className="text-sm font-semibold text-gray-900">{user.username}</span>
            </span>
          ) : (
            <button type="button" onClick={onSignIn} className="group flex items-center gap-2.5 border-l border-gray-200 pl-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 text-gray-500 transition-colors group-hover:border-primary group-hover:text-primary">
                <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" strokeLinecap="round" />
                </svg>
              </span>
              <span className="eyebrow text-gray-700 transition-colors group-hover:text-primary">Sign in</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
