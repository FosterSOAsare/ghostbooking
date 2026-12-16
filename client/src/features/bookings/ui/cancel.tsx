import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { hhmm, useClock } from '../../shared/utils/clock'
import { useCancelBooking } from '../actions/queries'

interface Props {
  bookingId: number
  endAt: string
  /** What the modal says is being cancelled. */
  name: string
  location: string
  time: string
}

/** Cancels your booking, until it is over. A modal asks first, as a cancelled booking is deleted. */
export function CancelBooking({ bookingId, endAt, name, location, time }: Props) {
  const [open, setOpen] = useState(false)
  const cancel = useCancelBooking()
  const { isPending, reset } = cancel
  const now = useClock()

  useEffect(() => {
    if (!open || isPending) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, isPending])

  if (hhmm.format(new Date(endAt)) <= now) return null

  const close = () => {
    if (!isPending) setOpen(false)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          reset()
          setOpen(true)
        }}
        className="cursor-pointer border border-gray-300 px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-700 transition-colors hover:border-primary hover:text-primary"
      >
        Cancel booking
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="cancel-modal"
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black/40" onClick={close} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="cancel-title"
              className="relative max-h-full w-full max-w-md overflow-y-auto bg-white p-4 sm:p-8 shadow-xl"
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            >
              <span className="absolute left-0 top-0 h-1 w-full bg-primary" />
              <p className="eyebrow text-gray-500">Cancel booking</p>
              <h2 id="cancel-title" className="mt-2 text-3xl">
                Cancel {name}?
              </h2>
              <p className="mt-2 text-sm text-gray-600">{location}</p>
              <p className="mt-1 text-sm font-semibold tabular-nums text-gray-900">Today · {time}</p>
              <p className="mt-4 text-sm text-gray-500">The space will be free for someone else to book.</p>
              {cancel.error && <p className="mt-4 text-sm text-primary">{cancel.error.message}</p>}

              <div className="mt-6 flex gap-3 sm:mt-8">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={close}
                  className="flex-1 cursor-pointer border border-gray-300 px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-gray-700 transition-colors hover:border-primary hover:text-primary disabled:cursor-wait disabled:opacity-60"
                >
                  Keep it
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => cancel.mutate(bookingId)}
                  className="flex-1 cursor-pointer bg-primary px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black disabled:cursor-wait disabled:opacity-60"
                >
                  {isPending ? 'Cancelling…' : 'Yes, cancel'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
