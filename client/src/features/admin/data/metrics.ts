import { stateOf } from '../../shared/data/availability'
import type { Booking } from '../../shared/data/bookings'
import { buildings } from '../../shared/data/buildings'
import { timeSlots } from '../../shared/data/time-slots'
import type { SpaceState } from '../../shared/data/states'

// Figures for the admin overview, worked out from the same sample data as the map (at 10:20).
// Functions rather than constants, so they follow bookings made or ended since the page loaded.

export interface BuildingStats {
  id: string
  name: string
  total: number
  counts: Record<SpaceState, number>
}

const empty = (): Record<SpaceState, number> => ({ AVAILABLE: 0, BOOKED: 0, CHECKED_IN: 0 })

export const buildingStats = (): BuildingStats[] => buildings.map((b) => {
  const spaces = b.floors.flatMap((f) => f.spaces)
  const counts = empty()
  for (const s of spaces) counts[stateOf(s)]++
  return { id: b.id, name: b.name, total: spaces.length, counts }
})

export function siteStats() {
  const allSpaces = buildings.flatMap((b) => b.floors.flatMap((f) => f.spaces))
  return {
  spaces: allSpaces.length,
  counts: buildingStats().reduce((acc, b) => {
    for (const k of Object.keys(acc) as SpaceState[]) acc[k] += b.counts[k]
    return acc
  }, empty()),
  /** Spaces with a sensor check people in on their own; the rest need a QR code. */
  sensors: allSpaces.filter((s) => s.sensor).length,
  }
}

/** Today's bookings split by where they are now: checked in, started with nobody there, or not started yet. */
export function bookingSplit(bookings: Booking[]) {
  return {
    checkedIn: bookings.filter((b) => b.status === 'CHECKED_IN').length,
    waiting: bookings.filter((b) => b.status === 'BOOKED' && b.current).length,
    later: bookings.filter((b) => b.status === 'BOOKED' && !b.current).length,
  }
}

/** Of the bookings that have started, how many people actually checked in. */
export function checkInRate(bookings: Booking[]) {
  const started = bookings.filter((b) => b.current)
  const checkedIn = started.filter((b) => b.status === 'CHECKED_IN').length
  return { started: started.length, checkedIn }
}

const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3))

/** How many spaces are booked at each quarter hour of the day (08:00 to 20:00), for the day chart. */
export function bookedThroughDay(bookings: Booking[]) {
  const ranges = bookings.map((b) => b.time.split(/[-–]/).map(toMinutes))
  return timeSlots.map((t) => {
    const m = toMinutes(t)
    return { minute: m, booked: ranges.filter(([from, to]) => from <= m && m < to).length }
  })
}
