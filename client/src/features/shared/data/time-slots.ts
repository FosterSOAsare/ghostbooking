// Half-hour slots for the working day, "08:00" to "20:00".
export const timeSlots: string[] = Array.from({ length: 25 }, (_, i) => {
  const minutes = 8 * 60 + i * 30
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
})

// Sample "now" until the server provides it: the next free slot after 10:20.
export const defaultStart = '10:30'
export const defaultEnd = '11:30'

export const durations: { label: string; minutes: number }[] = [
  { label: '30 min', minutes: 30 },
  { label: '1 h', minutes: 60 },
  { label: '2 h', minutes: 120 },
]
