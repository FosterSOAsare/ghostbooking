import type { FloorSpace } from '../../floor-plan/actions'
import { stateStyles } from '../../shared/data/states'
import { hhmm } from '../../shared/utils/clock'
import { CancelBooking } from './cancel'

const toRange = (t: { startAt: string; endAt: string }) =>
  `${hhmm.format(new Date(t.startAt))}–${hhmm.format(new Date(t.endAt))}`

/**
 * One space on the bookings page: what and where it is, its status now and when that changes. If you booked it, your
 * booking's time and a way to cancel it instead.
 */
export function SpaceRow({ space, onBook }: { space: FloorSpace; onBook?: (space: FloorSpace) => void }) {
  const style = stateStyles[space.status]
  const booking = space.yourBooking
  const kind = space.type === 'ROOM' ? `Room · ${space.capacity} seats` : 'Desk'

  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border border-gray-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5 lg:flex-nowrap">
      <div className="w-full lg:w-auto lg:flex-1">
        <p className="flex items-center gap-2 font-marcellus text-lg text-gray-900">
          {space.name}
          {!space.hasSensor && (
            <span className="border border-gray-400 px-0.5 font-sans text-[8px] font-bold tracking-widest text-gray-500">QR</span>
          )}
        </p>
        <p className="text-xs text-gray-500">
          {kind} · {space.building} · {space.floor}
        </p>
      </div>

      <p className="text-sm font-semibold tabular-nums text-gray-900">
        {/* onBook: among everyone's spaces, so say which are yours */}
        {booking ? `${onBook ? 'Yours · ' : ''}${toRange(booking)}` : space.description}
      </p>
      {booking?.status === 'BOOKED' ? (
        <CancelBooking
          bookingId={booking.id}
          endAt={booking.endAt}
          name={space.name}
          location={`${space.building} · ${space.floor}`}
          time={toRange(booking)}
        />
      ) : space.status === 'AVAILABLE' && onBook ? (
        <button
          type="button"
          onClick={() => onBook(space)}
          className="cursor-pointer bg-primary px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black"
        >
          Book
        </button>
      ) : (
        <span className={`eyebrow px-3 py-1.5 ${style.className}`}>{style.label}</span>
      )}
    </li>
  )
}
