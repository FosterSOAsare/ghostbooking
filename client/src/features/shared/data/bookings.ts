import { buildings, findSpace } from './buildings'
import type { Space } from './floors'
import type { BookingStatus } from './statuses'

// Bookings come from the same sample data as the map: every space with a booking today,
// plus a short history of bookings that were released or ended earlier.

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
  note: string
}

const spaceLabel = (s: Space) => (s.type === 'ROOM' ? `Room ${s.name}` : `Desk ${s.name}`)

const current: Booking[] = buildings.flatMap((building) =>
  building.floors.flatMap((floor) =>
    floor.spaces.flatMap((space) =>
      (space.bookings ?? []).map((booking, i) => {
        // Only the first booking can be happening now; later ones are still to come.
        const first = i === 0 && space.state !== 'FREE'
        const checkedIn = first && (space.state === 'OCCUPIED' || space.state === 'UNKNOWN')
        return {
          id: `${space.id}-${booking.time}`,
          spaceId: space.id,
          space: spaceLabel(space),
          location: `${building.name} · ${floor.name}`,
          time: booking.time,
          user: booking.user,
          status: checkedIn ? 'CHECKED_IN' : 'BOOKED',
          note: checkedIn ? `Checked in: ${booking.checkIn}` : ((first && space.detail) || 'Not checked in yet'),
        } satisfies Booking
      }),
    ),
  ),
)

const history: { spaceId: string; time: string; user: string; status: 'RELEASED' | 'ENDED'; note: string }[] = [
  { spaceId: 'D-03', time: '08:30–10:00', user: 'Chloé F.', status: 'RELEASED', note: 'No presence by 08:45' },
  { spaceId: 'D-13', time: '09:00–12:00', user: 'Yanis K.', status: 'RELEASED', note: 'Nobody scanned the QR code by 09:15' },
  { spaceId: 'D-08', time: '09:00–12:00', user: 'Hugo R.', status: 'ENDED', note: 'Ended at 09:50: sensor saw nobody for 30 min' },
  { spaceId: 'delta', time: '08:30–09:30', user: 'Team stand-up', status: 'ENDED', note: 'Checked out at 09:28' },
  { spaceId: 'G-103', time: '08:00–09:30', user: 'Elsa V.', status: 'ENDED', note: 'Checked out by QR at 09:24' },
  { spaceId: 'R-005', time: '09:00–11:00', user: 'Félix N.', status: 'RELEASED', note: 'No presence by 09:15' },
]

const past: Booking[] = history.flatMap((h) => {
  const found = findSpace(h.spaceId)
  if (!found) return []
  return [
    {
      ...h,
      id: `${h.spaceId}-${h.time}`,
      space: spaceLabel(found.space),
      location: `${found.building.name} · ${found.floor.name}`,
    },
  ]
})

/** All of today's bookings, earliest first. */
export const bookings: Booking[] = [...current, ...past].sort((a, b) => a.time.localeCompare(b.time))

/** Every space on the site for the booking form, grouped by building and floor. */
export const spaceOptions: { group: string; options: { value: string; label: string; disabled?: boolean }[] }[] =
  buildings.flatMap((building) =>
    building.floors.map((floor) => ({
      group: `${building.name} · ${floor.name}`,
      options: floor.spaces.map((s) => {
        const name = s.type === 'ROOM' ? `${s.name} · ${s.seats} seats` : `Desk ${s.name}${s.sensor ? '' : ' (QR)'}`
        const unavailable = s.state === 'UNAVAILABLE'
        return { value: s.id, label: unavailable ? `${name} · unavailable` : name, disabled: unavailable || undefined }
      }),
    })),
  )
