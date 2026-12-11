import { motion } from 'motion/react'
import type { Space } from '../data/sample-data'
import { stateStyles } from '../data/states'

interface Props {
  space: Space
  selected: boolean
  onSelect: (id: string) => void
}

// Animated by the plan, which staggers the tiles in one after another.
const appear = {
  hidden: { opacity: 0, scale: 0.8, y: 8 },
  show: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring' as const, stiffness: 400, damping: 26 } },
}

export function Tile({ space, selected, onSelect }: Props) {
  const style = stateStyles[space.state]
  const isRoom = space.type === 'ROOM'

  return (
    <motion.button
      variants={appear}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.96 }}
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(space.id)}
      className={`relative flex w-full flex-col justify-between text-left transition-shadow hover:shadow-md ${
        isRoom ? 'h-full p-4' : 'h-16 px-1.5 py-2'
      } ${style.className} ${selected ? 'outline-2 outline-offset-2 outline-charcoal' : ''}`}
    >
      <span className="flex items-start justify-between gap-1">
        <span className={`whitespace-nowrap font-marcellus leading-tight ${isRoom ? 'text-lg' : 'text-sm'}`}>{space.name}</span>
        {!space.sensor && (
          <span className="border border-current px-0.5 text-[8px] font-bold tracking-widest opacity-60">QR</span>
        )}
      </span>

      <span className="flex items-center gap-1">
        {(space.state === 'NO_SHOW' || space.state === 'UNKNOWN') && (
          <span aria-hidden="true" className="text-[10px] font-bold">
            !
          </span>
        )}
        <span className="truncate text-[9px] font-bold uppercase tracking-wider">{style.label}</span>
        {isRoom && <span className="ml-auto text-[11px] opacity-70">{space.seats} seats</span>}
      </span>
    </motion.button>
  )
}
