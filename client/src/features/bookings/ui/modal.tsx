import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'
import { LoadError, Loading } from '../../shared/ui/loading'
import { hhmm } from '../../shared/utils/clock'
import type { SpaceDetail } from '../actions'
import { useSpace } from '../actions/queries'
import type { BookableSpace, BookingModalProps } from '../types'
import { BookingForm } from './form'

const toBookable = (space: SpaceDetail): BookableSpace => ({
  id: space.id,
  name: space.name,
  type: space.type,
  seats: space.capacity ?? undefined,
  location: `${space.building.name} · ${space.floor.name}`,
  taken: space.taken.map((t) => `${hhmm.format(new Date(t.startAt))}-${hhmm.format(new Date(t.endAt))}`),
})

/** Books a desk or room. Design only for now: confirming shows the result but saves nothing. */
export function BookingModal({ open, spaceId, onClose }: BookingModalProps) {
  const { data, error, refetch } = useSpace(spaceId)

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
            className="relative max-h-full w-full max-w-lg overflow-y-auto bg-white shadow-xl"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          >
            <span className="absolute left-0 top-0 h-1 w-full bg-primary" />
            {data ? (
              // Keyed by id so the form resets when another space is opened
              <BookingForm key={data.id} space={toBookable(data)} onClose={onClose} />
            ) : (
              <div className="p-4 sm:p-8 md:p-10">
                {error ? (
                  <LoadError message={error.message} onRetry={() => refetch()} />
                ) : (
                  <Loading label="Loading space" />
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
