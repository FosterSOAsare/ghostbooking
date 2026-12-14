import { useEffect, useState } from 'react'

export const hhmm = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })

/** The time now as 14:05, kept current. Re-renders only when the minute changes. */
export function useClock() {
  const [time, setTime] = useState(() => hhmm.format(new Date()))
  useEffect(() => {
    const id = setInterval(() => setTime(hhmm.format(new Date())), 10_000)
    return () => clearInterval(id)
  }, [])
  return time
}
