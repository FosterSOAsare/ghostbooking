import { motion } from 'motion/react'
import type { BookableSpace } from '../types'
import { toMinutes, toTime } from '../utils/time'

interface Props {
  space: BookableSpace
  start: string
  end: string
  people: number
  title: string
  onClose: () => void
}

/** Shown once a booking is confirmed: when it is and the check-in deadline. */
export function Booked({ space, start, end, people, title, onClose }: Props) {
  const isRoom = space.type === 'ROOM'
  return (
    <div className="p-4 text-center sm:p-8 md:p-10">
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
        Check in between {start} and {toTime(toMinutes(start) + 15)}, by sensor or QR code, or the {isRoom ? 'room' : 'desk'} is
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
