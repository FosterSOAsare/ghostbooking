import type { Booking } from '../../shared/data/bookings'
import { statusBadge } from '../../shared/data/statuses'

/** One booking. `actions` shows check in, cancel and check out: only for the person who booked it. */
export function BookingItem({ time, space, location, user, status, note, actions }: Booking & { actions: boolean }) {
  const badge = statusBadge[status]

  return (
    <li className="flex flex-col gap-4 border border-gray-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md md:flex-row md:items-center">
      <div className="w-28 shrink-0">
        <p className="text-sm font-semibold tabular-nums text-gray-900">{time}</p>
        <p className="eyebrow mt-1 text-gray-400">Today</p>
      </div>

      <div className="flex-1">
        <p className="font-marcellus text-lg text-gray-900">{space}</p>
        <p className="text-xs text-gray-500">
          {location} · {user}
        </p>
        <p className="mt-1 text-xs text-gray-400">{note}</p>
      </div>

      <span className={`eyebrow self-start px-3 py-1.5 md:self-center ${badge.className}`}>{badge.label}</span>

      {actions && (
        <div className="flex gap-2">
          {status === 'BOOKED' && (
            <>
              <button className="bg-charcoal px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-white hover:bg-black">
                Check in
              </button>
              <button className="border border-gray-300 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-700 hover:border-primary hover:text-primary">
                Cancel
              </button>
            </>
          )}
          {status === 'CHECKED_IN' && (
            <button className="border border-gray-300 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-700 hover:border-primary hover:text-primary">
              Check out
            </button>
          )}
        </div>
      )}
    </li>
  )
}
