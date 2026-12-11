import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { spaceOptions } from '../../shared/data/bookings'
import { defaultEnd, defaultStart, durations, timeSlots } from '../../shared/data/time-slots'

export interface BookableSpace {
  id: string
  name: string
  type: 'DESK' | 'ROOM'
  seats?: number
  /** Where it is, e.g. "Euralille Tower · Floor 3". */
  location: string
  /** Times already booked today, e.g. "10:00-11:00". */
  taken: string[]
}

interface Props {
  open: boolean
  /** The space being booked; null until one is picked in the modal. */
  space: BookableSpace | null
  onSpaceChange: (id: string) => void
  /** Called when the booking is confirmed, with the chosen time. */
  onConfirm: (time: { start: string; end: string }) => void
  onClose: () => void
}

const inputClass =
  'w-full border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 focus:border-primary focus:outline-none'
const labelClass = 'eyebrow mb-2 block text-gray-400'

const toMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3))
const toTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const toRange = (time: string) => time.split('-').map(toMinutes) as [number, number]

const dayStart = toMinutes(timeSlots[0])
const dayEnd = toMinutes(timeSlots[timeSlots.length - 1])
const pct = (m: number) => `${((m - dayStart) / (dayEnd - dayStart)) * 100}%`

/** The first taken time that overlaps start-end, if any. */
const clash = (taken: string[], start: number, end: number) =>
  taken.find((t) => {
    const [from, to] = toRange(t)
    return from < end && start < to
  })

/** The first free hour from the default start, so the form doesn't open on a clash. */
function firstFree(taken: string[]): [string, string] {
  for (const t of timeSlots) {
    const from = toMinutes(t)
    if (from < toMinutes(defaultStart) || from + 60 > dayEnd) continue
    if (!clash(taken, from, from + 60)) return [t, toTime(from + 60)]
  }
  return [defaultStart, defaultEnd]
}

