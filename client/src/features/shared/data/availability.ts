import type { Space } from './floors'
import type { SpaceState } from './states'

// Sample "now" until the server provides it; statuses on the map describe this moment.
export const now = '10:20'
const dayEnd = '20:00'

const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3))

type Booking = NonNullable<Space['bookings']>[number]

/** The booking happening now, if any. */
export function currentBooking(space: Space): Booking | undefined {
  return space.bookings?.find((b) => {
    const [from, to] = b.time.split('-')
    return from <= now && now < to
  })
}

export const isCheckedIn = (booking: Booking) => booking.checkIn !== 'Not yet'

/** Available: no booking now. Booked: booked now, nobody checked in yet. Checked in: booked now and in use. */
export function stateOf(space: Space): SpaceState {
  const booking = currentBooking(space)
  if (!booking) return 'AVAILABLE'
  return isCheckedIn(booking) ? 'CHECKED_IN' : 'BOOKED'
}

/**
 * What happens next to a space today, so a status that only describes now still helps someone booking ahead.
 * Available spaces say how long they stay free: "Until 14:00" or "All day".
 * Booked and checked-in spaces say when they are free again: "Free from 11:00" or "Fully booked today".
 */
export function nextChange(space: Space): string {
  const slots = (space.bookings ?? [])
    .map((b) => b.time.split('-'))
    .sort((a, b) => a[0].localeCompare(b[0]))

  if (stateOf(space) === 'AVAILABLE') {
    const next = slots.find(([from]) => from > now)
    return next ? `Until ${next[0]}` : 'All day'
  }

  // Follow back-to-back bookings from now until there is a gap.
  let booking = slots.find(([from, to]) => from <= now && now < to)
  let t = now
  while (booking) {
    t = booking[1]
    booking = slots.find(([from, to]) => from <= t && t < to)
  }
  return toMinutes(t) >= toMinutes(dayEnd) ? 'Fully booked today' : `Free from ${t}`
}
