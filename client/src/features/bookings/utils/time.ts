import { timeSlots } from '../../shared/data/time-slots'

export const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3))
export const toTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
export const toRange = (time: string) => time.split('-').map(toMinutes) as [number, number]

/** 135 as "2 h 15 min", for text. */
export const toDuration = (m: number) =>
  [m >= 60 && `${Math.floor(m / 60)} h`, (m % 60 > 0 || m === 0) && `${m % 60} min`].filter(Boolean).join(' ')

export const nowInMinutes = () => {
  const now = new Date()
  return now.getHours() * 60 + now.getMinutes()
}

/** The quarter hour after "17:05": "17:15". A space counts as booked from the slot before its booking starts. */
export const nextSlot = (now: string) => toTime(Math.floor(toMinutes(now) / 15) * 15 + 15)

export const dayStart = toMinutes(timeSlots[0])
export const dayEnd = toMinutes(timeSlots[timeSlots.length - 1])

/** The first taken time that overlaps start-end, if any. */
export const clash = (taken: string[], start: number, end: number) =>
  taken.find((t) => {
    const [from, to] = toRange(t)
    return from < end && start < to
  })

/** The first free hour from the next slot after now, so the form doesn't open on a clash. */
export function firstFree(taken: string[]): [string, string] {
  const next = Math.floor(nowInMinutes() / 15) * 15 + 15
  for (let from = Math.max(next, dayStart); from < dayEnd; from += 15) {
    const to = Math.min(from + 60, dayEnd)
    if (!clash(taken, from, to)) return [toTime(from), toTime(to)]
  }
  // Nothing free before the day ends: the last slot, which the form will flag.
  return [toTime(dayEnd - 15), toTime(dayEnd)]
}

/** "14:30" today as an instant for the server, e.g. "2026-12-14T13:30:00.000Z". */
export function todayAt(time: string) {
  const date = new Date()
  date.setHours(Number(time.slice(0, 2)), Number(time.slice(3)), 0, 0)
  return date.toISOString()
}
