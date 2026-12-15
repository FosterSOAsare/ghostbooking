import { useState } from 'react'
import { useCancelBooking } from '../actions/queries'

const button =
  'cursor-pointer border px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-colors disabled:cursor-wait disabled:opacity-60'

/** Cancels one of your bookings. Asks first, as a cancelled booking is deleted. */
export function CancelBooking({ bookingId }: { bookingId: number }) {
  const [asking, setAsking] = useState(false)
  const cancel = useCancelBooking()

  if (!asking) {
    return (
      <button
        type="button"
        onClick={() => setAsking(true)}
        className={`${button} border-gray-300 text-gray-700 hover:border-primary hover:text-primary`}
      >
        Cancel booking
      </button>
    )
  }

  return (
    <>
      <button
        type="button"
        disabled={cancel.isPending}
        onClick={() => cancel.mutate(bookingId)}
        className={`${button} border-primary bg-primary text-white hover:border-black hover:bg-black`}
      >
        {cancel.isPending ? 'Cancelling…' : 'Yes, cancel'}
      </button>
      <button
        type="button"
        disabled={cancel.isPending}
        onClick={() => setAsking(false)}
        className={`${button} border-gray-300 text-gray-700 hover:border-primary hover:text-primary`}
      >
        Keep it
      </button>
      {cancel.error && <p className="w-full text-xs text-primary">{cancel.error.message}</p>}
    </>
  )
}
