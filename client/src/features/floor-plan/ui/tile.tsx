import { motion } from 'motion/react'
import type { Space } from '../../shared/data/floors'
import { nextChange } from '../../shared/data/availability'
import { stateStyles } from '../../shared/data/states'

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

/** A meeting table with one chair per seat, split across both sides. */
function Seats({ seats }: { seats: number }) {
  const top = Math.ceil(seats / 2)
  const bottom = Math.floor(seats / 2)
  const row = (n: number) => (
    <span className="flex justify-center gap-1">
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className="h-1.5 w-2 rounded-sm bg-current opacity-40" />
      ))}
    </span>
  )
  return (
    <span aria-hidden="true" className="flex flex-col items-center gap-0.5">
      {row(top)}
      <span className="h-3 rounded-sm border border-current opacity-50" style={{ width: top * 12 + 4 }} />
      {row(bottom)}
    </span>
  )
}

export function Tile({ space, selected, onSelect }: Props) {
  const style = stateStyles[space.state]
  const isRoom = space.type === 'ROOM'
  const next = nextChange(space)

  return (
    <motion.button
      variants={appear}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.96 }}
      type="button"
      aria-pressed={selected}
      title={next ? `${style.label} · ${next}` : style.label}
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
        {isRoom && (
          <span className="flex items-center gap-1 whitespace-nowrap text-xs font-semibold">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" strokeLinecap="round" />
            </svg>
            {space.seats} seats
          </span>
        )}
      </span>

      {isRoom && space.seats && <Seats seats={space.seats} />}

      <span className="flex items-center gap-1">
        {(space.state === 'NO_SHOW' || space.state === 'UNKNOWN') && (
          <span aria-hidden="true" className="text-[10px] font-bold">
            !
          </span>
        )}
        <span className="truncate text-[9px] font-bold uppercase tracking-wider">
          {style.label}
          {/* Rooms have room for the next change; desks show it in the drawer and on hover */}
          {isRoom && next && <span className="font-semibold normal-case tracking-normal opacity-80"> · {next}</span>}
        </span>
      </span>
    </motion.button>
  )
}
