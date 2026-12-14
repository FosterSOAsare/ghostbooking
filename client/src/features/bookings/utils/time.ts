import { timeSlots } from '../../shared/data/time-slots'

export const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3))
export const toTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
export const toRange = (time: string) => time.split('-').map(toMinutes) as [number, number]

export const nowInMinutes = () => {
  const now = new Date()
  return now.getHours() * 60 + now.getMinutes()
}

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
  const nextSlot = Math.floor(nowInMinutes() / 15) * 15 + 15
  for (let from = Math.max(nextSlot, dayStart); from < dayEnd; from += 15) {
    const to = Math.min(from + 60, dayEnd)
    if (!clash(taken, from, to)) return [toTime(from), toTime(to)]
  }
  // Nothing free before the day ends: the last slot, which the form will flag.
  return [toTime(dayEnd - 15), toTime(dayEnd)]
}
