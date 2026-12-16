import { AnimatePresence, motion } from 'motion/react'
import type { SpaceState } from '../../shared/data/states'
import { LoadError, Loading } from '../../shared/ui/loading'
import type { BuildingWithFloors, FloorSpace } from '../actions'
import { useFloorPlan } from '../context/floor-plan'
import { Legend } from './legend'
import { Plan } from './plan'
import { Tower } from './tower'

function countStates(spaces: FloorSpace[]) {
  return spaces.reduce(
    (acc, s) => ({ ...acc, [s.status]: acc[s.status] + 1 }),
    { AVAILABLE: 0, BOOKED: 0, CHECKED_IN: 0 } as Record<SpaceState, number>,
  )
}

/** Inside a building: its floors on the left, the chosen floor's plan on the right. */
export function Floors({ building }: { building: BuildingWithFloors }) {
  const { floor, spacesQuery, space, openFloor, openSpace } = useFloorPlan()
  const { data: spaces, error, refetch } = spacesQuery

  return (
    <motion.div
      className="grid items-start gap-6 sm:gap-10 lg:grid-cols-[16rem_1fr]"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      transition={{ duration: 0.3 }}
    >
      <Tower floors={building.floors} selectedId={floor?.id ?? null} onSelect={openFloor} />

      <AnimatePresence mode="wait">
        {floor &&
          (!spaces ? (
            error ? (
              <LoadError key="error" message={error.message} onRetry={() => refetch()} />
            ) : (
              <Loading key="loading" label="Loading spaces" />
            )
          ) : (
            <motion.div
              key={floor.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.25 }}
            >
              <Legend counts={countStates(spaces)} />
              <div className="mt-6">
                <Plan spaces={spaces} selectedId={space?.id ?? null} onSelect={openSpace} />
              </div>
            </motion.div>
          ))}
      </AnimatePresence>
    </motion.div>
  )
}
