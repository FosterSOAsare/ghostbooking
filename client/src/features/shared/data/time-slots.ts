// 15-minute slots for the working day, "08:00" to "20:00".
export const timeSlots: string[] = Array.from({ length: 49 }, (_, i) => {
  const minutes = 8 * 60 + i * 15
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
})
