import { useSearchParams } from 'react-router'
import { LoadError, Loading } from '../../shared/ui/loading'
import { hhmm, useClock } from '../../shared/utils/clock'
import type { ActiveBooking } from '../actions'
import { useBookings } from '../actions/queries'
import { nextSlot } from '../utils/time'
import { StatusFilters } from './filters'
import { BookingItem } from './item'

// ?status= values. Bookings for later today are only under All.
const filters: { value: string | null; label: string; matches: (b: ActiveBooking, holding: boolean) => boolean }[] = [
  { value: null, label: 'All', matches: () => true },
  { value: 'booked', label: 'Currently booked', matches: (b, holding) => b.status === 'BOOKED' && holding },
  { value: 'checked-in', label: 'Checked in', matches: (b) => b.status === 'CHECKED_IN' },
]

/** Everyone's bookings today that are not over yet. ?status= keeps the view on a refresh. */
export function BookingList() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filter = filters.find((f) => f.value === searchParams.get('status')) ?? filters[0]
  const { data, error, refetch } = useBookings()

  const now = useClock()
  // A space counts as booked from the slot before, like on the map: at 17:05, one booked for 17:15 is taken.
  const isHolding = (b: ActiveBooking) => hhmm.format(new Date(b.startAt)) <= nextSlot(now)

  const bookings = data?.filter((b) => hhmm.format(new Date(b.endAt)) > now)
  const shown = bookings?.filter((b) => filter.matches(b, isHolding(b)))

  const setStatus = (status: string | null) =>
    setSearchParams(
      (params) => {
        if (status === null) params.delete('status')
        else params.set('status', status)
        return params
      },
      { replace: true },
    )

  return (
    // At least a screen tall on phones, so there is room to scroll back up to a shorter list.
    <section className="max-md:min-h-dvh">
      <StatusFilters
        filters={filters.map((f) => ({
          value: f.value,
          label: f.label,
          count: bookings?.filter((b) => f.matches(b, isHolding(b))).length,
        }))}
        value={filter.value}
        onChange={setStatus}
      />

      {!shown ? (
        <div className="mt-6">
          {error ? (
            <LoadError message={error.message} onRetry={() => refetch()} />
          ) : (
            <Loading label="Loading bookings" />
          )}
        </div>
      ) : shown.length === 0 ? (
        <div className="mt-6 border border-dashed border-gray-300 p-4 text-center sm:p-8 text-sm text-gray-500">
          {filter.value ? 'No bookings match this filter.' : 'No bookings now or later today.'}
        </div>
      ) : (
        <ul className="mt-6 grid gap-3 md:grid-cols-2">
          {shown.map((booking) => (
            <BookingItem key={booking.id} booking={booking} now={now} />
          ))}
        </ul>
      )}
    </section>
  )
}
