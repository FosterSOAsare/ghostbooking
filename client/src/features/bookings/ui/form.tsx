import { useState } from 'react'
import { timeSlots } from '../../shared/data/time-slots'
import { useCreateBooking } from '../actions/queries'
import type { BookableSpace } from '../types'
import { clash, dayEnd, firstFree, nowInMinutes, todayAt, toMinutes, toTime } from '../utils/time'
import { Booked } from './booked'
import { DayBar } from './day'

const inputClass =
  'w-full border border-gray-200 bg-white px-4 py-3 text-base text-gray-900 sm:text-sm focus:border-primary focus:outline-none'
const labelClass = 'eyebrow mb-2 block text-gray-400'

/** The booking form for one space, then the confirmation once booked. */
export function BookingForm({ space, onClose }: { space: BookableSpace; onClose: () => void }) {
  const createBooking = useCreateBooking()
  const [start, setStart] = useState(() => firstFree(space.taken)[0])
  const [end, setEnd] = useState(() => firstFree(space.taken)[1])
  const [people, setPeople] = useState(space.seats ? Math.min(2, space.seats) : 1)
  const [title, setTitle] = useState('')
  const [booked, setBooked] = useState(false)
  // Every field starts filled in, so ticking this is what stops a booking by accident.
  const [agreed, setAgreed] = useState(false)
  // A time that can't be booked is said at once. The other errors wait for Confirm, then follow each change.
  const [submitted, setSubmitted] = useState(false)

  // Only times from now on: start no earlier than now, end after the start.
  const startSlots = timeSlots.slice(0, -1).filter((t) => toMinutes(t) >= nowInMinutes())
  const endSlots = timeSlots.slice(1).filter((t) => toMinutes(t) > toMinutes(start))

  // A start at or past the end would leave End on a time it no longer lists, so End moves to an hour later.
  const changeStart = (next: string) => {
    setStart(next)
    if (toMinutes(end) <= toMinutes(next)) setEnd(toTime(Math.min(toMinutes(next) + 60, dayEnd)))
    createBooking.reset()
  }

  // The server's refusal was about the old time, so a new one clears it.
  const changeEnd = (next: string) => {
    setEnd(next)
    createBooking.reset()
  }

  const isRoom = space.type === 'ROOM'
  const taken = clash(space.taken, toMinutes(start), toMinutes(end))
  const timeError =
    toMinutes(start) < nowInMinutes()? `${start} has already passed. Pick a later start.`
      : toMinutes(end) <= toMinutes(start) ? 'End must be after start.' : taken ? `${space.name} is already booked ${taken.replace('-', '-')}.`: null;

  const peopleError = !isRoom
    ? null
    : !(people >= 1)
      ? 'At least 1 person.'
      : space.seats && people > space.seats
        ? `${space.name} only has ${space.seats} seats.`
        : null
  const agreeError = agreed ? null : 'Tick the box to confirm.'
  const canBook = !timeError && !peopleError && !agreeError

  if (booked) return <Booked space={space} start={start} end={end} people={people} title={title} onClose={onClose} />

  return (
    <form
      className="p-4 sm:p-8 md:p-10"
      onSubmit={(e) => {
        e.preventDefault()
        setSubmitted(true)
        if (!canBook || createBooking.isPending) return
        createBooking.mutate(
          { spaceId: space.id, startAt: todayAt(start), endAt: todayAt(end) },
          { onSuccess: () => setBooked(true) },
        )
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

      <div className="mt-6 space-y-5 sm:mt-8">
        <DayBar taken={space.taken} start={toMinutes(start)} end={toMinutes(end)} clashing={!!taken} />

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="booking-start" className={labelClass}>
              Start
            </label>
            <select id="booking-start" value={start} onChange={(e) => changeStart(e.target.value)} className={inputClass}>
              {startSlots.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="booking-end" className={labelClass}>
              End
            </label>
            <select id="booking-end" value={end} onChange={(e) => changeEnd(e.target.value)} className={inputClass}>
              {endSlots.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Not while booking: a live update can list this very booking as taken before the answer arrives. */}
        {timeError && !createBooking.isPending && (
          <p role="alert" className="text-sm text-primary">
            {timeError}
          </p>
        )}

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
            {submitted && peopleError ? (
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

        <div>
          <label className="flex cursor-pointer items-start gap-3 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-primary"
            />
            <span>
              I'll check in between {start} and {toTime(toMinutes(start) + 15)}, by sensor or QR code. If I don't, the{' '}
              {isRoom ? 'room' : 'desk'} is released for someone else.
            </span>
          </label>
          {submitted && agreeError && <p className="mt-2 text-sm text-primary">{agreeError}</p>}
        </div>
      </div>

      <div className="mt-6 flex gap-3 sm:mt-8">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 border border-gray-300 px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-gray-700 transition-colors hover:border-primary hover:text-primary"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={createBooking.isPending}
          className="flex-[2] bg-primary px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black disabled:cursor-wait disabled:opacity-60"
        >
          {createBooking.isPending ? 'Booking…' : 'Confirm booking'}
        </button>
      </div>
      {/* The server's answer when it refuses, e.g. someone else just booked this time. */}
      {createBooking.error && <p className="mt-4 text-sm text-primary">{createBooking.error.message}</p>}
    </form>
  )
}
