import { useState } from 'react'
import { bookings } from '../../shared/data/bookings'
import { statusBadge, type BookingStatus } from '../../shared/data/statuses'
import { BookingItem } from './item'

type Filter = BookingStatus | 'ALL'

const filters: Filter[] = ['ALL', 'BOOKED', 'CHECKED_IN', 'RELEASED', 'ENDED']

export function BookingList() {
  const [filter, setFilter] = useState<Filter>('ALL')

  const count = (f: Filter) => (f === 'ALL' ? bookings.length : bookings.filter((b) => b.status === f).length)
  const shown = filter === 'ALL' ? bookings : bookings.filter((b) => b.status === filter)

  return (
    <section>
      {/* Status filters */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {filters.map((f) => {
          const active = f === filter
          return (
            <button
              key={f}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(f)}
              className={`flex items-center gap-2 border px-3.5 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${
                active
                  ? 'border-primary bg-primary text-white'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-primary hover:text-primary'
              }`}
            >
              {f === 'ALL' ? 'All' : statusBadge[f].label}
              <span className={`tabular-nums ${active ? 'text-white/70' : 'text-gray-400'}`}>{count(f)}</span>
            </button>
          )
        })}
      </div>

      {shown.length > 0 ? (
        <ul className="mt-6 space-y-3">
          {shown.map((booking) => (
            <BookingItem key={booking.id} {...booking} />
          ))}
        </ul>
      ) : (
        <p className="mt-6 border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
          No bookings with this status today.
        </p>
      )}
    </section>
  )
}
