import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { currentBooking, isCheckedIn } from '../../shared/data/availability'
import { findSpace } from '../../shared/data/buildings'
import { choiceLabels, choicesFor, messageFor, sendReading, type SimulatedReading } from '../data/sensors'

interface Props {
  /** The space whose sensor sends the reading. */
  spaceId: string | null
  onClose: () => void
}

/** Write a sensor reading for a space, see it as JSON, and send it. Then shows what it did to the booking. */
export function ReadingModal({ spaceId, onClose }: Props) {
  useEffect(() => {
    if (!spaceId) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [spaceId, onClose])

  return (
    <AnimatePresence>
      {spaceId && (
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
            className="relative w-full max-w-lg bg-white p-8 shadow-xl md:p-10"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          >
            <span className="absolute left-0 top-0 h-1 w-full bg-primary" />
            <Content key={spaceId} spaceId={spaceId} onClose={onClose} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Content({ spaceId, onClose }: { spaceId: string; onClose: () => void }) {
  const found = findSpace(spaceId)
  // Taken when the popup opens, so the booking still shows after a reading ends it.
  const [booking] = useState(() => (found ? currentBooking(found.space) : null))
  const [choices] = useState(() => (found ? choicesFor(found.space) : []))
  const [choice, setChoice] = useState(choices[0])
  const [sent, setSent] = useState<SimulatedReading | null>(null)

  if (!found?.space.sensor || !booking || !choice) return null
  const { building, floor, space } = found
  const message = sent?.message ?? messageFor(space, choice)!

  return (
    <>
      <p className="eyebrow text-primary">Simulate a reading</p>
      <h2 id="reading-title" className="mt-2 text-3xl">
        {message.deviceId}
      </h2>
      <p className="mt-1 text-sm text-gray-500">
        {space.type === 'ROOM' ? `Room ${space.name}` : `Desk ${space.name}`} · {building.name} · {floor.name}
      </p>
      <p className="mt-1 text-sm text-gray-900">
        {booking.user} · {booking.time} · {isCheckedIn(booking) ? 'Checked in' : 'Booked, not checked in'}
      </p>

      <p className="eyebrow mt-6 text-gray-400">What the sensor sees</p>
      <div className="mt-2 flex gap-2">
        {choices.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={c === choice}
            disabled={!!sent}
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
        {JSON.stringify(message, null, 2)}
      </pre>

      {sent ? (
        <>
          <p className="eyebrow mt-6 text-gray-400">What it did</p>
          <p className={`mt-2 text-sm ${sent.kind === 'change' ? 'font-semibold text-primary' : 'text-gray-900'}`}>
            {sent.result}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-8 w-full border border-gray-300 px-6 py-3.5 text-[11px] font-bold uppercase tracking-widest text-gray-700 transition-colors hover:border-primary hover:text-primary"
          >
            Close
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => setSent(sendReading(message))}
          className="mt-8 w-full bg-primary px-6 py-3.5 text-[11px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black"
        >
          Send message
        </button>
      )}
    </>
  )
}
