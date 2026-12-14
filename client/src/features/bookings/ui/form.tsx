import { motion } from 'motion/react'
import { useState } from 'react'
import { timeSlots } from '../../shared/data/time-slots'
import type { BookableSpace, BookingModalProps } from '../types'
import { clash, firstFree, toMinutes, toTime } from '../utils/time'
import { DayBar } from './day'

const inputClass =
  'w-full border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 focus:border-primary focus:outline-none'
const labelClass = 'eyebrow mb-2 block text-gray-400'

/** The booking form for one space, then the confirmation once booked. */
export function BookingForm({
  space,
  onConfirm,
  onClose,
}: {
  space: BookableSpace
  onConfirm: BookingModalProps['onConfirm']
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