/** Books a desk or room. Design only for now: confirming shows the result but saves nothing. */
export function BookingModal({ open, space, onSpaceChange, onConfirm, onClose }: Props) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="booking-modal"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/40" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-title"
            className="relative w-full max-w-lg bg-white shadow-xl"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          >
            <span className="absolute left-0 top-0 h-1 w-full bg-primary" />
            {space ? (
              // Keyed by id so the form resets when another space is picked
              <Content key={space.id} space={space} onSpaceChange={onSpaceChange} onConfirm={onConfirm} onClose={onClose} />
            ) : (
              <Picker onSpaceChange={onSpaceChange} onClose={onClose} />
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Every desk and room, grouped by building and floor. Unavailable ones can't be picked. */
function SpaceSelect({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <div>
      <label htmlFor="booking-space" className={labelClass}>
        Space
      </label>
      <select id="booking-space" value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
        <option value="" disabled>
          Choose a desk or room
        </option>
        {spaceOptions.map((group) => (
          <optgroup key={group.group} label={group.group}>
            {group.options.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  )
}

/** Opened from "New booking": pick a space first, then the full form appears. */
function Picker({ onSpaceChange, onClose }: { onSpaceChange: (id: string) => void; onClose: () => void }) {
  return (
    <div className="p-8 md:p-10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow text-gray-500">New booking · Today</p>
          <h2 id="booking-title" className="mt-2 text-3xl">
            Choose a space
          </h2>
          <p className="mt-2 text-sm text-gray-600">Pick a desk or room to see when it is free today.</p>
        </div>
        <button type="button" onClick={onClose} className="eyebrow text-gray-400 hover:text-primary" aria-label="Close">
          ✕
        </button>
      </div>
      <div className="mt-8">
        <SpaceSelect value="" onChange={onSpaceChange} />
      </div>
    </div>
  )
}

function Content({
  space,
  onSpaceChange,
  onConfirm,
  onClose,
}: {
  space: BookableSpace
  onSpaceChange: (id: string) => void
  onConfirm: Props['onConfirm']
  onClose: () => void
}) {
  const [start, setStart] = useState(() => firstFree(space.taken)[0])
  const [end, setEnd] = useState(() => firstFree(space.taken)[1])
  const [people, setPeople] = useState(space.seats ? Math.min(2, space.seats) : 1)
  const [title, setTitle] = useState('')
  const [booked, setBooked] = useState(false)

  const isRoom = space.type === 'ROOM'
  const taken = clash(space.taken, toMinutes(start), toMinutes(end))
  const timeError =
    toMinutes(end) <= toMinutes(start)
      ? 'End must be after start.'
      : taken
        ? `${space.name} is already booked ${taken.replace('-', '–')}.`
        : null
  const peopleError =
    isRoom && space.seats && people > space.seats ? `${space.name} only has ${space.seats} seats.` : null
  const canBook = !timeError && !peopleError && people > 0

  if (booked) {
    return (
      <div className="p-8 text-center md:p-10">
        <motion.span
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 15 }}
        >
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </motion.span>
        <p className="eyebrow mt-6 text-primary">Booked</p>
        <h2 id="booking-title" className="mt-2 text-3xl">
          {space.name}
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Today · {start}-{end}
          {isRoom && ` · ${people} ${people === 1 ? 'person' : 'people'}`}
        </p>
        {title && <p className="mt-1 text-sm text-gray-500">“{title}”</p>}
        <p className="mx-auto mt-6 max-w-sm border-l-2 border-amber-500 bg-amber-50 p-4 text-left text-sm text-amber-900">
          Check in by {toTime(toMinutes(start) + 15)}, by sensor or QR code, or the {isRoom ? 'room' : 'desk'} is
          released for someone else.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-8 w-full bg-primary px-7 py-4 text-[11px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black"
        >
          Done
        </button>
      </div>
    )
  }

  return (
    <form
      className="p-8 md:p-10"
      onSubmit={(e) => {
        e.preventDefault()
        if (!canBook) return
        onConfirm({ start, end })
        setBooked(true)
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow text-gray-500">New booking · Today</p>
          <h2 id="booking-title" className="mt-2 text-3xl">
            Book {space.name}
          </h2>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-600">
            <span>{space.location}</span>
            {isRoom && (
              <span className="flex items-center gap-1 font-semibold text-gray-900">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-primary" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" strokeLinecap="round" />
                </svg>
                {space.seats} seats
              </span>
            )}
          </p>
        </div>
        <button type="button" onClick={onClose} className="eyebrow text-gray-400 hover:text-primary" aria-label="Close">
          ✕
        </button>
      </div>

      <div className="mt-8 space-y-5">
        <SpaceSelect value={space.id} onChange={onSpaceChange} />
        <DayBar taken={space.taken} start={toMinutes(start)} end={toMinutes(end)} clashing={!!taken} />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="booking-start" className={labelClass}>
              Start
            </label>
            <select id="booking-start" value={start} onChange={(e) => setStart(e.target.value)} className={inputClass}>
              {timeSlots.slice(0, -1).map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="booking-end" className={labelClass}>
              End
            </label>
            <select id="booking-end" value={end} onChange={(e) => setEnd(e.target.value)} className={inputClass}>
              {timeSlots.slice(1).map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick durations from the start time */}
        <div className="flex gap-2">
          {durations.map((d) => {
            const target = toTime(Math.min(toMinutes(start) + d.minutes, toMinutes(timeSlots[timeSlots.length - 1])))
            const active = target === end
            return (
              <button
                key={d.label}
                type="button"
                onClick={() => setEnd(target)}
                className={`border px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-colors ${
                  active ? 'border-primary bg-primary/5 text-primary' : 'border-gray-200 text-gray-500 hover:border-primary hover:text-primary'
                }`}
              >
                {d.label}
              </button>
            )
          })}
        </div>
        {timeError && <p className="text-sm text-primary">{timeError}</p>}

        {isRoom && (
          <div>
            <label htmlFor="booking-people" className={labelClass}>
              People
            </label>
            <input
              id="booking-people"
              type="number"
              min={1}
              max={space.seats}
              value={people}
              onChange={(e) => setPeople(Number(e.target.value))}
              className={inputClass}
            />
            {peopleError ? (
              <p className="mt-2 text-sm text-primary">{peopleError}</p>
            ) : (
              <p className="mt-2 text-xs text-gray-500">Up to {space.seats} people.</p>
            )}
          </div>
        )}

        {isRoom && (
          <div>
            <label htmlFor="booking-title-input" className={labelClass}>
              Meeting name <span className="normal-case tracking-normal text-gray-300">(optional)</span>
            </label>
            <input
              id="booking-title-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Sprint review"
              className={inputClass}
            />
          </div>
        )}
      </div>

      <div className="mt-8 flex gap-3">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 border border-gray-300 px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-gray-700 transition-colors hover:border-primary hover:text-primary"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!canBook}
          className="flex-[2] bg-primary px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-40"
        >
          Confirm booking
        </button>
      </div>
    </form>
  )
}

/** Today from 08:00 to 20:00: booked times shaded, the chosen time outlined. */
function DayBar({ taken, start, end, clashing }: { taken: string[]; start: number; end: number; clashing: boolean }) {
  // A label every two hours
  const hours = timeSlots.filter((t) => toMinutes(t) % 120 === 0)
  return (
    <div>
      <p className={labelClass}>Today</p>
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
