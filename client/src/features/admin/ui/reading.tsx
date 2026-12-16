import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { hhmm, useClock } from '../../shared/utils/clock'
import type { Sensor } from '../actions'
import { useSendUplink } from '../actions/queries'
import { bookingAt, choiceLabels, choicesFor, resultText, toUplink, type ReadingChoice } from '../utils/reading'

interface Props {
  /** The sensor that sends the reading. */
  sensor: Sensor | null
  buildingId: number
  onClose: () => void
}

/** Write a reading for a sensor, see it as JSON, and send it. Then shows what it did to the booking. */
export function ReadingModal({ sensor, buildingId, onClose }: Props) {
  useEffect(() => {
    if (!sensor) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sensor, onClose])

  return (
    <AnimatePresence>
      {sensor && (
        <motion.div
          key="reading-modal"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/40" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reading-title"
            className="relative max-h-full w-full max-w-lg overflow-y-auto bg-white p-4 sm:p-8 shadow-xl md:p-10"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          >
            <span className="absolute left-0 top-0 h-1 w-full bg-primary" />
            <Content sensor={sensor} buildingId={buildingId} onClose={onClose} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Content({ sensor, buildingId, onClose }: { sensor: Sensor; buildingId: number; onClose: () => void }) {
  const now = useClock()
  const booking = bookingAt(sensor, now)
  const choices = choicesFor(booking)
  const [chosen, setChoice] = useState<ReadingChoice | null>(null)
  // A booking can start or end while the popup is open, which changes the choices.
  const choice = chosen && choices.includes(chosen) ? chosen : choices[0]
  const [receivedAt] = useState(() => new Date().toISOString())
  const { mutate: send, data: sent, error, isPending } = useSendUplink()
  const uplink = toUplink(sensor, buildingId, choice, receivedAt)

  return (
    <>
      <p className="eyebrow text-primary">Simulate a reading</p>
      <h2 id="reading-title" className="mt-2 text-3xl">
        {sensor.deviceId}
      </h2>
      <p className="mt-1 text-sm text-gray-500">
        {sensor.spaceType === 'ROOM' ? 'Room' : 'Desk'} {sensor.spaceName} · {sensor.floor}
      </p>
      <p className="mt-1 text-sm text-gray-900">
        {booking
          ? `${booking.username} · ${hhmm.format(new Date(booking.startAt))}–${hhmm.format(new Date(booking.endAt))} · ${booking.awaySince ? `Away since ${hhmm.format(new Date(booking.awaySince))}` : booking.status === 'CHECKED_IN' ? 'Checked in' : 'Booked, not checked in'}`
          : 'No booking now'}
      </p>

      <p className="eyebrow mt-6 text-gray-400">What the sensor sees</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {choices.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={c === choice}
            disabled={!!sent || isPending}
            onClick={() => setChoice(c)}
            className={`eyebrow border px-4 py-2.5 transition-colors disabled:cursor-default ${
              c === choice
                ? 'border-primary bg-primary text-white'
                : 'border-gray-200 text-gray-600 enabled:hover:border-primary enabled:hover:text-primary disabled:opacity-40'
            }`}
          >
            {choiceLabels[c]}
          </button>
        ))}
      </div>

      <p className="eyebrow mt-6 text-gray-400">{sent ? 'Message sent' : 'Message to send'}</p>
      <pre className="mt-2 overflow-x-auto bg-gray-900 p-4 font-mono text-xs leading-relaxed text-gray-100">
        {JSON.stringify(uplink, null, 2)}
      </pre>

      {sent ? (
        <>
          <p className="eyebrow mt-6 text-gray-400">What it did</p>
          <p
            className={`mt-2 text-sm ${
              sent.result === 'CHECKED_IN' || sent.result === 'AWAY' ? 'font-semibold text-primary' : 'text-gray-900'
            }`}
          >
            {resultText[sent.result](booking?.username ?? 'Someone')}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-6 w-full border border-gray-300 px-6 py-3.5 text-[11px] font-bold uppercase tracking-widest text-gray-700 transition-colors hover:border-primary hover:text-primary"
          >
            Close
          </button>
        </>
      ) : (
        <>
          {error && <p className="mt-6 text-sm text-primary">{error.message}</p>}
          <button
            type="button"
            disabled={isPending}
            onClick={() => send(uplink)}
            className="mt-6 w-full cursor-pointer bg-primary px-6 py-3.5 text-[11px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black disabled:cursor-default disabled:opacity-50"
          >
            {isPending ? 'Sending…' : 'Send message'}
          </button>
        </>
      )}
    </>
  )
}
