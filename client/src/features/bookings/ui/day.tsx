import { motion } from 'motion/react'
import { timeSlots } from '../../shared/data/time-slots'
import { dayEnd, dayStart, toMinutes, toRange } from '../utils/time'

const pct = (m: number) => `${((m - dayStart) / (dayEnd - dayStart)) * 100}%`

/** Today from 08:00 to 20:00: booked times shaded, the chosen time outlined. */
export function DayBar({ taken, start, end, clashing }: { taken: string[]; start: number; end: number; clashing: boolean }) {
  // A label every two hours
  const hours = timeSlots.filter((t) => toMinutes(t) % 120 === 0)
  return (
    <div>
      <p className="eyebrow mb-2 block text-gray-400">Today</p>
      <div className="relative h-9 border border-gray-200 bg-white">
        {hours.slice(1, -1).map((t) => (
          <span key={t} className="absolute inset-y-0 w-px bg-gray-100" style={{ left: pct(toMinutes(t)) }} />
        ))}
        {taken.map((t) => {
          const [from, to] = toRange(t)
          return (
            <span
              key={t}
              title={`Booked ${t}`}
              className="absolute inset-y-0 bg-gray-300"
              style={{ left: pct(from), width: `calc(${pct(to)} - ${pct(from)})` }}
            />
          )
        })}
        {end > start && (
          <motion.span
            className={`absolute -inset-y-px border-2 ${clashing ? 'border-primary bg-primary/20' : 'border-primary bg-primary/10'}`}
            animate={{ left: pct(start), width: `calc(${pct(end)} - ${pct(start)})` }}
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
          />
        )}
      </div>
      <div className="relative mt-1 h-4 text-[10px] tabular-nums text-gray-400">
        {hours.map((t, i) => (
          <span
            key={t}
            className={`absolute ${i === 0 ? '' : i === hours.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}`}
            style={{ left: pct(toMinutes(t)) }}
          >
            {t.slice(0, 2)}
          </span>
        ))}
      </div>
      <p className="mt-2 flex items-center gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 bg-gray-300" /> Booked
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 border-2 border-primary bg-primary/10" /> Your time
        </span>
        {taken.length === 0 && <span>Free all day</span>}
      </p>
    </div>
  )
}
