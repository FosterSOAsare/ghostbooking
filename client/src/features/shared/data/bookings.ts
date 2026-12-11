import { currentBooking, isCheckedIn, nextChange, now } from './availability'
import { buildings, findSpace } from './buildings'
import type { Space } from './floors'
import type { BookingStatus } from './statuses'

// Bookings come from the same sample data as the map: every booking on every space today.

export interface Booking {
  id: string
  spaceId: string
  /** "Room Atlas" or "Desk D-04". */
  space: string
  /** "Euralille Tower · Floor 3". */
  location: string
  time: string
  user: string
  status: BookingStatus
  /** Happening now (at 10:20), not later today. */
  current: boolean
  note: string
}

/**
 * Check-in opens at the start and closes 15 minutes later. A booking that has started says when it closes
 * ("Check in by 10:25"); one that hasn't says when it starts, so a free space doesn't read as overdue.
 */
function checkInNote(time: string, started: boolean) {
  const from = time.slice(0, 5)
  const [h, m] = from.split(':').map(Number)
  const t = h * 60 + m + 15
  const by = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
  return started ? `Check in by ${by}` : `Starts at ${from} · Check in between ${from} and ${by}`
}

const spaceLabel = (s: Space) => (s.type === 'ROOM' ? `Room ${s.name}` : `Desk ${s.name}`)

const current: Booking[] = buildings.flatMap((building) =>
  building.floors.flatMap((floor) =>
    floor.spaces.flatMap((space) =>
      (space.bookings ?? []).map((booking) => {
        const checkedIn = isCheckedIn(booking)
        const isNow = currentBooking(space) === booking
        // Bookings happening now also say when the space is free again, e.g. "Free from 13:00".
        const free = isNow ? ` · ${nextChange(space)}` : ''
        return {
          id: `${space.id}-${booking.time}`,
          spaceId: space.id,
          space: spaceLabel(space),
          location: `${building.name} · ${floor.name}`,
          time: booking.time,
          user: booking.user,
          status: checkedIn ? 'CHECKED_IN' : 'BOOKED',
          current: isNow,
          note: (checkedIn ? `Checked in by ${booking.checkIn.replace('Sensor', 'sensor')}` : checkInNote(booking.time, isNow)) + free,
        } satisfies Booking
      }),
    ),
  ),
)

/** All of today's bookings, earliest first. */
export const bookings: Booking[] = [...current].sort((a, b) => a.time.localeCompare(b.time))

/** Every space on the site for the booking form, grouped by building and floor. */
export const spaceOptions: { group: string; options: { value: string; label: string; disabled?: boolean }[] }[] =
  buildings.flatMap((building) =>
    building.floors.map((floor) => ({
      group: `${building.name} · ${floor.name}`,
      options: floor.spaces.map((s) => {
        const name = s.type === 'ROOM' ? `${s.name} · ${s.seats} seats` : `Desk ${s.name}${s.sensor ? '' : ' (QR)'}`
        return { value: s.id, label: name }
      }),
    })),
  )

/** A booking made in the booking modal, shaped like the sample ones. Not saved anywhere yet. */
export function makeBooking(spaceId: string, time: string, user: string): Booking | null {
  const found = findSpace(spaceId)
  if (!found) return null
  const [from, to] = time.split('-')
  const current = from <= now && now < to
  return {
    id: `${spaceId}-${time}-${user}`,
    spaceId,
    space: spaceLabel(found.space),
    location: `${found.building.name} · ${found.floor.name}`,
    time,
    user,
    status: 'BOOKED',
    current,
    note: checkInNote(time, current),
  }
}
