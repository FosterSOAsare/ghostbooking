import { statusBadge } from '../../shared/data/statuses'
import { hhmm } from '../../shared/utils/clock'
import type { ActiveBooking } from '../actions'
import { toMinutes, toTime } from '../utils/time'

/** Check-in opens at the start and closes 15 minutes later. */
function checkInNote(booking: ActiveBooking, now: string) {
  if (booking.checkedInAt) {
    const by = booking.checkInSource === 'SENSOR' ? 'sensor' : 'QR code'
    return `Checked in at ${hhmm.format(new Date(booking.checkedInAt))} by ${by}`
  }
  const start = hhmm.format(new Date(booking.startAt))
  const closes = toTime(toMinutes(start) + 15)
  return start <= now ? `Check in by ${closes}` : `Check in between ${start} and ${closes}`
}

/** One booking on the admin page: the space, who has it and when, and whether they checked in. */
export function BookingItem({ booking, now }: { booking: ActiveBooking; now: string }) {
  const badge = statusBadge[booking.status]

  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border border-gray-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5 lg:flex-nowrap">
      <div className="w-full lg:w-auto lg:flex-1">
        <p className="font-marcellus text-lg text-gray-900">{booking.spaceName}</p>
        <p className="text-xs text-gray-500">
          {booking.spaceType === 'ROOM' ? 'Room' : 'Desk'} · {booking.building} · {booking.floor}
        </p>
        <p className="mt-2 text-xs text-gray-500">
          <span className="font-semibold text-gray-900">{booking.username}</span> · {checkInNote(booking, now)}
        </p>
      </div>

      <p className="text-sm font-semibold tabular-nums text-gray-900">
        {hhmm.format(new Date(booking.startAt))}–{hhmm.format(new Date(booking.endAt))}
      </p>
      <span className={`eyebrow px-3 py-1.5 ${badge.className}`}>{badge.label}</span>
    </li>
  )
}
