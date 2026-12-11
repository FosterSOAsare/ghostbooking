import { useSearchParams } from 'react-router'
import type { User } from '../../auth/ui/modal'
import type { Booking } from '../../shared/data/bookings'
import { BookingItem } from './item'

type Status = 'free' | 'booked' | 'checked-in'

// ?status= values. Every booking is in exactly one: not started yet, started but nobody checked in, or checked in.
const filters: { value: Status | null; label: string; matches: (b: Booking) => boolean }[] = [
  { value: null, label: 'All', matches: () => true },
  { value: 'free', label: 'Currently free', matches: (b) => b.status === 'BOOKED' && !b.current },
  { value: 'booked', label: 'Currently booked', matches: (b) => b.status === 'BOOKED' && b.current },
  { value: 'checked-in', label: 'Checked in', matches: (b) => b.status === 'CHECKED_IN' },
]

const chip = (active: boolean) =>
  `flex items-center gap-2 border px-3.5 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${
    active ? 'border-primary bg-primary text-white' : 'border-gray-200 bg-white text-gray-600 hover:border-primary hover:text-primary'
  }`
const countClass = (active: boolean) => `tabular-nums ${active ? 'text-white/70' : 'text-gray-400'}`

interface Props {
  bookings: Booking[]
  user: User | null
  onSignIn: () => void
  /** Show the All bookings / Your bookings switch. Off on the admin page, which only shows everyone's. */
  showWhose?: boolean
}

/** Today's bookings, filtered by ?status= and ?mine=true so a refresh or a shared link keeps the view. */
export function BookingList({ bookings, user, onSignIn, showWhose = true }: Props) {
  const [searchParams, setSearchParams] = useSearchParams()
  const filter = filters.find((f) => f.value === searchParams.get('status')) ?? filters[0]
  const mine = showWhose && searchParams.get('mine') === 'true'

  const setParam = (key: string, value: string | null) =>
    setSearchParams(
      (params) => {
        if (value === null) params.delete(key)
        else params.set(key, value)
        return params
      },
      { replace: true },
    )

  const yours = user ? bookings.filter((b) => b.user === user.username) : []
  const base = mine ? yours : bookings
  const shown = base.filter(filter.matches)

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Status filters */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
          {filters.map((f) => {
            const active = f === filter
            return (
              <button
                key={f.label}
                type="button"
                aria-pressed={active}
                onClick={() => setParam('status', f.value)}
                className={chip(active)}
              >
                {f.label}
                <span className={countClass(active)}>{base.filter(f.matches).length}</span>
              </button>
            )
          })}
        </div>

        {/* Whose bookings: everyone's, or only the signed-in person's (?mine=true) */}
        {showWhose && (
          <div className="flex" role="group" aria-label="Whose bookings">
            {[
              { value: false, label: 'All bookings', count: bookings.length },
              { value: true, label: 'Your bookings', count: user ? yours.length : null },
            ].map((option, i) => {
              const active = option.value === mine
              return (
                <button
                  key={option.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setParam('mine', option.value ? 'true' : null)}
                  className={`${chip(active)} ${i > 0 ? '-ml-px' : ''} ${active ? 'relative z-10' : ''}`}
                >
                  {option.label}
                  {option.count !== null && <span className={countClass(active)}>{option.count}</span>}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {shown.length > 0 ? (
        <ul className="mt-6 space-y-3">
          {shown.map((booking) => (
            // Check in, cancel and check out only on your own bookings, in the Your bookings view
            <BookingItem key={booking.id} {...booking} actions={mine} />
          ))}
        </ul>
      ) : (
        <div className="mt-6 border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
          {mine && !user ? (
            <>
              <p>Sign in to see your bookings.</p>
              <button
                type="button"
                onClick={onSignIn}
                className="mt-4 bg-primary px-6 py-3 text-[11px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black"
              >
                Sign in
              </button>
            </>
          ) : mine && yours.length === 0 ? (
            <p>You have no bookings today. Book a space from the map or with New booking.</p>
          ) : (
            <p>No bookings match this filter.</p>
          )}
        </div>
      )}
    </section>
  )
}
