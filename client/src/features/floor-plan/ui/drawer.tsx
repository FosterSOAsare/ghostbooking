import { AnimatePresence, motion } from 'motion/react'
import { useCallback, useEffect } from 'react'
import { useFloorPlan } from '../context/floor-plan'
import { Details } from './details'

/** Slides the open space's details in from the right. Escape or a click outside closes it. */
export function Drawer() {
  const { space, openSpace, book } = useFloorPlan()
  const onClose = useCallback(() => openSpace(null), [openSpace])

  useEffect(() => {
    if (!space) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [space, onClose])

  return (
    <AnimatePresence>
      {space && (
        <>
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-40 bg-black/20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            key="panel"
            role="dialog"
            aria-modal="true"
            aria-label={space.name}
            className="fixed right-0 top-0 z-50 h-full w-full max-w-md overflow-y-auto bg-white"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          >
            <button
              type="button"
              onClick={onClose}
              className="eyebrow absolute right-4 top-4 sm:right-6 sm:top-6 z-10 text-gray-500 hover:text-primary"
            >
              Close ✕
            </button>
            <Details space={space} onBook={() => book(space)} />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
