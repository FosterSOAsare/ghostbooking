import { now } from './availability'
import { findSpace } from './buildings'

// Until the server exists, the sample data doubles as an in-memory database. These functions change it
// and tell React to re-render (App subscribes with useSyncExternalStore). A refresh starts over.

let version = 0
const listeners = new Set<() => void>()

export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const getVersion = () => version

function changed() {
  version++
  for (const listener of listeners) listener()
}

/** Books a space for "HH:MM-HH:MM" in someone's name. */
export function addBooking(spaceId: string, time: string, user: string) {
  const found = findSpace(spaceId)
  if (!found) return
  found.space.bookings = [...(found.space.bookings ?? []), { user, time, checkIn: 'Not yet' }].sort((a, b) =>
    a.time.localeCompare(b.time),
  )
  changed()
}

/** Checks a booking in now, by the space's sensor or by scanning its QR code. */
export function checkIn(spaceId: string, time: string, by: 'Sensor' | 'QR') {
  const found = findSpace(spaceId)
  if (!found?.space.bookings) return
  found.space.bookings = found.space.bookings.map((b) => (b.time === time ? { ...b, checkIn: `${by} at ${now}` } : b))
  changed()
}

/** Ends a booking now (checked out, released or nobody there), so the space is free again. */
export function endBooking(spaceId: string, time: string) {
  const found = findSpace(spaceId)
  if (!found?.space.bookings) return
  found.space.bookings = found.space.bookings.filter((b) => b.time !== time)
  changed()
}

/** Records that a space's sensor sent a message now. */
export function touchSensor(spaceId: string) {
  const found = findSpace(spaceId)
  if (!found?.space.sensor) return
  found.space.sensor = { ...found.space.sensor, lastSeen: now }
  changed()
}
