import { motion } from 'motion/react'
import { stateOf } from '../../shared/data/availability'
import type { Floor } from '../../shared/data/floors'

interface Props {
  floors: Floor[]
  selectedId: string | null
  onSelect: (id: string) => void
}

export function Tower({ floors, selectedId, onSelect }: Props) {
  const topDown = [...floors].reverse()

  return (
    <div>
      <p className="eyebrow text-gray-500">Floors</p>

      <div className="mt-4">
        <motion.div
          className="h-2 bg-primary"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.1 * floors.length, duration: 0.3 }}
        />

        {/* Floors appear from the ground up */}
        {topDown.map((floor, i) => {
          const selected = floor.id === selectedId
          const available = floor.spaces.filter((s) => stateOf(s) === 'AVAILABLE').length
          const rooms = floor.spaces.filter((s) => s.type === 'ROOM').length
          const desks = floor.spaces.length - rooms

          return (
            <motion.button
              key={floor.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(floor.id)}
              className={`relative block w-full border-x border-b px-5 py-4 text-left transition-colors ${
                selected ? 'border-primary/40 bg-primary/5' : 'border-gray-300 bg-white hover:bg-gray-50'
              }`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: (topDown.length - 1 - i) * 0.1, type: 'spring', stiffness: 260, damping: 24 }}
              whileHover={{ x: 4 }}
            >
              {selected && (
                <motion.span layoutId="floor-marker" className="absolute inset-y-0 left-0 w-1 bg-primary" />
              )}
              <span className="flex items-baseline justify-between gap-3">
                <span className={`font-marcellus text-xl ${selected ? 'text-primary' : 'text-gray-900'}`}>
                  {floor.name}
                </span>
                <span className="text-xs text-gray-500">
                  <span className="font-semibold text-gray-900">{available}</span> available
                </span>
              </span>
              <span className="eyebrow mt-1 block text-gray-400">
                {rooms} rooms · {desks} desks
              </span>
            </motion.button>
          )
        })}

        <div className="h-1 bg-gray-300" />
        <p className="eyebrow mt-2 text-center text-gray-400">Entrance</p>
      </div>
    </div>
  )
}
