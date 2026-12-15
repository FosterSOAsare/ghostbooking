import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router'
import type { FloorSpace } from '../../floor-plan/actions'
import { Dial } from '../../shared/ui/dial'
import { hhmm, useClock } from '../../shared/utils/clock'
import { useCheckIn, useCheckOut } from '../actions/queries'
import { toDuration, toMinutes, toTime } from '../utils/time'

type Step = 'none' | 'early' | 'open' | 'missed' | 'in' | 'out' | 'over'

const button =
  'block w-full cursor-pointer px-6 py-5 text-center text-xs font-bold uppercase tracking-widest transition-colors disabled:cursor-wait disabled:opacity-60'
const primary = `${button} bg-primary text-white hover:bg-black`
const secondary = `${button} border border-charcoal/30 text-charcoal hover:border-primary hover:text-primary`

// Once you are in, the same stone as a checked-in space on the map.
const background = (step: Step) => (step === 'in' ? 'border-stone-300 bg-[#ebe8e3]' : 'border-gray-200 bg-white')

/** The space you scanned: your booking on a clock face, and the one thing to do about it now. */
export function CheckInCard({ space }: { space: FloorSpace }) {
  const clock = useClock()
  const now = toMinutes(clock)
  const checkIn = useCheckIn()
  const checkOut = useCheckOut()

  const booking = space.yourBooking
  const start = booking ? toMinutes(hhmm.format(new Date(booking.startAt))) : 0
  const end = booking ? toMinutes(hhmm.format(new Date(booking.endAt))) : 0
  const closes = start + 15
  const kind = space.type === 'ROOM' ? 'room' : 'desk'

  let step: Step = 'open'
  if (!booking) step = checkOut.isSuccess ? 'out' : 'none'
  else if (end <= now) step = 'over'
  else if (booking.status === 'CHECKED_IN') step = 'in'
  else if (now < start) step = 'early'
  else if (now >= closes) step = 'missed'

  // big and small go inside the dial, title and detail below it.
  const text: Record<Step, { big: string; small: string; title: string; detail: string }> = {
    none: {
      big: space.status === 'AVAILABLE' ? 'Free' : 'Taken',
      small: space.description,
      title: 'You have no booking here',
      detail: `Book this ${kind} first, then scan the code again when your time starts.`,
    },
    early: {
      big: toDuration(start - now),
      small: 'until check-in',
      title: `You're early`,
      detail: `Check in between ${toTime(start)} and ${toTime(closes)}. Scan the code again then.`,
    },
    open: {
      big: toDuration(closes - now),
      small: 'left to check in',
      title: 'Are you here?',
      detail: `Check in before ${toTime(closes)}, or the ${kind} is released for someone else.`,
    },
    missed: {
      big: 'Closed',
      small: `since ${toTime(closes)}`,
      title: 'You missed check-in',
      detail: 'You can only check in during the first 15 minutes of a booking.',
    },
    in: {
      big: toDuration(end - now),
      small: `left, until ${toTime(end)}`,
      title: `You're checked in`,
      detail: `Leaving early? Check out so someone else can use the ${kind}.`,
    },
    out: { big: 'Free', small: 'for someone else', title: `You're checked out`, detail: 'Thanks for giving it back.' },
    over: { big: 'Over', small: `since ${toTime(end)}`, title: 'Your booking is over', detail: 'Need more time? Find another space.' },
  }
  const { big, small, title, detail } = text[step]
  const error = step === 'open' ? checkIn.error : step === 'in' ? checkOut.error : null

  // The 15 minutes to check in, at their place on the clock. Only within the hour before, or they'd look like now.
  const showsClock = step === 'open' || step === 'missed' || (step === 'early' && start - now < 45)
  const tick = (minute: number) => {
    if (step === 'in') return minute >= ((now - start) / (end - start)) * 60 ? 'stroke-primary' : 'stroke-stone-300'
    const intoWindow = (minute - (start % 60) + 60) % 60
    if (!showsClock || intoWindow >= 15) return 'stroke-gray-200'
    return step !== 'missed' && intoWindow >= now - start ? 'stroke-primary' : 'stroke-gray-400'
  }

  return (
    <article
      className={`flex grow flex-col border-y px-6 py-6 text-center transition-colors duration-500 md:grid md:grow-0 md:grid-cols-2 md:grid-rows-[auto_1fr] md:gap-x-16 md:border md:p-14 md:text-left ${background(step)}`}
    >
      <div>
        <p className="flex justify-between gap-4 text-sm text-gray-600">
          <span>
            {space.building} · {space.floor}
          </span>
          <span className="tabular-nums">{clock}</span>
        </p>
        <h1 className="mt-5 break-words text-6xl leading-none md:mt-8 md:text-8xl">{space.name}</h1>
        <p className="mt-3 text-sm text-gray-600 md:mt-5 md:text-base">
          {space.type === 'ROOM' ? `Room · ${space.capacity} seats` : 'Desk'}
          {booking && (
            <span className="font-semibold tabular-nums text-gray-900">
              {' '}
              · {toTime(start)}–{toTime(end)}
            </span>
          )}
        </p>
      </div>

      {/* Between the name and the button on a phone; beside them on a wide screen */}
      <div className="my-7 flex items-center justify-center md:col-start-2 md:row-span-2 md:row-start-1 md:my-0">
        <Dial tick={tick} hand={showsClock ? now % 60 : undefined} className="w-60 md:w-full md:max-w-96">
          <span className={`font-marcellus leading-none text-gray-900 ${big.length > 6 ? 'text-3xl md:text-5xl' : 'text-4xl md:text-6xl'}`}>{big}</span>
          <span className="mt-2 text-sm text-gray-600 md:mt-3 md:text-base">{small}</span>
        </Dial>
      </div>

      <div aria-live="polite" className="flex grow flex-col md:mt-12">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            className="flex grow flex-col"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <h2 className="text-2xl md:text-3xl">{title}</h2>
            <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-gray-600 md:mx-0 md:max-w-sm md:text-base">{detail}</p>

            {/* At the bottom of a phone, under the thumb */}
            <div className="mt-auto pt-7 md:pt-12">
              {error && (
                <p role="alert" className="mb-4 border-l-2 border-primary bg-white p-3 text-left text-sm text-primary">
                  {error.message}
                </p>
              )}
              {step === 'open' && booking && (
                <button type="button" disabled={checkIn.isPending} onClick={() => checkIn.mutate(booking.id)} className={primary}>
                  {checkIn.isPending ? 'Checking in…' : 'Check in'}
                </button>
              )}
              {step === 'in' && booking && (
                <button type="button" disabled={checkOut.isPending} onClick={() => checkOut.mutate(booking.id)} className={secondary}>
                  {checkOut.isPending ? 'Checking out…' : 'Check out'}
                </button>
              )}
              {step === 'none' && (
                <Link to={`/bookings?space=${space.id}&building=${space.buildingId}&floor=${space.floorId}`} className={primary}>
                  Book this {kind}
                </Link>
              )}
              {step === 'early' && (
                <Link to="/bookings?mine=true" className={secondary}>
                  Open My spaces
                </Link>
              )}
              {(step === 'missed' || step === 'over' || step === 'out') && (
                <Link to={`/map?building=${space.buildingId}&floor=${space.floorId}`} className={secondary}>
                  Find another space
                </Link>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </article>
  )
}
