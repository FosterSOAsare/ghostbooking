import { LogOut } from 'lucide-react'
import { NavLink } from 'react-router'
import { useLogout } from '../../auth/actions/queries'
import { useAuth } from '../context/auth'

const links = [
  { to: '/map', label: 'Map' },
  { to: '/bookings', label: 'Bookings' },
]
const adminLink = { to: '/admin', label: 'Admin' }

export function Header() {
  const { user, openSignIn } = useAuth()
  const logout = useLogout()
  const isAdmin = user?.role === 'ADMIN'

  return (
    <header className="border-b border-gray-100 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 sm:gap-6 sm:px-6">
        <span className="whitespace-nowrap py-5 font-marcellus text-base text-gray-900 min-[360px]:text-lg sm:text-xl">Ghost Booking</span>

        <nav className="flex gap-2 self-stretch min-[360px]:gap-3 sm:gap-8">
          {(isAdmin ? [...links, adminLink] : links).map((link) => (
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
          {/* People sign in before they can book, so everyone knows who booked what */}
          {user ? (
            <span className="flex items-center gap-1 border-l border-gray-200 pl-2 min-[360px]:pl-3 sm:gap-2.5 sm:pl-6">
              {/* No room for it on phones next to the Admin link */}
              <span
                className={`h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold uppercase text-white ${isAdmin ? 'hidden sm:flex' : 'flex'}`}
              >
                {user.username.charAt(0)}
              </span>
              <span className="hidden text-sm font-semibold text-gray-900 sm:inline">{user.username}</span>
              <button type="button" onClick={logout} aria-label="Sign out" title="Sign out" className="ml-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-primary hover:text-white focus-visible:bg-primary focus-visible:text-white focus-visible:outline-none active:bg-primary/90">
                <LogOut className="h-4.5 w-4.5" strokeWidth={1.6} />
              </button>
            </span>
          ) : (
            <button type="button" onClick={() => openSignIn()} className="group flex items-center gap-2.5 whitespace-nowrap border-l border-gray-200 pl-3 sm:pl-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 text-gray-500 transition-colors group-hover:border-primary group-hover:text-primary">
                <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" strokeLinecap="round" />
                </svg>
              </span>
              <span className="eyebrow sr-only text-gray-700 transition-colors group-hover:text-primary min-[360px]:not-sr-only">Sign in</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
