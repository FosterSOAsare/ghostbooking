import type { Space } from './floors'

// Sample "now" until the server provides it; statuses on the map describe this moment.
export const now = '10:20'
const dayEnd = '20:00'

const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3))

/**
 * What happens next to a space today, so a status that only describes now still helps someone booking ahead.
 * Free spaces say how long they stay free: "Until 14:00" or "All day".
 * Every other status says when the space is free again: "Free from 11:00" or "Fully booked today".
 */
export function nextChange(space: Space): string | null {
  if (space.state === 'UNAVAILABLE') return null
  const slots = (space.bookings ?? [])
    .map((b) => b.time.split('-'))
    .sort((a, b) => a[0].localeCompare(b[0]))

  if (space.state === 'FREE') {
    const next = slots.find(([from]) => from > now)
    return next ? `Until ${next[0]}` : 'All day'
  }

  // Start at the booking happening now, or the next one for a space booked later,
  // then follow back-to-back bookings until there is a gap.
  let booking = slots.find(([from, to]) => from <= now && now < to) ?? slots.find(([from]) => from > now)
  if (!booking) return null
  let t = now
  while (booking) {
    t = booking[1]
    booking = slots.find(([from, to]) => from <= t && t < to)
  }
  return toMinutes(t) >= toMinutes(dayEnd) ? 'Fully booked today' : `Free from ${t}`
}
