import { AnimatePresence, motion } from 'motion/react'
import { stateOf } from '../../shared/data/availability'
import type { Building } from '../../shared/data/buildings'
import type { Floor, Space } from '../../shared/data/floors'
import type { SpaceState } from '../../shared/data/states'
import { Legend } from './legend'
import { Plan } from './plan'
import { Tower } from './tower'

interface Props {
  building: Building
  floor: Floor | null
  spaceId: string | null
  onFloor: (id: string) => void
  onSpace: (id: string) => void
}

function countStates(spaces: Space[]) {
  return spaces.reduce(
    (acc, s) => ({ ...acc, [stateOf(s)]: acc[stateOf(s)] + 1 }),
    { AVAILABLE: 0, BOOKED: 0, CHECKED_IN: 0 } as Record<SpaceState, number>,
  )
}

/** Inside a building: its floors on the left, the chosen floor's plan on the right. */
export function Floors({ building, floor, spaceId, onFloor, onSpace }: Props) {
  return (
    <motion.div
      className="grid items-start gap-10 lg:grid-cols-[16rem_1fr]"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      transition={{ duration: 0.3 }}
    >
      <Tower floors={building.floors} selectedId={floor?.id ?? null} onSelect={onFloor} />

      <AnimatePresence mode="wait">
        {floor && (
          <motion.div
            key={floor.id}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.25 }}
          >
            <Legend counts={countStates(floor.spaces)} />
            <div className="mt-6">
              <Plan floor={floor} selectedId={spaceId} onSelect={onSpace} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
